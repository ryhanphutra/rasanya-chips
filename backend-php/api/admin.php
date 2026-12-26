<?php
declare(strict_types=1);

function handle_admin_routes(PDO $pdo, string $method, array $segments): void
{
    $admin = require_admin($pdo);
    $section = $segments[1] ?? '';
    $arg2 = $segments[2] ?? '';
    $arg3 = $segments[3] ?? '';

    // GET /api/admin/dashboard
    if ($method === 'GET' && $section === 'dashboard') {
        $prodRow = $pdo->query('
            SELECT COUNT(*) AS total_products,
                   SUM(CASE WHEN status = "active" AND is_archived = 0 THEN 1 ELSE 0 END) AS active_products,
                   SUM(CASE WHEN status = "active" AND is_archived = 0 AND stock <= min_stock THEN 1 ELSE 0 END) AS low_stock_count
            FROM produk
        ')->fetch();

        $catCount = (int) $pdo->query('SELECT COUNT(*) FROM kategori')->fetchColumn();
        $userCount = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $customerCount = (int) $pdo->query('SELECT COUNT(*) FROM users WHERE role = "user"')->fetchColumn();

        $ordRow = $pdo->query('
            SELECT COUNT(*) AS total_orders,
                   SUM(CASE WHEN status <> "Dibatalkan" THEN total_amount ELSE 0 END) AS total_revenue,
                   SUM(CASE WHEN DATE(created_at) = CURDATE() AND status <> "Dibatalkan" THEN total_amount ELSE 0 END) AS today_revenue,
                   SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS today_orders_count,
                   SUM(CASE WHEN status = "Menunggu Pembayaran" THEN 1 ELSE 0 END) AS pending_payment_count,
                   SUM(CASE WHEN status = "Diproses" THEN 1 ELSE 0 END) AS processing_count
            FROM orders
        ')->fetch();

        $lowStockStmt = $pdo->query('
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM produk p
            INNER JOIN kategori c ON c.id = p.category_id
            WHERE p.status = "active" AND p.is_archived = 0 AND p.stock <= p.min_stock
            ORDER BY p.stock ASC
            LIMIT 10
        ');
        $lowStockProducts = array_map('format_product_row', $lowStockStmt->fetchAll());

        $recentOrdersStmt = $pdo->query('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            ORDER BY o.created_at DESC, o.id DESC
            LIMIT 8
        ');
        $recentOrders = fetch_orders_with_details($pdo, $recentOrdersStmt->fetchAll());

        $chartStmt = $pdo->query('
            SELECT DATE(created_at) AS trx_date,
                   SUM(total_amount) AS total,
                   COUNT(*) AS count
            FROM orders
            WHERE status <> "Dibatalkan"
              AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY DATE(created_at)
            ORDER BY trx_date ASC
        ');
        $chartData = array_map(static function (array $r): array {
            return [
                'date' => $r['trx_date'],
                'total' => (float) $r['total'],
                'count' => (int) $r['count'],
            ];
        }, $chartStmt->fetchAll());

        json_success([
            'metrics' => [
                'totalProducts' => (int) ($prodRow['total_products'] ?? 0),
                'activeProducts' => (int) ($prodRow['active_products'] ?? 0),
                'totalCategories' => $catCount,
                'lowStockCount' => (int) ($prodRow['low_stock_count'] ?? 0),
                'totalOrders' => (int) ($ordRow['total_orders'] ?? 0),
                'totalTransactions' => (int) ($ordRow['total_orders'] ?? 0),
                'totalUsers' => $userCount,
                'totalCustomers' => $customerCount,
                'totalRevenue' => (float) ($ordRow['total_revenue'] ?? 0),
                'todayRevenue' => (float) ($ordRow['today_revenue'] ?? 0),
                'todayTransactionsCount' => (int) ($ordRow['today_orders_count'] ?? 0),
                'pendingPaymentCount' => (int) ($ordRow['pending_payment_count'] ?? 0),
                'processingCount' => (int) ($ordRow['processing_count'] ?? 0),
            ],
            'lowStockProducts' => $lowStockProducts,
            'recentOrders' => $recentOrders,
            'chartData' => $chartData,
        ]);
    }

    // GET /api/admin/orders
    if ($method === 'GET' && $section === 'orders' && $arg2 === '') {
        $status = clean_text($_GET['status'] ?? '', 40);
        $source = clean_text($_GET['source'] ?? '', 20);
        $search = clean_text($_GET['search'] ?? '', 120);

        $where = ['1=1'];
        $params = [];

        if ($status !== '' && $status !== 'all') {
            $where[] = 'o.status = :status';
            $params[':status'] = $status;
        }
        if ($source !== '' && $source !== 'all') {
            $where[] = 'o.order_source = :source';
            $params[':source'] = $source;
        }
        if ($search !== '') {
            $where[] = '(o.order_number LIKE :q1 OR o.recipient_name LIKE :q2 OR COALESCE(u.name, "") LIKE :q3 OR COALESCE(u.email, "") LIKE :q4)';
            $like = '%' . $search . '%';
            $params[':q1'] = $like;
            $params[':q2'] = $like;
            $params[':q3'] = $like;
            $params[':q4'] = $like;
        }

        $stmt = $pdo->prepare('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY o.created_at DESC, o.id DESC
        ');
        $stmt->execute($params);
        json_success(fetch_orders_with_details($pdo, $stmt->fetchAll()));
    }

    // PATCH|PUT /api/admin/orders/{id}/status
    if (($method === 'PATCH' || $method === 'PUT') && $section === 'orders' && ctype_digit($arg2) && $arg3 === 'status') {
        $orderId = (int) $arg2;
        $body = get_json_body();
        $newStatus = clean_text($body['status'] ?? '', 40);
        $courierName = clean_text($body['courierName'] ?? '', 80);
        $trackingNumber = clean_text($body['trackingNumber'] ?? '', 100);
        $paymentStatus = clean_text($body['paymentStatus'] ?? '', 20);

        $validStatuses = ['Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
        if (!in_array($newStatus, $validStatuses, true)) {
            json_error('Status pesanan tidak valid.', 422);
        }

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $orderId]);
            $order = $stmt->fetch();
            if (!$order) {
                throw new RuntimeException('Pesanan tidak ditemukan.', 404);
            }

            $oldStatus = (string) $order['status'];
            if ($oldStatus === 'Dibatalkan' && $newStatus !== 'Dibatalkan') {
                throw new RuntimeException('Pesanan yang sudah dibatalkan tidak dapat diaktifkan kembali karena stok telah dikembalikan.', 422);
            }

            if ($oldStatus !== 'Dibatalkan' && $newStatus === 'Dibatalkan') {
                restore_order_stock_tx($pdo, $orderId, (string) $order['order_number'], $admin['id'], $admin['name']);

                $payCurStmt = $pdo->prepare('SELECT payment_status FROM pembayaran WHERE order_id = :oid');
                $payCurStmt->execute([':oid' => $orderId]);
                $curPay = $payCurStmt->fetchColumn();
                $nextPayStatus = $curPay === 'paid' ? 'refunded' : 'failed';
                $pdo->prepare('UPDATE pembayaran SET payment_status = :ps WHERE order_id = :oid')
                    ->execute([':ps' => $nextPayStatus, ':oid' => $orderId]);
            } elseif (in_array($newStatus, ['Diproses', 'Dikirim', 'Selesai'], true)) {
                $targetPayStatus = in_array($paymentStatus, ['pending', 'paid'], true)
                    ? $paymentStatus
                    : ($newStatus === 'Selesai' ? 'paid' : null);
                if ($targetPayStatus === 'paid') {
                    $pdo->prepare('
                        UPDATE pembayaran
                        SET payment_status = "paid", cash_received = amount, paid_at = COALESCE(paid_at, NOW())
                        WHERE order_id = :oid
                    ')->execute([':oid' => $orderId]);
                }
            }

            $upd = $pdo->prepare('
                UPDATE orders
                SET status = :status,
                    courier_name = COALESCE(NULLIF(:courier, ""), courier_name),
                    tracking_number = COALESCE(NULLIF(:tracking, ""), tracking_number),
                    handled_by = :handler
                WHERE id = :id
            ');
            $upd->execute([
                ':status' => $newStatus,
                ':courier' => $courierName,
                ':tracking' => $trackingNumber,
                ':handler' => $admin['name'],
                ':id' => $orderId,
            ]);

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            json_error($re->getMessage(), $re->getCode() ?: 422);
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
        json_success($details[0], 'Status pesanan berhasil diperbarui.');
    }

    // GET /api/admin/stock/logs
    if ($method === 'GET' && $section === 'stock' && $arg2 === 'logs') {
        $productId = isset($_GET['product_id']) && ctype_digit((string) $_GET['product_id']) ? (int) $_GET['product_id'] : null;
        if ($productId !== null) {
            $stmt = $pdo->prepare('SELECT * FROM stock_logs WHERE product_id = :pid ORDER BY created_at DESC, id DESC LIMIT 200');
            $stmt->execute([':pid' => $productId]);
        } else {
            $stmt = $pdo->query('SELECT * FROM stock_logs ORDER BY created_at DESC, id DESC LIMIT 250');
        }
        $rows = array_map(static function (array $r): array {
            return [
                'id' => (int) $r['id'],
                'productId' => (int) $r['product_id'],
                'productName' => $r['product_name'],
                'type' => $r['type'],
                'quantity' => (int) $r['quantity'],
                'previousStock' => (int) $r['previous_stock'],
                'currentStock' => (int) $r['current_stock'],
                'reason' => $r['reason'],
                'operatorName' => $r['operator_name'],
                'createdAt' => $r['created_at'],
            ];
        }, $stmt->fetchAll());
        json_success($rows);
    }

    // POST /api/admin/stock/adjust
    if ($method === 'POST' && $section === 'stock' && $arg2 === 'adjust') {
        $body = get_json_body();
        $productId = isset($body['productId']) ? (int) $body['productId'] : 0;
        $type = clean_text($body['adjustmentType'] ?? '', 10);
        $qty = isset($body['quantity']) ? (int) $body['quantity'] : 0;
        $reason = clean_text($body['reason'] ?? '', 255);

        if ($productId <= 0 || $qty <= 0) {
            json_error('Produk dan jumlah stok harus bernilai positif.', 422);
        }
        if (!in_array($type, ['in', 'out'], true)) {
            json_error('Tipe penyesuaian stok tidak valid.', 422);
        }
        if ($reason === '') {
            json_error('Alasan perubahan stok wajib diisi (BR-06).', 422);
        }

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT id, name, stock FROM produk WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $productId]);
            $prod = $stmt->fetch();
            if (!$prod) {
                throw new RuntimeException('Produk tidak ditemukan.', 404);
            }

            $prevStock = (int) $prod['stock'];
            $newStock = $type === 'in' ? ($prevStock + $qty) : ($prevStock - $qty);
            if ($newStock < 0) {
                throw new RuntimeException("Stok tidak mencukupi untuk pengurangan. Stok saat ini: {$prevStock}, pengurangan: {$qty} (BR-02).", 422);
            }

            $pdo->prepare('UPDATE produk SET stock = :stock WHERE id = :id')
                ->execute([':stock' => $newStock, ':id' => $productId]);

            $delta = $type === 'in' ? $qty : -$qty;
            $logStmt = $pdo->prepare('
                INSERT INTO stock_logs (product_id, product_name, type, quantity, previous_stock, current_stock, reason, operator_id, operator_name)
                VALUES (:pid, :pname, :type, :qty, :prev, :curr, :reason, :opid, :opname)
            ');
            $logStmt->execute([
                ':pid' => $productId,
                ':pname' => $prod['name'],
                ':type' => $type,
                ':qty' => $delta,
                ':prev' => $prevStock,
                ':curr' => $newStock,
                ':reason' => $reason,
                ':opid' => $admin['id'],
                ':opname' => $admin['name'],
            ]);

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            json_error($re->getMessage(), $re->getCode() ?: 422);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        json_success(['productId' => $productId, 'currentStock' => $newStock], 'Stok berhasil diperbarui.');
    }

    // POST /api/admin/pos/transactions (Menjaga fitur Kasir POS existing tetap berjalan)
    if ($method === 'POST' && $section === 'pos' && $arg2 === 'transactions') {
        $body = get_json_body();
        $items = $body['items'] ?? [];
        $paymentMethod = clean_text($body['paymentMethod'] ?? 'Tunai', 40);
        $cashReceived = isset($body['cashReceived']) ? (float) $body['cashReceived'] : 0.0;

        if (!is_array($items) || count($items) === 0) {
            json_error('Keranjang transaksi POS tidak boleh kosong.', 422);
        }
        if (!in_array($paymentMethod, ['Tunai', 'Transfer Bank', 'QRIS'], true)) {
            json_error('Metode pembayaran POS tidak valid.', 422);
        }

        $requestedMap = [];
        foreach ($items as $it) {
            $pid = (int) ($it['productId'] ?? 0);
            $qty = (int) ($it['quantity'] ?? 0);
            if ($pid <= 0 || $qty <= 0) {
                json_error('Item transaksi POS tidak valid.', 422);
            }
            $requestedMap[$pid] = ($requestedMap[$pid] ?? 0) + $qty;
        }
        ksort($requestedMap);

        $pdo->beginTransaction();
        try {
            $lockStmt = $pdo->prepare('SELECT id, name, price, stock, status, is_archived, image_url, sold_count FROM produk WHERE id = :pid FOR UPDATE');
            $verified = [];
            $totalAmount = 0.0;

            foreach ($requestedMap as $pid => $qty) {
                $lockStmt->execute([':pid' => $pid]);
                $prod = $lockStmt->fetch();
                if (!$prod) {
                    throw new RuntimeException("Produk ID {$pid} tidak ditemukan.", 404);
                }
                if ($prod['status'] !== 'active' || (int) $prod['is_archived'] === 1) {
                    throw new RuntimeException("Produk \"{$prod['name']}\" nonaktif (BR-03).", 422);
                }
                if ((int) $prod['stock'] < $qty) {
                    throw new RuntimeException("Stok \"{$prod['name']}\" tidak mencukupi (Tersedia: {$prod['stock']}, Diminta: {$qty}) (BR-03).", 422);
                }

                $price = (float) $prod['price'];
                $sub = $price * $qty;
                $totalAmount += $sub;
                $verified[] = [
                    'productId' => (int) $prod['id'],
                    'productName' => $prod['name'],
                    'productImage' => $prod['image_url'] ?? '',
                    'unitPrice' => $price,
                    'quantity' => $qty,
                    'subtotal' => $sub,
                    'prevStock' => (int) $prod['stock'],
                    'soldCount' => (int) $prod['sold_count'],
                ];
            }

            $finalCashReceived = $paymentMethod === 'Tunai' ? $cashReceived : $totalAmount;
            if ($paymentMethod === 'Tunai' && $finalCashReceived < $totalAmount) {
                throw new RuntimeException('Uang tunai yang diterima kurang dari total belanja.', 422);
            }
            $cashChange = $paymentMethod === 'Tunai' ? ($finalCashReceived - $totalAmount) : 0.0;

            $orderNumber = 'TRX-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
            $ordIns = $pdo->prepare('
                INSERT INTO orders (
                    order_number, user_id, order_source, recipient_name, recipient_phone,
                    shipping_address, subtotal_amount, shipping_cost, total_amount, status, handled_by
                ) VALUES (
                    :num, NULL, "pos", "Pelanggan Toko Langsung", "-",
                    "Pembelian Langsung di Toko RasanyaChips", :sub, 0, :tot, "Selesai", :handler
                )
            ');
            $ordIns->execute([
                ':num' => $orderNumber,
                ':sub' => $totalAmount,
                ':tot' => $totalAmount,
                ':handler' => $admin['name'],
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

            foreach ($verified as $vi) {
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
                $prodUpd->execute([
                    ':stock' => $newStock,
                    ':sold' => $vi['soldCount'] + $vi['quantity'],
                    ':pid' => $vi['productId'],
                ]);
                $logIns->execute([
                    ':pid' => $vi['productId'],
                    ':pname' => $vi['productName'],
                    ':qty' => -$vi['quantity'],
                    ':prev' => $vi['prevStock'],
                    ':curr' => $newStock,
                    ':reason' => "Penjualan POS {$orderNumber}",
                    ':opid' => $admin['id'],
                    ':opname' => $admin['name'],
                ]);
            }

            $payIns = $pdo->prepare('
                INSERT INTO pembayaran (order_id, payment_method, amount, cash_received, cash_change, payment_status, paid_at)
                VALUES (:oid, :pmethod, :amount, :rec, :chg, "paid", NOW())
            ');
            $payIns->execute([
                ':oid' => $orderId,
                ':pmethod' => $paymentMethod,
                ':amount' => $totalAmount,
                ':rec' => $finalCashReceived,
                ':chg' => $cashChange,
            ]);

            $pdo->commit();
        } catch (RuntimeException $re) {
            $pdo->rollBack();
            json_error($re->getMessage(), $re->getCode() ?: 422);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        $ordGet = $pdo->prepare('SELECT o.*, NULL AS buyer_name, NULL AS buyer_email FROM orders o WHERE o.id = :id');
        $ordGet->execute([':id' => $orderId]);
        $details = fetch_orders_with_details($pdo, [$ordGet->fetch()]);
        json_success($details[0], 'Transaksi POS berhasil dicatat.', 201);
    }

    // GET /api/admin/users
    if ($method === 'GET' && $section === 'users' && $arg2 === '') {
        $stmt = $pdo->query('
            SELECT u.id, u.username, u.name, u.email, u.phone, u.role, u.is_active, u.created_at,
                   a.admin_level,
                   COUNT(o.id) AS orders_count,
                   COALESCE(SUM(CASE WHEN o.status <> "Dibatalkan" THEN o.total_amount ELSE 0 END), 0) AS total_spent
            FROM users u
            LEFT JOIN admins a ON a.user_id = u.id
            LEFT JOIN orders o ON o.user_id = u.id
            GROUP BY u.id
            ORDER BY u.created_at DESC, u.id DESC
        ');
        $rows = array_map(static function (array $r): array {
            $payload = format_user_payload($r);
            $payload['ordersCount'] = (int) $r['orders_count'];
            $payload['totalSpent'] = (float) $r['total_spent'];
            return $payload;
        }, $stmt->fetchAll());
        json_success($rows);
    }

    // GET /api/admin/users/{id}
    if ($method === 'GET' && $section === 'users' && ctype_digit($arg2)) {
        $uid = (int) $arg2;
        $uStmt = $pdo->prepare('
            SELECT u.id, u.username, u.name, u.email, u.phone, u.role, u.is_active, u.created_at, a.admin_level
            FROM users u LEFT JOIN admins a ON a.user_id = u.id
            WHERE u.id = :id LIMIT 1
        ');
        $uStmt->execute([':id' => $uid]);
        $uRow = $uStmt->fetch();
        if (!$uRow) {
            json_error('Pengguna tidak ditemukan.', 404);
        }

        $addrStmt = $pdo->prepare('SELECT * FROM alamat WHERE user_id = :uid ORDER BY is_default DESC, id DESC');
        $addrStmt->execute([':uid' => $uid]);
        $addresses = array_map(static fn(array $r): array => [
            'id' => (int) $r['id'],
            'label' => $r['label'],
            'recipientName' => $r['recipient_name'],
            'recipientPhone' => $r['recipient_phone'],
            'fullAddress' => $r['full_address'],
            'city' => $r['city'] ?? '',
            'postalCode' => $r['postal_code'] ?? '',
            'isDefault' => (bool) ((int) $r['is_default']),
        ], $addrStmt->fetchAll());

        $ordStmt = $pdo->prepare('
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o LEFT JOIN users u ON u.id = o.user_id
            WHERE o.user_id = :uid
            ORDER BY o.created_at DESC
        ');
        $ordStmt->execute([':uid' => $uid]);
        $orders = fetch_orders_with_details($pdo, $ordStmt->fetchAll());

        json_success([
            'user' => format_user_payload($uRow),
            'addresses' => $addresses,
            'orders' => $orders,
        ]);
    }

    // POST /api/admin/users
    if ($method === 'POST' && $section === 'users' && $arg2 === '') {
        $body = get_json_body();
        $username = clean_text($body['username'] ?? '', 60);
        $name = clean_text($body['name'] ?? '', 120);
        $email = strtolower(clean_text($body['email'] ?? '', 150));
        $phone = clean_text($body['phone'] ?? '', 30);
        $role = clean_text($body['role'] ?? 'admin', 20);
        $password = (string) ($body['password'] ?? '');

        if (!in_array($role, ['user', 'admin', 'superadmin'], true)) {
            $role = 'admin';
        }
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_error('Nama lengkap dan format email valid wajib diisi.', 422);
        }
        if (strlen($password) < 6) {
            json_error('Password minimal 6 karakter.', 422);
        }

        $dup = $pdo->prepare('SELECT id FROM users WHERE email = :email OR (:uname <> "" AND LOWER(username) = LOWER(:uname2)) LIMIT 1');
        $dup->execute([':email' => $email, ':uname' => $username, ':uname2' => $username]);
        if ($dup->fetch()) {
            json_error('Email atau username sudah digunakan.', 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('
                INSERT INTO users (username, name, email, phone, password_hash, role, is_active)
                VALUES (:uname, :name, :email, :phone, :hash, :role, 1)
            ');
            $ins->execute([
                ':uname' => $username !== '' ? $username : null,
                ':name' => $name,
                ':email' => $email,
                ':phone' => $phone !== '' ? $phone : null,
                ':hash' => $hash,
                ':role' => $role,
            ]);
            $newId = (int) $pdo->lastInsertId();

            if ($role === 'admin' || $role === 'superadmin') {
                $admIns = $pdo->prepare('INSERT INTO admins (user_id, admin_level) VALUES (:uid, :lvl)');
                $admIns->execute([
                    ':uid' => $newId,
                    ':lvl' => $role === 'superadmin' ? 'Admin Utama' : 'Admin',
                ]);
            } else {
                $pdo->prepare('INSERT INTO cart (user_id) VALUES (:uid)')->execute([':uid' => $newId]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        json_success(['id' => $newId], 'Akun pengguna berhasil dibuat.', 201);
    }

    // PATCH|PUT /api/admin/users/{id}
    if (($method === 'PATCH' || $method === 'PUT') && $section === 'users' && ctype_digit($arg2)) {
        $uid = (int) $arg2;
        $body = get_json_body();

        $uStmt = $pdo->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
        $uStmt->execute([':id' => $uid]);
        $target = $uStmt->fetch();
        if (!$target) {
            json_error('Pengguna tidak ditemukan.', 404);
        }

        $isActive = array_key_exists('isActive', $body) ? ($body['isActive'] ? 1 : 0) : (int) $target['is_active'];
        $role = array_key_exists('role', $body) ? clean_text((string) $body['role'], 20) : $target['role'];
        $name = array_key_exists('name', $body) ? clean_text((string) $body['name'], 120) : $target['name'];
        $phone = array_key_exists('phone', $body) ? clean_text((string) $body['phone'], 30) : ($target['phone'] ?? '');

        if (!in_array($role, ['user', 'admin', 'superadmin'], true)) {
            json_error('Role pengguna tidak valid.', 422);
        }
        if ($uid === $admin['id'] && ($isActive === 0 || $role === 'user')) {
            json_error('Anda tidak dapat menonaktifkan atau menurunkan peran akun Anda sendiri.', 422);
        }

        $pdo->prepare('UPDATE users SET name = :name, phone = :phone, role = :role, is_active = :active WHERE id = :id')
            ->execute([
                ':name' => $name !== '' ? $name : $target['name'],
                ':phone' => $phone !== '' ? $phone : null,
                ':role' => $role,
                ':active' => $isActive,
                ':id' => $uid,
            ]);

        if ($role === 'admin' || $role === 'superadmin') {
            $admCheck = $pdo->prepare('SELECT id FROM admins WHERE user_id = :uid');
            $admCheck->execute([':uid' => $uid]);
            $lvl = $role === 'superadmin' ? 'Admin Utama' : 'Admin';
            if ($admCheck->fetch()) {
                $pdo->prepare('UPDATE admins SET admin_level = :lvl WHERE user_id = :uid')->execute([':lvl' => $lvl, ':uid' => $uid]);
            } else {
                $pdo->prepare('INSERT INTO admins (user_id, admin_level) VALUES (:uid, :lvl)')->execute([':uid' => $uid, ':lvl' => $lvl]);
            }
        }

        json_success(['id' => $uid], 'Data pengguna berhasil diperbarui.');
    }

    // DELETE /api/admin/users/{id}
    if ($method === 'DELETE' && $section === 'users' && ctype_digit($arg2)) {
        $uid = (int) $arg2;
        if ($uid === $admin['id']) {
            json_error('Tidak dapat menghapus akun yang sedang aktif digunakan.', 422);
        }

        $ordCount = $pdo->prepare('SELECT COUNT(*) FROM orders WHERE user_id = :uid');
        $ordCount->execute([':uid' => $uid]);
        if ((int) $ordCount->fetchColumn() > 0) {
            $pdo->prepare('UPDATE users SET is_active = 0 WHERE id = :uid')->execute([':uid' => $uid]);
            json_success(['deactivated' => true], 'Pengguna memiliki riwayat pesanan sehingga akun dinonaktifkan untuk menjaga histori transaksi.');
        }

        $del = $pdo->prepare('DELETE FROM users WHERE id = :id');
        $del->execute([':id' => $uid]);
        if ($del->rowCount() === 0) {
            json_error('Pengguna tidak ditemukan.', 404);
        }
        json_success(['deactivated' => false], 'Akun pengguna berhasil dihapus.');
    }

    // GET /api/admin/reports
    if ($method === 'GET' && $section === 'reports') {
        $startDate = clean_text($_GET['startDate'] ?? '', 20);
        $endDate = clean_text($_GET['endDate'] ?? '', 20);

        $where = ['o.status <> "Dibatalkan"'];
        $params = [];
        if ($startDate !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDate)) {
            $where[] = 'DATE(o.created_at) >= :sdate';
            $params[':sdate'] = $startDate;
        }
        if ($endDate !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $endDate)) {
            $where[] = 'DATE(o.created_at) <= :edate';
            $params[':edate'] = $endDate;
        }

        $whereSql = implode(' AND ', $where);
        $ordStmt = $pdo->prepare("
            SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            WHERE {$whereSql}
            ORDER BY o.created_at DESC, o.id DESC
        ");
        $ordStmt->execute($params);
        $transactions = fetch_orders_with_details($pdo, $ordStmt->fetchAll());

        $totalRevenue = 0.0;
        $productSalesMap = [];
        $dailyMap = [];

        foreach ($transactions as $trx) {
            $totalRevenue += $trx['totalAmount'];
            $dateKey = substr((string) $trx['createdAt'], 0, 10);
            if (!isset($dailyMap[$dateKey])) {
                $dailyMap[$dateKey] = ['date' => $dateKey, 'total' => 0.0, 'count' => 0];
            }
            $dailyMap[$dateKey]['total'] += $trx['totalAmount'];
            $dailyMap[$dateKey]['count'] += 1;

            foreach ($trx['items'] as $item) {
                $key = $item['productId'] ?? ('name:' . $item['productName']);
                if (!isset($productSalesMap[$key])) {
                    $productSalesMap[$key] = [
                        'productId' => $item['productId'],
                        'productName' => $item['productName'],
                        'totalQuantity' => 0,
                        'totalRevenue' => 0.0,
                    ];
                }
                $productSalesMap[$key]['totalQuantity'] += $item['quantity'];
                $productSalesMap[$key]['totalRevenue'] += $item['subtotal'];
            }
        }

        $topSellingProducts = array_values($productSalesMap);
        usort($topSellingProducts, static fn(array $a, array $b): int => $b['totalQuantity'] <=> $a['totalQuantity']);

        ksort($dailyMap);
        $chartData = array_values($dailyMap);

        json_success([
            'transactions' => $transactions,
            'totalRevenue' => $totalRevenue,
            'totalTransactions' => count($transactions),
            'topSellingProducts' => $topSellingProducts,
            'chartData' => $chartData,
        ]);
    }

    json_error('Endpoint admin tidak ditemukan.', 404);
}
