<?php
declare(strict_types=1);

function send_security_headers(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
}

function json_response(array $payload, int $statusCode = 200): void
{
    send_security_headers();
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_success($data = null, string $message = 'OK', int $statusCode = 200): void
{
    json_response([
        'success' => true,
        'message' => $message,
        'data' => $data,
    ], $statusCode);
}

function json_error(string $message, int $statusCode = 400, array $errors = []): void
{
    $payload = [
        'success' => false,
        'message' => $message,
    ];
    if (!empty($errors)) {
        $payload['errors'] = $errors;
    }
    json_response($payload, $statusCode);
}

function get_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_error('Format JSON request tidak valid.', 400);
    }
    return $decoded;
}

function clean_text(?string $value, int $maxLength = 500): string
{
    $trimmed = trim((string) $value);
    $trimmed = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $trimmed) ?? '';
    if (mb_strlen($trimmed) > $maxLength) {
        $trimmed = mb_substr($trimmed, 0, $maxLength);
    }
    return $trimmed;
}

function slugify(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    $slug = trim($slug, '-');
    return $slug !== '' ? $slug : 'item-' . bin2hex(random_bytes(3));
}

function validate_safe_image_url(?string $url): ?string
{
    if ($url === null) {
        return null;
    }
    $trimmed = trim($url);
    if ($trimmed === '') {
        return null;
    }
    // Izinkan path upload relatif lokal atau URL http/https yang valid
    if (str_starts_with($trimmed, '/uploads/') || str_starts_with($trimmed, 'uploads/')) {
        return '/' . ltrim($trimmed, '/');
    }
    if (str_starts_with($trimmed, '/rasanyachips/uploads/')) {
        return $trimmed;
    }
    if (filter_var($trimmed, FILTER_VALIDATE_URL)) {
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        if (in_array($scheme, ['http', 'https'], true)) {
            return $trimmed;
        }
    }
    return null;
}
