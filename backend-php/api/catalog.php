<?php
declare(strict_types=1);

function format_product_row(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'categoryId' => (int) $r['category_id'],
        'categoryName' => $r['category_name'] ?? '',
        'categorySlug' => $r['category_slug'] ?? '',
        'name' => $r['name'],
        'slug' => $r['slug'],
        'price' => (float) $r['price'],
        'stock' => (int) $r['stock'],
        'minStock' => (int) $r['min_stock'],
        'status' => $r['status'],
        'isArchived' => (bool) ((int) $r['is_archived']),
        'description' => $r['description'] ?? '',
        'imageUrl' => $r['image_url'] ?? '',
        'weightGram' => (int) ($r['weight_gram'] ?? 250),
        'soldCount' => (int) ($r['sold_count'] ?? 0),
        'createdAt' => $r['created_at'],
        'updatedAt' => $r['updated_at'],
    ];
}

function handle_category_routes(PDO $pdo, string $method, array $segments): void
{
    $categoryId = isset($segments[1]) && ctype_digit($segments[1]) ? (int) $segments[1] : null;

    if ($method === 'GET' && $categoryId === null) {
        $stmt = $pdo->query('
            SELECT c.id, c.name, c.slug, c.description, c.created_at, c.updated_at,
                   COUNT(p.id) AS total_products,
                   SUM(CASE WHEN p.status = "active" AND p.is_archived = 0 THEN 1 ELSE 0 END) AS active_products
            FROM kategori c
            LEFT JOIN produk p ON p.category_id = c.id
            GROUP BY c.id
            ORDER BY c.id ASC
        ');
        $rows = array_map(static function (array $r): array {
            return [
                'id' => (int) $r['id'],
                'name' => $r['name'],
                'slug' => $r['slug'],
                'description' => $r['description'] ?? '',
                'productCount' => (int) $r['total_products'],
                'activeProductCount' => (int) ($r['active_products'] ?? 0),
                'createdAt' => $r['created_at'],
                'updatedAt' => $r['updated_at'],
            ];
        }, $stmt->fetchAll());
        json_success($rows);
    }

    if ($method === 'POST' && $categoryId === null) {
        require_admin($pdo);
        $body = get_json_body();
        $name = clean_text($body['name'] ?? '', 100);
        $description = clean_text($body['description'] ?? '', 500);

        if ($name === '') {
            json_error('Nama kategori wajib diisi.', 422);
        }

        $slug = slugify($name);
        $dup = $pdo->prepare('SELECT id FROM kategori WHERE LOWER(name) = LOWER(:name) OR slug = :slug LIMIT 1');
        $dup->execute([':name' => $name, ':slug' => $slug]);
        if ($dup->fetch()) {
            json_error('Nama kategori sudah ada.', 409);
        }

        $ins = $pdo->prepare('INSERT INTO kategori (name, slug, description) VALUES (:name, :slug, :desc)');
        $ins->execute([
            ':name' => $name,
            ':slug' => $slug,
            ':desc' => $description !== '' ? $description : null,
        ]);
        $newId = (int) $pdo->lastInsertId();

        $get = $pdo->prepare('SELECT * FROM kategori WHERE id = :id');
        $get->execute([':id' => $newId]);
        $row = $get->fetch();
        json_success([
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'slug' => $row['slug'],
            'description' => $row['description'] ?? '',
            'productCount' => 0,
            'activeProductCount' => 0,
            'createdAt' => $row['created_at'],
        ], 'Kategori berhasil ditambahkan.', 201);
    }

    if ($method === 'PUT' && $categoryId !== null) {
        require_admin($pdo);
        $body = get_json_body();
        $name = clean_text($body['name'] ?? '', 100);
        $description = clean_text($body['description'] ?? '', 500);

        if ($name === '') {
            json_error('Nama kategori wajib diisi.', 422);
        }

        $exist = $pdo->prepare('SELECT id FROM kategori WHERE id = :id LIMIT 1');
        $exist->execute([':id' => $categoryId]);
        if (!$exist->fetch()) {
            json_error('Kategori tidak ditemukan.', 404);
        }

        $slug = slugify($name);
        $dup = $pdo->prepare('SELECT id FROM kategori WHERE (LOWER(name) = LOWER(:name) OR slug = :slug) AND id <> :id LIMIT 1');
        $dup->execute([':name' => $name, ':slug' => $slug, ':id' => $categoryId]);
        if ($dup->fetch()) {
            json_error('Nama kategori sudah digunakan.', 409);
        }

        $upd = $pdo->prepare('UPDATE kategori SET name = :name, slug = :slug, description = :desc WHERE id = :id');
        $upd->execute([
            ':name' => $name,
            ':slug' => $slug,
            ':desc' => $description !== '' ? $description : null,
            ':id' => $categoryId,
        ]);

        json_success(['id' => $categoryId, 'name' => $name, 'slug' => $slug, 'description' => $description], 'Kategori berhasil diperbarui.');
    }

    if ($method === 'DELETE' && $categoryId !== null) {
        require_admin($pdo);
        $linked = $pdo->prepare('SELECT COUNT(*) FROM produk WHERE category_id = :id');
        $linked->execute([':id' => $categoryId]);
        $count = (int) $linked->fetchColumn();
        if ($count > 0) {
            json_error("Kategori tidak dapat dihapus karena masih digunakan oleh {$count} produk.", 409);
        }

        $del = $pdo->prepare('DELETE FROM kategori WHERE id = :id');
        $del->execute([':id' => $categoryId]);
        if ($del->rowCount() === 0) {
            json_error('Kategori tidak ditemukan.', 404);
        }
        json_success(null, 'Kategori berhasil dihapus.');
    }

    json_error('Endpoint kategori tidak ditemukan.', 404);
}

function handle_product_routes(PDO $pdo, string $method, array $segments): void
{
    $idOrSlug = $segments[1] ?? null;

    if ($method === 'GET' && $idOrSlug === null) {
        $currentUser = current_authenticated_user($pdo);
        $isAdmin = $currentUser && in_array($currentUser['role'], ['admin', 'superadmin'], true);
        $includeInactive = $isAdmin && (($_GET['include_inactive'] ?? '0') === '1');

        $search = clean_text($_GET['search'] ?? '', 120);
        $categoryId = isset($_GET['category_id']) && ctype_digit((string) $_GET['category_id']) ? (int) $_GET['category_id'] : null;
        $sort = $_GET['sort'] ?? 'newest';

        $where = ['1=1'];
        $params = [];

        if (!$includeInactive) {
            $where[] = "p.status = 'active'";
            $where[] = 'p.is_archived = 0';
        }

        if ($search !== '') {
            $where[] = '(p.name LIKE :q1 OR p.description LIKE :q2 OR c.name LIKE :q3)';
            $like = '%' . $search . '%';
            $params[':q1'] = $like;
            $params[':q2'] = $like;
            $params[':q3'] = $like;
        }

        if ($categoryId !== null) {
            $where[] = 'p.category_id = :cat_id';
            $params[':cat_id'] = $categoryId;
        }

        $orderSql = 'p.created_at DESC, p.id DESC';
        if ($sort === 'price_asc') {
            $orderSql = 'p.price ASC, p.id DESC';
        } elseif ($sort === 'price_desc') {
            $orderSql = 'p.price DESC, p.id DESC';
        } elseif ($sort === 'bestseller') {
            $orderSql = 'p.sold_count DESC, p.id DESC';
        }

        $sql = '
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM produk p
            INNER JOIN kategori c ON c.id = p.category_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY ' . $orderSql;

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $products = array_map('format_product_row', $stmt->fetchAll());
        json_success($products);
    }

    if ($method === 'GET' && $idOrSlug !== null) {
        $currentUser = current_authenticated_user($pdo);
        $isAdmin = $currentUser && in_array($currentUser['role'], ['admin', 'superadmin'], true);

        if (ctype_digit($idOrSlug)) {
            $stmt = $pdo->prepare('
                SELECT p.*, c.name AS category_name, c.slug AS category_slug
                FROM produk p
                INNER JOIN kategori c ON c.id = p.category_id
                WHERE p.id = :id LIMIT 1
            ');
            $stmt->execute([':id' => (int) $idOrSlug]);
        } else {
            $stmt = $pdo->prepare('
                SELECT p.*, c.name AS category_name, c.slug AS category_slug
                FROM produk p
                INNER JOIN kategori c ON c.id = p.category_id
                WHERE p.slug = :slug LIMIT 1
            ');
            $stmt->execute([':slug' => clean_text($idOrSlug, 180)]);
        }

        $row = $stmt->fetch();
        if (!$row) {
            json_error('Produk tidak ditemukan.', 404);
        }
        if (!$isAdmin && ($row['status'] !== 'active' || (int) $row['is_archived'] === 1)) {
            json_error('Produk tidak tersedia.', 404);
        }

        json_success(format_product_row($row));
    }

    if ($method === 'POST' && $idOrSlug === null) {
        $admin = require_admin($pdo);
        $body = get_json_body();

        $name = clean_text($body['name'] ?? '', 160);
        $categoryId = isset($body['categoryId']) ? (int) $body['categoryId'] : 0;
        $price = isset($body['price']) ? (float) $body['price'] : -1;
        $stock = isset($body['stock']) ? (int) $body['stock'] : 0;
        $minStock = isset($body['minStock']) ? (int) $body['minStock'] : 10;
        $weightGram = isset($body['weightGram']) ? max(1, (int) $body['weightGram']) : 250;
        $status = ($body['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active';
        $description = clean_text($body['description'] ?? '', 2000);
        $imageUrl = validate_safe_image_url($body['imageUrl'] ?? null)
            ?? 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80';

        if ($name === '') {
            json_error('Nama produk wajib diisi.', 422);
        }
        if ($categoryId <= 0) {
            json_error('Kategori produk harus dipilih.', 422);
        }
        if (!is_numeric($body['price'] ?? null) || $price < 0) {
            json_error('Harga produk tidak boleh bernilai negatif (BR-01).', 422);
        }
        if ($stock < 0) {
            json_error('Jumlah stok awal tidak boleh bernilai negatif (BR-02).', 422);
        }
        if ($minStock < 0) {
            json_error('Ambang batas stok tidak boleh bernilai negatif.', 422);
        }

        $catStmt = $pdo->prepare('SELECT id FROM kategori WHERE id = :cid LIMIT 1');
        $catStmt->execute([':cid' => $categoryId]);
        if (!$catStmt->fetch()) {
            json_error('Kategori yang dipilih tidak valid.', 422);
        }

        $baseSlug = slugify($name);
        $slug = $baseSlug;
        $slugCheck = $pdo->prepare('SELECT id FROM produk WHERE slug = :slug LIMIT 1');
        $slugCheck->execute([':slug' => $slug]);
        if ($slugCheck->fetch()) {
            $slug = $baseSlug . '-' . bin2hex(random_bytes(2));
        }

        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('
                INSERT INTO produk (category_id, name, slug, price, stock, min_stock, status, is_archived, description, image_url, weight_gram)
                VALUES (:cid, :name, :slug, :price, :stock, :min_stock, :status, 0, :desc, :img, :weight)
            ');
            $ins->execute([
                ':cid' => $categoryId,
                ':name' => $name,
                ':slug' => $slug,
                ':price' => $price,
                ':stock' => $stock,
                ':min_stock' => $minStock,
                ':status' => $status,
                ':desc' => $description,
                ':img' => $imageUrl,
                ':weight' => $weightGram,
            ]);
            $productId = (int) $pdo->lastInsertId();

            if ($stock > 0) {
                $logStmt = $pdo->prepare('
                    INSERT INTO stock_logs (product_id, product_name, type, quantity, previous_stock, current_stock, reason, operator_id, operator_name)
                    VALUES (:pid, :pname, "initial", :qty, 0, :curr, :reason, :opid, :opname)
                ');
                $logStmt->execute([
                    ':pid' => $productId,
                    ':pname' => $name,
                    ':qty' => $stock,
                    ':curr' => $stock,
                    ':reason' => 'Pencatatan stok awal saat produk dibuat',
                    ':opid' => $admin['id'],
                    ':opname' => $admin['name'],
                ]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        $getStmt = $pdo->prepare('
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM produk p INNER JOIN kategori c ON c.id = p.category_id
            WHERE p.id = :id
        ');
        $getStmt->execute([':id' => $productId]);
        json_success(format_product_row($getStmt->fetch()), 'Produk berhasil ditambahkan.', 201);
    }

    if ($method === 'PUT' && $idOrSlug !== null && ctype_digit($idOrSlug)) {
        require_admin($pdo);
        $productId = (int) $idOrSlug;
        $body = get_json_body();

        $existStmt = $pdo->prepare('SELECT * FROM produk WHERE id = :id LIMIT 1');
        $existStmt->execute([':id' => $productId]);
        $existing = $existStmt->fetch();
        if (!$existing) {
            json_error('Produk tidak ditemukan.', 404);
        }

        $name = clean_text($body['name'] ?? '', 160);
        $categoryId = isset($body['categoryId']) ? (int) $body['categoryId'] : 0;
        $price = isset($body['price']) ? (float) $body['price'] : -1;
        $minStock = isset($body['minStock']) ? (int) $body['minStock'] : (int) $existing['min_stock'];
        $weightGram = isset($body['weightGram']) ? max(1, (int) $body['weightGram']) : (int) $existing['weight_gram'];
        $status = ($body['status'] ?? $existing['status']) === 'inactive' ? 'inactive' : 'active';
        $description = clean_text($body['description'] ?? (string) $existing['description'], 2000);
        $imageUrl = array_key_exists('imageUrl', $body)
            ? (validate_safe_image_url($body['imageUrl']) ?? $existing['image_url'])
            : $existing['image_url'];

        if ($name === '') {
            json_error('Nama produk wajib diisi.', 422);
        }
        if ($categoryId <= 0) {
            json_error('Kategori produk harus dipilih.', 422);
        }
        if (!is_numeric($body['price'] ?? null) || $price < 0) {
            json_error('Harga produk tidak boleh bernilai negatif (BR-01).', 422);
        }
        if ($minStock < 0) {
            json_error('Ambang batas stok tidak boleh bernilai negatif.', 422);
        }

        $catStmt = $pdo->prepare('SELECT id FROM kategori WHERE id = :cid LIMIT 1');
        $catStmt->execute([':cid' => $categoryId]);
        if (!$catStmt->fetch()) {
            json_error('Kategori tidak valid.', 422);
        }

        $upd = $pdo->prepare('
            UPDATE produk
            SET category_id = :cid, name = :name, price = :price, min_stock = :min_stock,
                status = :status, is_archived = :archived, description = :desc, image_url = :img, weight_gram = :weight
            WHERE id = :id
        ');
        $upd->execute([
            ':cid' => $categoryId,
            ':name' => $name,
            ':price' => $price,
            ':min_stock' => $minStock,
            ':status' => $status,
            ':archived' => $status === 'active' ? 0 : (int) $existing['is_archived'],
            ':desc' => $description,
            ':img' => $imageUrl,
            ':weight' => $weightGram,
            ':id' => $productId,
        ]);

        $getStmt = $pdo->prepare('
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM produk p INNER JOIN kategori c ON c.id = p.category_id
            WHERE p.id = :id
        ');
        $getStmt->execute([':id' => $productId]);
        json_success(format_product_row($getStmt->fetch()), 'Produk berhasil diperbarui.');
    }

    if ($method === 'DELETE' && $idOrSlug !== null && ctype_digit($idOrSlug)) {
        require_admin($pdo);
        $productId = (int) $idOrSlug;

        $existStmt = $pdo->prepare('SELECT id, name FROM produk WHERE id = :id LIMIT 1');
        $existStmt->execute([':id' => $productId]);
        if (!$existStmt->fetch()) {
            json_error('Produk tidak ditemukan.', 404);
        }

        $trxCheck = $pdo->prepare('SELECT COUNT(*) FROM order_items WHERE product_id = :pid');
        $trxCheck->execute([':pid' => $productId]);
        $hasOrders = (int) $trxCheck->fetchColumn() > 0;

        if ($hasOrders) {
            $arch = $pdo->prepare('UPDATE produk SET status = "inactive", is_archived = 1 WHERE id = :id');
            $arch->execute([':id' => $productId]);
            json_success([
                'archived' => true,
            ], 'Produk memiliki riwayat transaksi sehingga dinonaktifkan (diarsipkan) untuk menjaga integritas laporan historis (BR-07).');
        }

        $del = $pdo->prepare('DELETE FROM produk WHERE id = :id');
        $del->execute([':id' => $productId]);
        json_success(['archived' => false], 'Produk berhasil dihapus permanen.');
    }

    json_error('Endpoint produk tidak ditemukan.', 404);
}
