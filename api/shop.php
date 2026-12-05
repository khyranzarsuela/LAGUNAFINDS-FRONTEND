<?php
// Shop Profile API (for sellers)
// Methods: GET (get own shop), PUT (update shop)
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

if (session_status() === PHP_SESSION_NONE) session_start();

$user = require_role('seller');
$user_id = $user['id'];
$role = $user['role'];

if (!$user_id || $role !== 'seller') {
  http_response_code(403);
  echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
  exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

// GET: Get seller's shop profile
if ($method === 'GET') {
  $stmt = db()->prepare('SELECT u.id, u.first_name, u.last_name, u.email, u.municipality_id, m.name as municipality_name, u.shop_name, u.pickup_address, u.maker_story, u.phone FROM users u LEFT JOIN municipalities m ON u.municipality_id = m.id WHERE u.id = ?');
  $stmt->execute([$user_id]);
  $shop = $stmt->fetch(PDO::FETCH_ASSOC);

  if (!$shop) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'Shop not found']);
    exit;
  }

  echo json_encode(['ok' => true, 'shop' => $shop]);
  exit;
}

// PUT: Update shop profile
if ($method === 'PUT') {
  $shop_name = trim($input['shop_name'] ?? '');
  $pickup_address = trim($input['pickup_address'] ?? '');
  $maker_story = trim($input['maker_story'] ?? '');
  $phone = trim($input['phone'] ?? '');
  $municipality_id = intval($input['municipality_id'] ?? 0);

  $fields = [];
  $params = [];
  if ($shop_name !== '') { $fields[] = 'shop_name = ?'; $params[] = $shop_name; }
  if ($pickup_address !== '') { $fields[] = 'pickup_address = ?'; $params[] = $pickup_address; }
  if ($maker_story !== '') { $fields[] = 'maker_story = ?'; $params[] = $maker_story; }
  if ($phone !== '') { $fields[] = 'phone = ?'; $params[] = $phone; }
  if ($municipality_id > 0) { $fields[] = 'municipality_id = ?'; $params[] = $municipality_id; }

  if (empty($fields)) {
    echo json_encode(['ok' => true]);
    exit;
  }

  $params[] = $user_id;
  $sql = 'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?';
  $stmt = db()->prepare($sql);
  $stmt->execute($params);

  echo json_encode(['ok' => true]);
  exit;
}
