<?php
declare(strict_types=1);

function fetch_orders_with_details(PDO $pdo, array $orderRows): array
{
    if (empty($orderRows)) {
        return [];
    }

    $orderIds = array_map(static fn(array $r): int => (int) $r['id'], $orderRows);
    $placeholders = implode(',', array_fill(0, count($orderIds), '?'));

    $itemStmt = $pdo->prepare("
        SELECT id, order_id, product_id, product_name, product_image, unit_price, quantity, subtotal
        FROM order_items
        WHERE order_id IN ({$placeholders})
        ORDER BY id ASC
    ");
    $itemStmt->execute($orderIds);
    $itemsByOrder = [];
    foreach ($itemStmt->fetchAll() as $it) {
        $oid = (int) $it['order_id'];
        $itemsByOrder[$oid][] = [
            'id' => (int) $it['id'],
            'productId' => $it['product_id'] !== null ? (int) $it['product_id'] : null,
            'productName' => $it['product_name'],
            'productImage' => $it['product_image'] ?? '',
            'price' => (float) $it['unit_price'],
            'quantity' => (int) $it['quantity'],
            'subtotal' => (float) $it['subtotal'],
        ];
    }

    $payStmt = $pdo->prepare("
        SELECT order_id, payment_method, amount, cash_received, cash_change, payment_status, paid_at
        FROM pembayaran
        WHERE order_id IN ({$placeholders})
    ");
    $payStmt->execute($orderIds);
    $payByOrder = [];
    foreach ($payStmt->fetchAll() as $p) {
        $payByOrder[(int) $p['order_id']] = [
            'paymentMethod' => $p['payment_method'],
            'amount' => (float) $p['amount'],
            'cashReceived' => (float) $p['cash_received'],
            'cashChange' => (float) $p['cash_change'],
            'paymentStatus' => $p['payment_status'],
            'paidAt' => $p['paid_at'],
        ];
    }

    return array_map(static function (array $o) use ($itemsByOrder, $payByOrder): array {
        $oid = (int) $o['id'];
        $payment = $payByOrder[$oid] ?? [
            'paymentMethod' => 'Transfer Bank',
            'amount' => (float) $o['total_amount'],
            'cashReceived' => 0.0,
            'cashChange' => 0.0,
            'paymentStatus' => 'pending',
            'paidAt' => null,
        ];

        return [
            'id' => $oid,
            'orderNumber' => $o['order_number'],
            'userId' => $o['user_id'] !== null ? (int) $o['user_id'] : null,
            'buyerName' => $o['buyer_name'] ?? $o['recipient_name'],
            'buyerEmail' => $o['buyer_email'] ?? '',
            'orderSource' => $o['order_source'],
            'recipientName' => $o['recipient_name'],
            'recipientPhone' => $o['recipient_phone'],
            'shippingAddress' => $o['shipping_address'],
            'shippingNote' => $o['shipping_note'] ?? '',
            'subtotalAmount' => (float) $o['subtotal_amount'],
            'shippingCost' => (float) $o['shipping_cost'],
            'totalAmount' => (float) $o['total_amount'],
            'status' => $o['status'],
            'courierName' => $o['courier_name'] ?? '',
            'trackingNumber' => $o['tracking_number'] ?? '',
            'handledBy' => $o['handled_by'] ?? '',
            'paymentMethod' => $payment['paymentMethod'],
            'paymentStatus' => $payment['paymentStatus'],
            'cashReceived' => $payment['cashReceived'],
            'cashChange' => $payment['cashChange'],
            'paidAt' => $payment['paidAt'],
            'items' => $itemsByOrder[$oid] ?? [],
            'createdAt' => $o['created_at'],
            'updatedAt' => $o['updated_at'],
        ];
    }, $orderRows);
}

function restore_order_stock_tx(PDO $pdo, int $orderId, string $orderNumber, int $operatorId, string $operatorName): void
{
    $itemStmt = $pdo->prepare('SELECT product_id, product_name, quantity FROM order_items WHERE order_id = :oid');
    $itemStmt->execute([':oid' => $orderId]);
    $items = $itemStmt->fetchAll();

    foreach ($items as $item) {
        if ($item['product_id'] === null) {
            continue;
        }
        $pid = (int) $item['product_id'];
        $qty = (int) $item['quantity'];

        $lockStmt = $pdo->prepare('SELECT id, name, stock, sold_count FROM produk WHERE id = :pid FOR UPDATE');
        $lockStmt->execute([':pid' => $pid]);
        $prod = $lockStmt->fetch();
        if (!$prod) {
            continue;
        }

        $prevStock = (int) $prod['stock'];
        $newStock = $prevStock + $qty;
        $newSold = max(0, (int) $prod['sold_count'] - $qty);

        $updProd = $pdo->prepare('UPDATE produk SET stock = :stock, sold_count = :sold WHERE id = :pid');
        $updProd->execute([
            ':stock' => $newStock,
            ':sold' => $newSold,
            ':pid' => $pid,
        ]);

        $logStmt = $pdo->prepare('
            INSERT INTO stock_logs (product_id, product_name, type, quantity, previous_stock, current_stock, reason, operator_id, operator_name)
            VALUES (:pid, :pname, "cancel_restore", :qty, :prev, :curr, :reason, :opid, :opname)
        ');
        $logStmt->execute([
            ':pid' => $pid,
            ':pname' => $prod['name'],
            ':qty' => $qty,
            ':prev' => $prevStock,
            ':curr' => $newStock,
            ':reason' => "Pengembalian stok pembatalan pesanan {$orderNumber}",
            ':opid' => $operatorId,
            ':opname' => $operatorName,
        ]);
    }
}

function handle_order_routes(PDO $pdo, string $method, array $segments): void
{
    $user = require_auth($pdo);
    $arg1 = $segments[1] ?? '';
    $arg2 = $segments[2] ?? '';

    // POST /api/orders/checkout
    if ($method === 'POST' && $arg1 === 'checkout') {
        $body = get_json_body();
        $recipientName = clean_text($body['recipientName'] ?? '', 120);
        $recipientPhone = clean_text($body['recipientPhone'] ?? '', 30);
        $shippingAddress = clean_text($body['shippingAddress'] ?? '', 500);
        $shippingNote = clean_text($body['shippingNote'] ?? '', 300);
        $paymentMethod = clean_text($body['paymentMethod'] ?? 'Transfer Bank', 40);
        $selectedProductIds = $body['selectedProductIds'] ?? null;
        $directItems = $body['directItems'] ?? null;

        if ($recipientName === '' || $recipientPhone === '' || $shippingAddress === '') {
            json_error('Nama penerima, nomor HP, dan alamat lengkap wajib diisi.', 422);
        }
        if (!in_array($paymentMethod, ['Transfer Bank', 'QRIS', 'COD'], true)) {
            json_error('Metode pembayaran tidak valid.', 422);
        }

        $pdo->beginTransaction();
        try {
            $requestedMap = []; // productId => qty
            $removeFromCartIds = [];

            if (is_array($directItems) && count($directItems) > 0) {
                foreach ($directItems as $di) {
                    $pid = (int) ($di['productId'] ?? 0);
                    $qty = (int) ($di['quantity'] ?? 0);
                    if ($pid <= 0 || $qty <= 0) {
                        throw new RuntimeException('Data produk checkout tidak valid.', 422);
                    }
                    $requestedMap[$pid] = ($requestedMap[$pid] ?? 0) + $qty;
                }
            } else {
                $cartStmt = $pdo->prepare('SELECT id FROM cart WHERE user_id = :uid LIMIT 1');
                $cartStmt->execute([':uid' => $user['id']]);
                $cartRow = $cartStmt->fetch();
                if (!$cartRow) {
                    throw new RuntimeException('Keranjang belanja Anda masih kosong.', 422);
                }
                $cartId = (int) $cartRow['id'];

                $ciStmt = $pdo->prepare('SELECT product_id, quantity FROM cart_items WHERE cart_id = :cid');
                $ciStmt->execute([':cid' => $cartId]);
                $cartRows = $ciStmt->fetchAll();

                $filterSet = is_array($selectedProductIds) && count($selectedProductIds) > 0
                    ? array_map('intval', $selectedProductIds)
                    : null;

                foreach ($cartRows as $cr) {
                    $pid = (int) $cr['product_id'];
                    if ($filterSet !== null && !in_array($pid, $filterSet, true)) {
                        continue;
                    }
                    $requestedMap[$pid] = (int) $cr['quantity'];
                    $removeFromCartIds[] = $pid;
                }
            }

            if (empty($requestedMap)) {
                throw new RuntimeException('Pilih minimal 1 produk untuk melakukan checkout.', 422);
            }

            // Kunci baris produk secara terurut untuk mencegah race condition / deadlock
            ksort($requestedMap);
            $verifiedItems = [];
            $subtotalAmount = 0.0;

            $lockStmt = $pdo->prepare('
                SELECT id, name, price, stock, status, is_archived, image_url, sold_count
                FROM produk
                WHERE id = :pid
                FOR UPDATE
            ');

            foreach ($requestedMap as $pid => $qty) {
                $lockStmt->execute([':pid' => $pid]);
                $prod = $lockStmt->fetch();
                if (!$prod) {
                    throw new RuntimeException("Produk ID {$pid} tidak ditemukan.", 404);
                }
                if ($prod['status'] !== 'active' || (int) $prod['is_archived'] === 1) {
                    throw new RuntimeException("Produk \"{$prod['name']}\" sedang nonaktif dan tidak dapat dibeli.", 422);
                }
                if ((int) $prod['stock'] < $qty) {
                    throw new RuntimeException("Stok \"{$prod['name']}\" tidak mencukupi (tersedia {$prod['stock']}, diminta {$qty}).", 422);
                }

                $unitPrice = (float) $prod['price'];
                $lineSubtotal = $unitPrice * $qty;
                $subtotalAmount += $lineSubtotal;

                $verifiedItems[] = [
                    'productId' => (int) $prod['id'],
                    'productName' => $prod['name'],
                    'productImage' => $prod['image_url'] ?? '',
                    'unitPrice' => $unitPrice,
                    'quantity' => $qty,
                    'subtotal' => $lineSubtotal,
                    'prevStock' => (int) $prod['stock'],
                    'soldCount' => (int) $prod['sold_count'],
                ];
            }

            // Gratis ongkir untuk belanja >= Rp 100.000
            $shippingCost = $subtotalAmount >= 100000 ? 0.0 : 12000.0;
            $totalAmount = $subtotalAmount + $shippingCost;

            $orderNumber = 'RC-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
            $initialStatus = $paymentMethod === 'COD' ? 'Diproses' : 'Menunggu Pembayaran';
            $paymentStatus = 'pending';

            $ordIns = $pdo->prepare('
                INSERT INTO orders (
                    order_number, user_id, order_source, recipient_name, recipient_phone,
                    shipping_address, shipping_note, subtotal_amount, shipping_cost, total_amount,
                    status, courier_name
                ) VALUES (
                    :num, :uid, "marketplace", :rname, :rphone,
                    :addr, :note, :sub, :ship, :tot,
                    :status, :courier
                )
            ');
            $ordIns->execute([
                ':num' => $orderNumber,
                ':uid' => $user['id'],
                ':rname' => $recipientName,
                ':rphone' => $recipientPhone,
                ':addr' => $shippingAddress,
                ':note' => $shippingNote !== '' ? $shippingNote : null,
                ':sub' => $subtotalAmount,
                ':ship' => $shippingCost,
                ':tot' => $totalAmount,
                ':status' => $initialStatus,
                ':courier' => 'Kurir Reguler RasanyaChips',
            ]);
            $orderId = (int) $pdo->lastInsertId();

            $itemIns = $pdo->prepare('
                INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, quantity, subtotal)
                VALUES (:oid, :pid, :pname, :pimg, :price, :qty, :sub)
            ');
            $prodUpd = $pdo->prepare('UPDATE produk SET stock = :stock, sold_count = :sold WHERE id = :pid');
            $logIns = $pdo->prepare('
                INSERT INTO stock_logs (product_id, product_name, type, quantity, previous_stock, current_stock, reason, operator_id, operator_name)
                VALUES (:pid, :pname, "sale", :qty, :prev, :curr, :reason, :opid, :opname)
            ');

            foreach ($verifiedItems as $vi) {
                $itemIns->execute([
                    ':oid' => $orderId,
                    ':pid' => $vi['productId'],
                    ':pname' => $vi['productName'],
                    ':pimg' => $vi['productImage'],
                    ':price' => $vi['unitPrice'],
                    ':qty' => $vi['quantity'],
                    ':sub' => $vi['subtotal'],
                ]);

                $newStock = $vi['prevStock'] - $vi['quantity'];
                $newSold = $vi['soldCount'] + $vi['quantity'];
                $prodUpd->execute([
                    ':stock' => $newStock,
                    ':sold' => $newSold,
                    ':pid' => $vi['productId'],
                ]);

                $logIns->execute([
                    ':pid' => $vi['productId'],
                    ':pname' => $vi['productName'],
                    ':qty' => -$vi['quantity'],
                    ':prev' => $vi['prevStock'],
                    ':curr' => $newStock,
                    ':reason' => "Checkout pesanan {$orderNumber}",
                    ':opid' => $user['id'],
                    ':opname' => $user['name'],
                ]);
            }

            $payIns = $pdo->prepare('
                INSERT INTO pembayaran (order_id, payment_method, amount, cash_received, cash_change, payment_status)
                VALUES (:oid, :pmethod, :amount, 0, 0, :pstatus)
            ');
            $payIns->execute([
                ':oid' => $orderId,
                ':pmethod' => $paymentMethod,
                ':amount' => $totalAmount,
                ':pstatus' => $paymentStatus,
            ]);

            if (!empty($removeFromCartIds)) {
                $cartStmt = $pdo->prepare('SELECT id FROM cart WHERE user_id = :uid LIMIT 1');
                $cartStmt->execute([':uid' => $user['id']]);
                $cRow = $cartStmt->fetch();
                if ($cRow) {
                    $delPh = implode(',', array_fill(0, count($removeFromCartIds), '?'));
                    $delStmt = $pdo->prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id IN ({$delPh})");
                    $delStmt->execute(array_merge([(int) $cRow['id']], $removeFromCartIds));
                }
            }

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            $code = $re->getCode();
            json_error($re->getMessage(), ($code >= 400 && $code < 500) ? $code : 422);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        $ordGet = $pdo->prepare('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o LEFT JOIN users u ON u.id = o.user_id
            WHERE o.id = :id
        ');
        $ordGet->execute([':id' => $orderId]);
        $details = fetch_orders_with_details($pdo, [$ordGet->fetch()]);
        json_success($details[0], 'Pesanan berhasil dibuat!', 201);
    }

    // GET /api/orders
    if ($method === 'GET' && $arg1 === '') {
        $status = clean_text($_GET['status'] ?? '', 40);
        $where = ['o.user_id = :uid'];
        $params = [':uid' => $user['id']];

        if ($status !== '' && $status !== 'all') {
            $where[] = 'o.status = :status';
            $params[':status'] = $status;
        }

        $stmt = $pdo->prepare('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o LEFT JOIN users u ON u.id = o.user_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY o.created_at DESC, o.id DESC
        ');
        $stmt->execute($params);
        json_success(fetch_orders_with_details($pdo, $stmt->fetchAll()));
    }

    // GET /api/orders/{id}
    if ($method === 'GET' && ctype_digit($arg1) && $arg2 === '') {
        $orderId = (int) $arg1;
        $stmt = $pdo->prepare('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o LEFT JOIN users u ON u.id = o.user_id
            WHERE o.id = :id LIMIT 1
        ');
        $stmt->execute([':id' => $orderId]);
        $row = $stmt->fetch();
        if (!$row) {
            json_error('Pesanan tidak ditemukan.', 404);
        }

        $isAdmin = in_array($user['role'], ['admin', 'superadmin'], true);
        if (!$isAdmin && (int) $row['user_id'] !== $user['id']) {
            json_error('Anda tidak memiliki akses ke pesanan ini.', 403);
        }

        $details = fetch_orders_with_details($pdo, [$row]);
        json_success($details[0]);
    }

    // POST /api/orders/{id}/confirm-payment
    if ($method === 'POST' && ctype_digit($arg1) && $arg2 === 'confirm-payment') {
        $orderId = (int) $arg1;
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id AND user_id = :uid FOR UPDATE');
            $stmt->execute([':id' => $orderId, ':uid' => $user['id']]);
            $order = $stmt->fetch();
            if (!$order) {
                throw new RuntimeException('Pesanan tidak ditemukan.', 404);
            }
            if ($order['status'] !== 'Menunggu Pembayaran') {
                throw new RuntimeException('Status pesanan tidak lagi menunggu pembayaran.', 422);
            }

            $updOrd = $pdo->prepare('UPDATE orders SET status = "Diproses" WHERE id = :id');
            $updOrd->execute([':id' => $orderId]);

            $updPay = $pdo->prepare('
                UPDATE pembayaran
                SET payment_status = "paid", cash_received = amount, paid_at = NOW()
                WHERE order_id = :oid
            ');
            $updPay->execute([':oid' => $orderId]);

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            json_error($re->getMessage(), $re->getCode() ?: 422);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        json_success(['id' => $orderId, 'status' => 'Diproses'], 'Pembayaran dikonfirmasi. Pesanan sedang diproses.');
    }

    // POST /api/orders/{id}/complete
    if ($method === 'POST' && ctype_digit($arg1) && $arg2 === 'complete') {
        $orderId = (int) $arg1;
        $stmt = $pdo->prepare('SELECT id, status FROM orders WHERE id = :id AND user_id = :uid LIMIT 1');
        $stmt->execute([':id' => $orderId, ':uid' => $user['id']]);
        $order = $stmt->fetch();
        if (!$order) {
            json_error('Pesanan tidak ditemukan.', 404);
        }
        if ($order['status'] !== 'Dikirim') {
            json_error('Pesanan hanya dapat diselesaikan jika statusnya sedang Dikirim.', 422);
        }

        $pdo->beginTransaction();
        try {
            $pdo->prepare('UPDATE orders SET status = "Selesai" WHERE id = :id')->execute([':id' => $orderId]);
            $pdo->prepare('UPDATE pembayaran SET payment_status = "paid", cash_received = amount, paid_at = COALESCE(paid_at, NOW()) WHERE order_id = :oid')->execute([':oid' => $orderId]);
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        json_success(['id' => $orderId, 'status' => 'Selesai'], 'Terima kasih! Pesanan telah selesai.');
    }

    // POST /api/orders/{id}/cancel
    if ($method === 'POST' && ctype_digit($arg1) && $arg2 === 'cancel') {
        $orderId = (int) $arg1;
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id AND user_id = :uid FOR UPDATE');
            $stmt->execute([':id' => $orderId, ':uid' => $user['id']]);
            $order = $stmt->fetch();
            if (!$order) {
                throw new RuntimeException('Pesanan tidak ditemukan.', 404);
            }
            if ($order['status'] !== 'Menunggu Pembayaran') {
                throw new RuntimeException('Pesanan yang sudah diproses tidak dapat dibatalkan langsung oleh pembeli.', 422);
            }

            $pdo->prepare('UPDATE orders SET status = "Dibatalkan" WHERE id = :id')->execute([':id' => $orderId]);
            $pdo->prepare('UPDATE pembayaran SET payment_status = "failed" WHERE order_id = :oid')->execute([':oid' => $orderId]);
            restore_order_stock_tx($pdo, $orderId, (string) $order['order_number'], $user['id'], $user['name']);

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            json_error($re->getMessage(), $re->getCode() ?: 422);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        json_success(['id' => $orderId, 'status' => 'Dibatalkan'], 'Pesanan berhasil dibatalkan dan stok produk telah dikembalikan.');
    }

    json_error('Endpoint pesanan tidak ditemukan.', 404);
}
