<?php
declare(strict_types=1);

function start_secure_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');

    session_name('RASANYACHIPS_SID');
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'domain' => '',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();

    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function get_csrf_token(): string
{
    start_secure_session();
    return (string) $_SESSION['csrf_token'];
}

function verify_csrf_token(): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }

    start_secure_session();
    $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $postToken = $_POST['csrf_token'] ?? '';
    $token = $headerToken !== '' ? $headerToken : $postToken;

    if (!is_string($token) || $token === '' || empty($_SESSION['csrf_token'])) {
        json_error('Token keamanan CSRF tidak ditemukan. Silakan muat ulang halaman.', 403);
    }

    if (!hash_equals((string) $_SESSION['csrf_token'], $token)) {
        json_error('Token keamanan CSRF tidak valid atau kedaluwarsa.', 403);
    }
}

function current_authenticated_user(PDO $pdo): ?array
{
    start_secure_session();
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    $stmt = $pdo->prepare('
        SELECT u.id, u.username, u.name, u.email, u.phone, u.role, u.is_active, u.created_at,
               a.admin_level
        FROM users u
        LEFT JOIN admins a ON a.user_id = u.id
        WHERE u.id = :id
        LIMIT 1
    ');
    $stmt->execute([':id' => (int) $_SESSION['user_id']]);
    $user = $stmt->fetch();

    if (!$user || (int) $user['is_active'] !== 1) {
        $_SESSION = [];
        session_destroy();
        return null;
    }

    return format_user_payload($user);
}

function format_user_payload(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'username' => $user['username'],
        'name' => $user['name'],
        'email' => $user['email'],
        'phone' => $user['phone'] ?? '',
        'role' => $user['role'],
        'adminLevel' => $user['admin_level'] ?? ($user['role'] === 'superadmin' ? 'Admin Utama' : ($user['role'] === 'admin' ? 'Admin' : 'Pembeli')),
        'isActive' => (bool) ((int) ($user['is_active'] ?? 1)),
        'createdAt' => $user['created_at'] ?? null,
    ];
}

function require_auth(PDO $pdo): array
{
    $user = current_authenticated_user($pdo);
    if (!$user) {
        json_error('Silakan login terlebih dahulu untuk melanjutkan.', 401);
    }
    return $user;
}

function require_admin(PDO $pdo): array
{
    $user = require_auth($pdo);
    if (!in_array($user['role'], ['admin', 'superadmin'], true)) {
        json_error('Akses ditolak. Halaman ini hanya dapat diakses oleh Admin.', 403);
    }
    return $user;
}

function handle_product_image_upload(string $fieldName = 'image'): string
{
    if (!isset($_FILES[$fieldName]) || !is_array($_FILES[$fieldName])) {
        json_error('File gambar tidak ditemukan pada request.', 400);
    }

    $file = $_FILES[$fieldName];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        json_error('Gagal mengunggah gambar. Pastikan ukuran file maksimal 2MB.', 400);
    }

    $maxSize = 2 * 1024 * 1024;
    if (($file['size'] ?? 0) <= 0 || $file['size'] > $maxSize) {
        json_error('Ukuran gambar harus antara 1 byte hingga 2MB.', 400);
    }

    $tmpPath = $file['tmp_name'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $finfo ? finfo_file($finfo, $tmpPath) : '';
    if ($finfo) {
        finfo_close($finfo);
    }

    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!isset($allowed[$mime])) {
        json_error('Format gambar tidak didukung. Gunakan JPG, PNG, atau WEBP.', 422);
    }

    $imageInfo = @getimagesize($tmpPath);
    if ($imageInfo === false) {
        json_error('File yang diunggah bukan gambar yang valid.', 422);
    }

    $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'products';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        json_error('Direktori upload tidak dapat dibuat di server.', 500);
    }

    $filename = 'prod_' . bin2hex(random_bytes(12)) . '.' . $allowed[$mime];
    $destPath = $uploadDir . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file($tmpPath, $destPath)) {
        json_error('Gagal menyimpan file gambar ke server.', 500);
    }

    return '/rasanyachips/uploads/products/' . $filename;
}
