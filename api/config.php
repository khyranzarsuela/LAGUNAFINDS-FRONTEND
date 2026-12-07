<?php
// ===== LagunaFinds API — shared config =====
// DB: MariaDB/MySQL (XAMPP, port 3308)

declare(strict_types=1);

const DB_HOST = '127.0.0.1';
const DB_PORT = 3308;
const DB_NAME = 'lagunafinds';
const DB_USER = 'root';
const DB_PASS = '';

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    }
    return $pdo;
}

// JSON response helper
function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_err(string $msg, int $code = 400): void {
    json_out(['ok' => false, 'error' => $msg], $code);
}

function body(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $_POST;
}

function guest_token(): ?string {
    $t = $_SERVER['HTTP_X_GUEST_TOKEN'] ?? null;
    return ($t && preg_match('/^[a-zA-Z0-9_-]{8,64}$/', $t)) ? $t : null;
}

// Current session user (or null)
function current_user(): ?array {
    if (session_status() === PHP_SESSION_NONE) session_start();
    if (empty($_SESSION['uid'])) return null;
    static $user = null;
    if ($user === null) {
        $stmt = db()->prepare('SELECT id, first_name, last_name, email, role, municipality_id, is_active, address, vehicle_type, vehicle_id FROM users WHERE id = ?');
        $stmt->execute([$_SESSION['uid']]);
        $user = $stmt->fetch() ?: null;
    }
    return $user;
}

function require_user(): array {
    $u = current_user();
    if (!$u) json_err('Not logged in', 401);
    if (!$u['is_active']) json_err('Account deactivated', 403);
    return $u;
}

function require_role(string ...$roles): array {
    $u = require_user();
    if (!in_array($u['role'], $roles, true)) {
        json_err('Forbidden for role: ' . $u['role'], 403);
    }
    return $u;
}
