<?php
declare(strict_types=1);

function get_or_create_cart_id(PDO $pdo, int $userId): int
{
    $stmt = $pdo->prepare('SELECT id FROM cart WHERE user_id = :uid LIMIT 1');
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch();
    if ($row) {
        return (int) $row['id'];
    }

    $ins = $pdo->prepare('INSERT INTO cart (user_id) VALUES (:uid)');
    $ins->execute([':uid' => $userId]);
    return (int) $pdo->lastInsertId();
}

function build_cart_response(PDO $pdo, int $userId): array
{
    $cartId = get_or_create_cart_id($pdo, $userId);
    $stmt = $pdo->prepare('
        SELECT ci.id AS cart_item_id, ci.quantity, ci.product_id,
               p.name, p.slug, p.price, p.stock, p.status, p.is_archived, p.image_url, p.weight_gram,
               c.name AS category_name
        FROM cart_items ci
        INNER JOIN produk p ON p.id = ci.product_id
        INNER JOIN kategori c ON c.id = p.category_id
        WHERE ci.cart_id = :cid
        ORDER BY ci.id DESC
    ');
    $stmt->execute([':cid' => $cartId]);

    $items = [];
    $subtotalAmount = 0.0;
    $totalQuantity = 0;

    foreach ($stmt->fetchAll() as $row) {
        $price = (float) $row['price'];
        $qty = (int) $row['quantity'];
        $stock = (int) $row['stock'];
        $isAvailable = ($row['status'] === 'active' && (int) $row['is_archived'] === 0 && $stock > 0);
        $lineSubtotal = $price * $qty;

        if ($isAvailable) {
            $subtotalAmount += $lineSubtotal;
            $totalQuantity += $qty;
        }

        $items[] = [
            'id' => (int) $row['cart_item_id'],
            'productId' => (int) $row['product_id'],
            'name' => $row['name'],
            'slug' => $row['slug'],
            'categoryName' => $row['category_name'],
            'price' => $price,
            'quantity' => $qty,
            'stock' => $stock,
            'weightGram' => (int) $row['weight_gram'],
            'imageUrl' => $row['image_url'] ?? '',
            'isAvailable' => $isAvailable,
            'subtotal' => $lineSubtotal,
        ];
    }

    return [
        'cartId' => $cartId,
        'items' => $items,
        'totalQuantity' => $totalQuantity,
        'subtotalAmount' => $subtotalAmount,
    ];
}

function handle_cart_routes(PDO $pdo, string $method, array $segments): void
{
    $user = require_auth($pdo);
    $sub = $segments[1] ?? '';
    $productId = isset($segments[2]) && ctype_digit($segments[2]) ? (int) $segments[2] : null;

    if ($method === 'GET' && $sub === '') {
        json_success(build_cart_response($pdo, $user['id']));
    }

    if ($method === 'DELETE' && $sub === '') {
        $cartId = get_or_create_cart_id($pdo, $user['id']);
        $del = $pdo->prepare('DELETE FROM cart_items WHERE cart_id = :cid');
        $del->execute([':cid' => $cartId]);
        json_success(build_cart_response($pdo, $user['id']), 'Keranjang dikosongkan.');
    }

    if ($method === 'POST' && $sub === 'items') {
        $body = get_json_body();
        $pid = isset($body['productId']) ? (int) $body['productId'] : 0;
        $qty = isset($body['quantity']) ? (int) $body['quantity'] : 1;

        if ($pid <= 0 || $qty <= 0) {
            json_error('Produk dan jumlah pembelian harus valid.', 422);
        }

        $pStmt = $pdo->prepare('SELECT id, name, stock, status, is_archived FROM produk WHERE id = :pid LIMIT 1');
        $pStmt->execute([':pid' => $pid]);
        $product = $pStmt->fetch();
        if (!$product || $product['status'] !== 'active' || (int) $product['is_archived'] === 1) {
            json_error('Produk tidak tersedia atau sedang nonaktif.', 404);
        }

        $cartId = get_or_create_cart_id($pdo, $user['id']);
        $existStmt = $pdo->prepare('SELECT id, quantity FROM cart_items WHERE cart_id = :cid AND product_id = :pid LIMIT 1');
        $existStmt->execute([':cid' => $cartId, ':pid' => $pid]);
        $existing = $existStmt->fetch();

        $newQty = $existing ? ((int) $existing['quantity'] + $qty) : $qty;
        if ($newQty > (int) $product['stock']) {
            json_error("Stok produk \"{$product['name']}\" tidak mencukupi (tersedia {$product['stock']}).", 422);
        }

        if ($existing) {
            $upd = $pdo->prepare('UPDATE cart_items SET quantity = :qty WHERE id = :id');
            $upd->execute([':qty' => $newQty, ':id' => (int) $existing['id']]);
        } else {
            $ins = $pdo->prepare('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (:cid, :pid, :qty)');
            $ins->execute([':cid' => $cartId, ':pid' => $pid, ':qty' => $newQty]);
        }

        json_success(build_cart_response($pdo, $user['id']), 'Produk ditambahkan ke keranjang.');
    }

    if ($method === 'PUT' && $sub === 'items' && $productId !== null) {
        $body = get_json_body();
        $qty = isset($body['quantity']) ? (int) $body['quantity'] : 0;
        $cartId = get_or_create_cart_id($pdo, $user['id']);

        if ($qty <= 0) {
            $del = $pdo->prepare('DELETE FROM cart_items WHERE cart_id = :cid AND product_id = :pid');
            $del->execute([':cid' => $cartId, ':pid' => $productId]);
            json_success(build_cart_response($pdo, $user['id']), 'Produk dihapus dari keranjang.');
        }

        $pStmt = $pdo->prepare('SELECT id, name, stock, status, is_archived FROM produk WHERE id = :pid LIMIT 1');
        $pStmt->execute([':pid' => $productId]);
        $product = $pStmt->fetch();
        if (!$product || $product['status'] !== 'active' || (int) $product['is_archived'] === 1) {
            json_error('Produk tidak tersedia.', 404);
        }
        if ($qty > (int) $product['stock']) {
            json_error("Stok \"{$product['name']}\" tersisa {$product['stock']}.", 422);
        }

        $upd = $pdo->prepare('UPDATE cart_items SET quantity = :qty WHERE cart_id = :cid AND product_id = :pid');
        $upd->execute([':qty' => $qty, ':cid' => $cartId, ':pid' => $productId]);
        if ($upd->rowCount() === 0) {
            $ins = $pdo->prepare('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (:cid, :pid, :qty)');
            $ins->execute([':cid' => $cartId, ':pid' => $productId, ':qty' => $qty]);
        }

        json_success(build_cart_response($pdo, $user['id']), 'Jumlah keranjang diperbarui.');
    }

    if ($method === 'DELETE' && $sub === 'items' && $productId !== null) {
        $cartId = get_or_create_cart_id($pdo, $user['id']);
        $del = $pdo->prepare('DELETE FROM cart_items WHERE cart_id = :cid AND product_id = :pid');
        $del->execute([':cid' => $cartId, ':pid' => $productId]);
        json_success(build_cart_response($pdo, $user['id']), 'Produk dihapus dari keranjang.');
    }

    json_error('Endpoint keranjang tidak ditemukan.', 404);
}
