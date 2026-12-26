<?php
declare(strict_types=1);

function handle_auth_routes(PDO $pdo, string $method, array $segments): void
{
    $action = $segments[1] ?? '';

    // GET /api/auth/me atau /api/auth/csrf
    if ($method === 'GET' && ($action === 'me' || $action === 'csrf')) {
        $user = current_authenticated_user($pdo);
        json_success([
            'user' => $user,
            'csrfToken' => get_csrf_token(),
        ]);
    }

    // POST /api/auth/register
    if ($method === 'POST' && $action === 'register') {
        $body = get_json_body();
        $name = clean_text($body['name'] ?? '', 120);
        $email = strtolower(clean_text($body['email'] ?? '', 150));
        $phone = clean_text($body['phone'] ?? '', 30);
        $password = (string) ($body['password'] ?? '');
        $address = clean_text($body['address'] ?? '', 500);
        $city = clean_text($body['city'] ?? '', 100);
        $postalCode = clean_text($body['postalCode'] ?? '', 15);

        $errors = [];
        if ($name === '' || mb_strlen($name) < 2) {
            $errors['name'] = 'Nama lengkap minimal 2 karakter.';
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Format email tidak valid.';
        }
        if ($phone === '' || !preg_match('/^[0-9+\-\s]{8,20}$/', $phone)) {
            $errors['phone'] = 'Nomor HP wajib diisi (8–20 digit/karakter telepon).';
        }
        if (strlen($password) < 6) {
            $errors['password'] = 'Password minimal 6 karakter.';
        }
        if (!empty($errors)) {
            json_error('Data registrasi tidak valid.', 422, $errors);
        }

        $checkStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $checkStmt->execute([':email' => $email]);
        if ($checkStmt->fetch()) {
            json_error('Email sudah terdaftar. Silakan gunakan email lain atau login.', 409, [
                'email' => 'Email sudah digunakan.',
            ]);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);

        $pdo->beginTransaction();
        try {
            $insertUser = $pdo->prepare('
                INSERT INTO users (username, name, email, phone, password_hash, role, is_active)
                VALUES (NULL, :name, :email, :phone, :hash, :role, 1)
            ');
            $insertUser->execute([
                ':name' => $name,
                ':email' => $email,
                ':phone' => $phone,
                ':hash' => $hash,
                ':role' => 'user',
            ]);
            $userId = (int) $pdo->lastInsertId();

            $insertCart = $pdo->prepare('INSERT INTO cart (user_id) VALUES (:uid)');
            $insertCart->execute([':uid' => $userId]);

            if ($address !== '') {
                $insertAddr = $pdo->prepare('
                    INSERT INTO alamat (user_id, label, recipient_name, recipient_phone, full_address, city, postal_code, is_default)
                    VALUES (:uid, :label, :rname, :rphone, :addr, :city, :postal, 1)
                ');
                $insertAddr->execute([
                    ':uid' => $userId,
                    ':label' => 'Rumah',
                    ':rname' => $name,
                    ':rphone' => $phone,
                    ':addr' => $address,
                    ':city' => $city !== '' ? $city : null,
                    ':postal' => $postalCode !== '' ? $postalCode : null,
                ]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        start_secure_session();
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        $user = current_authenticated_user($pdo);
        json_success([
            'user' => $user,
            'csrfToken' => $_SESSION['csrf_token'],
        ], 'Registrasi berhasil! Selamat datang di RasanyaChips.', 201);
    }

    // POST /api/auth/login
    if ($method === 'POST' && $action === 'login') {
        $body = get_json_body();
        $identifier = clean_text($body['identifier'] ?? $body['email'] ?? $body['username'] ?? '', 150);
        $password = (string) ($body['password'] ?? '');

        if ($identifier === '' || $password === '') {
            json_error('Email/username dan password wajib diisi.', 422);
        }

        $stmt = $pdo->prepare('
            SELECT u.id, u.username, u.name, u.email, u.phone, u.password_hash, u.role, u.is_active, u.created_at,
                   a.admin_level
            FROM users u
            LEFT JOIN admins a ON a.user_id = u.id
            WHERE LOWER(u.email) = LOWER(:ident1) OR LOWER(u.username) = LOWER(:ident2)
            LIMIT 1
        ');
        $stmt->execute([
            ':ident1' => $identifier,
            ':ident2' => $identifier,
        ]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($password, (string) $row['password_hash'])) {
            json_error('Email/username atau password tidak sesuai.', 401);
        }

        if ((int) $row['is_active'] !== 1) {
            json_error('Akun Anda sedang dinonaktifkan. Hubungi admin toko.', 403);
        }

        start_secure_session();
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $row['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        json_success([
            'user' => format_user_payload($row),
            'csrfToken' => $_SESSION['csrf_token'],
        ], 'Login berhasil.');
    }

    // POST /api/auth/logout
    if ($method === 'POST' && $action === 'logout') {
        start_secure_session();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                (bool) $params['secure'],
                (bool) $params['httponly']
            );
        }
        session_destroy();

        start_secure_session();
        json_success(['csrfToken' => get_csrf_token()], 'Logout berhasil.');
    }

    // PUT /api/auth/profile
    if ($method === 'PUT' && $action === 'profile') {
        $authUser = require_auth($pdo);
        $body = get_json_body();

        $name = clean_text($body['name'] ?? '', 120);
        $email = strtolower(clean_text($body['email'] ?? '', 150));
        $phone = clean_text($body['phone'] ?? '', 30);
        $currentPassword = (string) ($body['currentPassword'] ?? '');
        $newPassword = (string) ($body['newPassword'] ?? '');

        if ($name === '' || mb_strlen($name) < 2) {
            json_error('Nama lengkap minimal 2 karakter.', 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_error('Format email tidak valid.', 422);
        }
        if ($phone !== '' && !preg_match('/^[0-9+\-\s]{8,20}$/', $phone)) {
            json_error('Format nomor HP tidak valid.', 422);
        }

        $dupCheck = $pdo->prepare('SELECT id FROM users WHERE email = :email AND id <> :id LIMIT 1');
        $dupCheck->execute([':email' => $email, ':id' => $authUser['id']]);
        if ($dupCheck->fetch()) {
            json_error('Email sudah digunakan oleh akun lain.', 409);
        }

        $newHash = null;
        if ($newPassword !== '') {
            if (strlen($newPassword) < 6) {
                json_error('Password baru minimal 6 karakter.', 422);
            }
            $pwStmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = :id');
            $pwStmt->execute([':id' => $authUser['id']]);
            $pwRow = $pwStmt->fetch();
            if (!$pwRow || !password_verify($currentPassword, (string) $pwRow['password_hash'])) {
                json_error('Password saat ini tidak sesuai.', 422);
            }
            $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        }

        if ($newHash !== null) {
            $upd = $pdo->prepare('UPDATE users SET name = :name, email = :email, phone = :phone, password_hash = :hash WHERE id = :id');
            $upd->execute([
                ':name' => $name,
                ':email' => $email,
                ':phone' => $phone !== '' ? $phone : null,
                ':hash' => $newHash,
                ':id' => $authUser['id'],
            ]);
        } else {
            $upd = $pdo->prepare('UPDATE users SET name = :name, email = :email, phone = :phone WHERE id = :id');
            $upd->execute([
                ':name' => $name,
                ':email' => $email,
                ':phone' => $phone !== '' ? $phone : null,
                ':id' => $authUser['id'],
            ]);
        }

        $updated = current_authenticated_user($pdo);
        json_success(['user' => $updated], 'Profil akun berhasil diperbarui.');
    }

    json_error('Endpoint autentikasi tidak ditemukan.', 404);
}

function handle_address_routes(PDO $pdo, string $method, array $segments): void
{
    $user = require_auth($pdo);
    $addressId = isset($segments[1]) && ctype_digit($segments[1]) ? (int) $segments[1] : null;

    if ($method === 'GET' && $addressId === null) {
        $stmt = $pdo->prepare('
            SELECT id, user_id, label, recipient_name, recipient_phone, full_address, city, postal_code, is_default, created_at
            FROM alamat
            WHERE user_id = :uid
            ORDER BY is_default DESC, id DESC
        ');
        $stmt->execute([':uid' => $user['id']]);
        $rows = array_map(static function (array $r): array {
            return [
                'id' => (int) $r['id'],
                'label' => $r['label'],
                'recipientName' => $r['recipient_name'],
                'recipientPhone' => $r['recipient_phone'],
                'fullAddress' => $r['full_address'],
                'city' => $r['city'] ?? '',
                'postalCode' => $r['postal_code'] ?? '',
                'isDefault' => (bool) ((int) $r['is_default']),
            ];
        }, $stmt->fetchAll());

        json_success($rows);
    }

    if ($method === 'POST' && $addressId === null) {
        $body = get_json_body();
        $label = clean_text($body['label'] ?? 'Rumah', 50);
        $recipientName = clean_text($body['recipientName'] ?? '', 120);
        $recipientPhone = clean_text($body['recipientPhone'] ?? '', 30);
        $fullAddress = clean_text($body['fullAddress'] ?? '', 500);
        $city = clean_text($body['city'] ?? '', 100);
        $postalCode = clean_text($body['postalCode'] ?? '', 15);
        $isDefault = !empty($body['isDefault']) ? 1 : 0;

        if ($recipientName === '' || $recipientPhone === '' || $fullAddress === '') {
            json_error('Nama penerima, nomor HP, dan alamat lengkap wajib diisi.', 422);
        }

        $pdo->beginTransaction();
        try {
            $countStmt = $pdo->prepare('SELECT COUNT(*) FROM alamat WHERE user_id = :uid');
            $countStmt->execute([':uid' => $user['id']]);
            if ((int) $countStmt->fetchColumn() === 0) {
                $isDefault = 1;
            }
            if ($isDefault === 1) {
                $resetStmt = $pdo->prepare('UPDATE alamat SET is_default = 0 WHERE user_id = :uid');
                $resetStmt->execute([':uid' => $user['id']]);
            }

            $ins = $pdo->prepare('
                INSERT INTO alamat (user_id, label, recipient_name, recipient_phone, full_address, city, postal_code, is_default)
                VALUES (:uid, :label, :rname, :rphone, :addr, :city, :postal, :def)
            ');
            $ins->execute([
                ':uid' => $user['id'],
                ':label' => $label !== '' ? $label : 'Rumah',
                ':rname' => $recipientName,
                ':rphone' => $recipientPhone,
                ':addr' => $fullAddress,
                ':city' => $city !== '' ? $city : null,
                ':postal' => $postalCode !== '' ? $postalCode : null,
                ':def' => $isDefault,
            ]);
            $newId = (int) $pdo->lastInsertId();
            $pdo->commit();
            json_success(['id' => $newId], 'Alamat pengiriman berhasil disimpan.', 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    if ($method === 'PUT' && $addressId !== null) {
        $body = get_json_body();
        $label = clean_text($body['label'] ?? 'Rumah', 50);
        $recipientName = clean_text($body['recipientName'] ?? '', 120);
        $recipientPhone = clean_text($body['recipientPhone'] ?? '', 30);
        $fullAddress = clean_text($body['fullAddress'] ?? '', 500);
        $city = clean_text($body['city'] ?? '', 100);
        $postalCode = clean_text($body['postalCode'] ?? '', 15);
        $isDefault = !empty($body['isDefault']) ? 1 : 0;

        if ($recipientName === '' || $recipientPhone === '' || $fullAddress === '') {
            json_error('Nama penerima, nomor HP, dan alamat lengkap wajib diisi.', 422);
        }

        $ownerStmt = $pdo->prepare('SELECT id FROM alamat WHERE id = :id AND user_id = :uid LIMIT 1');
        $ownerStmt->execute([':id' => $addressId, ':uid' => $user['id']]);
        if (!$ownerStmt->fetch()) {
            json_error('Alamat tidak ditemukan.', 404);
        }

        $pdo->beginTransaction();
        try {
            if ($isDefault === 1) {
                $resetStmt = $pdo->prepare('UPDATE alamat SET is_default = 0 WHERE user_id = :uid');
                $resetStmt->execute([':uid' => $user['id']]);
            }

            $upd = $pdo->prepare('
                UPDATE alamat
                SET label = :label, recipient_name = :rname, recipient_phone = :rphone,
                    full_address = :addr, city = :city, postal_code = :postal, is_default = :def
                WHERE id = :id AND user_id = :uid
            ');
            $upd->execute([
                ':label' => $label !== '' ? $label : 'Rumah',
                ':rname' => $recipientName,
                ':rphone' => $recipientPhone,
                ':addr' => $fullAddress,
                ':city' => $city !== '' ? $city : null,
                ':postal' => $postalCode !== '' ? $postalCode : null,
                ':def' => $isDefault,
                ':id' => $addressId,
                ':uid' => $user['id'],
            ]);
            $pdo->commit();
            json_success(['id' => $addressId], 'Alamat pengiriman berhasil diperbarui.');
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    if ($method === 'DELETE' && $addressId !== null) {
        $del = $pdo->prepare('DELETE FROM alamat WHERE id = :id AND user_id = :uid');
        $del->execute([':id' => $addressId, ':uid' => $user['id']]);
        if ($del->rowCount() === 0) {
            json_error('Alamat tidak ditemukan.', 404);
        }
        json_success(null, 'Alamat berhasil dihapus.');
    }

    json_error('Endpoint alamat tidak ditemukan.', 404);
}
