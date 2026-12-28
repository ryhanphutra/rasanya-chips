<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/catalog.php';
require_once __DIR__ . '/cart.php';
require_once __DIR__ . '/orders.php';
require_once __DIR__ . '/admin.php';

start_secure_session();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'GET') {
    // Segera lepaskan lock file session agar request GET paralel (products, categories, auth/me) tidak saling menunggu
    session_write_close();
}
if ($method === 'OPTIONS') {
    send_security_headers();
    http_response_code(204);
    exit;
}

// Ambil route dari query param (?route=...) atau PATH_INFO
$route = '';
if (isset($_GET['route']) && is_string($_GET['route'])) {
    $route = $_GET['route'];
} elseif (!empty($_SERVER['PATH_INFO'])) {
    $route = $_SERVER['PATH_INFO'];
} else {
    $uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $pos = strpos($uriPath, '/api/');
    if ($pos !== false) {
        $route = substr($uriPath, $pos + 5);
    }
}

$route = trim($route, '/');
$segments = $route === '' ? [] : explode('/', $route);
$resource = $segments[0] ?? '';

try {
    $pdo = get_db();

    // Validasi CSRF untuk semua permintaan mutasi (POST, PUT, PATCH, DELETE)
    verify_csrf_token();

    switch ($resource) {
        case 'health':
            $pdo->query('SELECT 1');
            json_success(['status' => 'healthy', 'timestamp' => date('c')]);
            break;

        case 'auth':
            handle_auth_routes($pdo, $method, $segments);
            break;

        case 'addresses':
            handle_address_routes($pdo, $method, $segments);
            break;

        case 'categories':
            handle_category_routes($pdo, $method, $segments);
            break;

        case 'products':
            handle_product_routes($pdo, $method, $segments);
            break;

        case 'upload':
            if ($method === 'POST' && ($segments[1] ?? '') === 'product-image') {
                require_admin($pdo);
                $imageUrl = handle_product_image_upload('image');
                json_success(['imageUrl' => $imageUrl], 'Gambar produk berhasil diunggah.');
            }
            json_error('Endpoint upload tidak ditemukan.', 404);
            break;

        case 'cart':
            handle_cart_routes($pdo, $method, $segments);
            break;

        case 'orders':
            handle_order_routes($pdo, $method, $segments);
            break;

        case 'admin':
            handle_admin_routes($pdo, $method, $segments);
            break;

        default:
            json_error('Endpoint API tidak ditemukan.', 404);
    }
} catch (PDOException $e) {
    error_log('[RasanyaChips DB Error] ' . $e->getMessage());
    json_error('Terjadi kesalahan koneksi atau kueri database.', 500);
} catch (Throwable $e) {
    error_log('[RasanyaChips Server Error] ' . $e->getMessage());
    json_error('Terjadi kesalahan internal server.', 500);
}
