<?php
// ===== Auth endpoints: login / register / logout / me =====
require __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) session_start();
$action = $_GET['action'] ?? '';

// ---------- REGISTER ----------
if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $b = body();
    $first = trim($b['first_name'] ?? '');
    $last  = trim($b['last_name'] ?? '');
    $email = strtolower(trim($b['email'] ?? ''));
    $phone = trim($b['phone'] ?? '');
    $pass  = (string)($b['password'] ?? '');
    $role  = in_array($b['role'] ?? '', ['buyer', 'seller', 'rider'], true) ? $b['role'] : 'buyer';
    $muni  = !empty($b['municipality_id']) ? (int)$b['municipality_id'] : null;

    // Form sends municipality NAME — resolve to id
    if ($muni === null && !empty($b['municipality'])) {
        $mname = trim($b['municipality']);
        $stmt = db()->prepare('SELECT id FROM municipalities WHERE name = ? OR LOWER(name) = LOWER(?)');
        $stmt->execute([$mname, $mname]);
        $m = $stmt->fetch();
        $muni = $m ? (int)$m['id'] : null;
    }

    // Server-side validation
    $errors = [];
    if ($first === '' || $last === '') $errors[] = 'First and last name are required.';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Invalid email format.';
    if (strlen($pass) < 8) $errors[] = 'Password must be at least 8 characters.';
    if (!preg_match('/[A-Za-z]/', $pass) || !preg_match('/\d/', $pass)) $errors[] = 'Password must contain letters and numbers.';
    if ($errors) json_err(implode(' ', $errors));

    $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) json_err('Email already registered.', 409);

    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $stmt = db()->prepare(
        'INSERT INTO users (first_name, last_name, email, phone, password_hash, role, municipality_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$first, $last, $email, $phone ?: null, $hash, $role, $muni]);
    $uid = (int)db()->lastInsertId();

    $_SESSION['uid'] = $uid;
    json_out(['ok' => true, 'user' => public_user($uid)]);
}

// ---------- LOGIN ----------
if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $b = body();
    $email = strtolower(trim($b['email'] ?? ''));
    $pass  = (string)($b['password'] ?? '');
    if ($email === '' || $pass === '') json_err('Email and password are required.');

    $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $u = $stmt->fetch();

    // Generic message — don't reveal which field is wrong
    if (!$u || !password_verify($pass, $u['password_hash'])) {
        json_err('Invalid email or password.', 401);
    }
    if (!$u['is_active']) json_err('This account has been deactivated.', 403);

    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    json_out(['ok' => true, 'user' => public_user((int)$u['id'])]);
}

// ---------- LOGOUT ----------
if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    json_out(['ok' => true]);
}

// ---------- ME ----------
if ($action === 'me') {
    $u = current_user();
    json_out(['ok' => true, 'user' => $u ? public_user((int)$u['id']) : null]);
}

// ---------- UPDATE PROFILE ----------
if ($action === 'update_profile' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = require_user();
    $b = body();

    $first = trim($b['first_name'] ?? '');
    $last = trim($b['last_name'] ?? '');
    $phone = trim($b['phone'] ?? '');
    $address = trim($b['address'] ?? '');
    $muni = !empty($b['municipality_id']) ? (int)$b['municipality_id'] : null;
    $vehicle_type = trim($b['vehicle_type'] ?? '');
    $vehicle_id = trim($b['vehicle_id'] ?? '');

    $fields = [];
    $params = [];
    if ($first !== '') { $fields[] = 'first_name = ?'; $params[] = $first; }
    if ($last !== '') { $fields[] = 'last_name = ?'; $params[] = $last; }
    if ($phone !== '') { $fields[] = 'phone = ?'; $params[] = $phone; }
    if ($address !== '') { $fields[] = 'address = ?'; $params[] = $address; }
    if ($muni !== null) { $fields[] = 'municipality_id = ?'; $params[] = $muni; }
    if ($vehicle_type !== '') { $fields[] = 'vehicle_type = ?'; $params[] = $vehicle_type; }
    if ($vehicle_id !== '') { $fields[] = 'vehicle_id = ?'; $params[] = $vehicle_id; }

    if (empty($fields)) {
        json_out(['ok' => true]);
    }

    $params[] = $u['id'];
    $sql = 'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    json_out(['ok' => true, 'user' => public_user((int)$u['id'])]);
}

json_err('Unknown auth action', 404);

function public_user(int $id): array {
    $stmt = db()->prepare(
        'SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.municipality_id, u.is_active, u.address, u.vehicle_type, u.vehicle_id,
                m.name AS municipality
         FROM users u LEFT JOIN municipalities m ON m.id = u.municipality_id
         WHERE u.id = ?'
    );
    $stmt->execute([$id]);
    $u = $stmt->fetch();
    if (!$u) return [];
    return [
        'id' => (int)$u['id'],
        'name' => trim($u['first_name'] . ' ' . $u['last_name']),
        'first_name' => $u['first_name'],
        'last_name' => $u['last_name'],
        'email' => $u['email'],
        'phone' => $u['phone'],
        'role' => $u['role'],
        'municipality' => $u['municipality'],
        'municipality_id' => $u['municipality_id'] !== null ? (int)$u['municipality_id'] : null,
        'is_active' => (bool)$u['is_active'],
        'address' => $u['address'],
        'vehicle_type' => $u['vehicle_type'],
        'vehicle_id' => $u['vehicle_id'],
    ];
}
