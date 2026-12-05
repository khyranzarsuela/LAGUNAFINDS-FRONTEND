<?php
// Products API (CRUD for seller)
// Methods: GET (list), POST (create), PUT (update), DELETE (delete)
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

if (session_status() === PHP_SESSION_NONE) session_start();

$user = require_role('seller', 'admin');
$user_id = $user['id'];
$role = $user['role'];

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

// GET: List products (seller's own products, or all for admin)
if ($method === 'GET') {
  if ($role === 'admin') {
    $stmt = db()->prepare('SELECT p.*, m.name as municipality_name FROM products p LEFT JOIN municipalities m ON p.municipality_id = m.id ORDER BY p.created_at DESC');
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
  } else {
    $stmt = db()->prepare('SELECT p.*, m.name as municipality_name FROM products p LEFT JOIN municipalities m ON p.municipality_id = m.id WHERE p.seller_id = ? ORDER BY p.created_at DESC');
    $stmt->execute([$user_id]);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
  }
  echo json_encode(['ok' => true, 'products' => $products]);
  exit;
}

// POST: Create product
if ($method === 'POST') {
  $name = trim($input['name'] ?? '');
  $price = floatval($input['price'] ?? 0);
  $stock = intval($input['stock'] ?? 0);
  $category = trim($input['category'] ?? '');
  $municipality_id = intval($input['municipality_id'] ?? 0);
  $description = trim($input['description'] ?? '');
  $image_url = trim($input['image_url'] ?? '');

  if (!$name || $price <= 0 || $stock < 0 || !$category || !$municipality_id) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Missing required fields']);
    exit;
  }

  $stmt = db()->prepare('INSERT INTO products (seller_id, name, price, stock, category, municipality_id, description, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())');
  $stmt->execute([$user_id, $name, $price, $stock, $category, $municipality_id, $description, $image_url]);

  echo json_encode(['ok' => true, 'product_id' => db()->lastInsertId()]);
  exit;
}

// PUT: Update product
if ($method === 'PUT') {
  $product_id = intval($input['product_id'] ?? 0);
  $name = trim($input['name'] ?? '');
  $price = floatval($input['price'] ?? 0);
  $stock = intval($input['stock'] ?? 0);
  $category = trim($input['category'] ?? '');
  $municipality_id = intval($input['municipality_id'] ?? 0);
  $description = trim($input['description'] ?? '');
  $image_url = trim($input['image_url'] ?? '');
  $is_active = isset($input['is_active']) ? ($input['is_active'] ? 1 : 0) : null;

  if (!$product_id) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Product ID required']);
    exit;
  }

  // Check ownership (sellers can only edit their own products)
  if ($role === 'seller') {
    $check = db()->prepare('SELECT seller_id FROM products WHERE id = ?');
    $check->execute([$product_id]);
    $prod = $check->fetch(PDO::FETCH_ASSOC);
    if (!$prod || $prod['seller_id'] != $user_id) {
      http_response_code(403);
      echo json_encode(['ok' => false, 'error' => 'Not your product']);
      exit;
    }
  }

  $fields = [];
  $params = [];
  if ($name !== '') { $fields[] = 'name = ?'; $params[] = $name; }
  if ($price > 0) { $fields[] = 'price = ?'; $params[] = $price; }
  if ($stock >= 0) { $fields[] = 'stock = ?'; $params[] = $stock; }
  if ($category !== '') { $fields[] = 'category = ?'; $params[] = $category; }
  if ($municipality_id > 0) { $fields[] = 'municipality_id = ?'; $params[] = $municipality_id; }
  if ($description !== '') { $fields[] = 'description = ?'; $params[] = $description; }
  if ($image_url !== '') { $fields[] = 'image_url = ?'; $params[] = $image_url; }
  if ($is_active !== null) { $fields[] = 'is_active = ?'; $params[] = $is_active; }

  if (empty($fields)) {
    echo json_encode(['ok' => true]);
    exit;
  }

  $params[] = $product_id;
  $sql = 'UPDATE products SET ' . implode(', ', $fields) . ' WHERE id = ?';
  $stmt = db()->prepare($sql);
  $stmt->execute($params);

  echo json_encode(['ok' => true]);
  exit;
}

// DELETE: Delete product
if ($method === 'DELETE') {
  $product_id = intval($input['product_id'] ?? 0);

  if (!$product_id) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Product ID required']);
    exit;
  }

  // Check ownership
  if ($role === 'seller') {
    $check = db()->prepare('SELECT seller_id FROM products WHERE id = ?');
    $check->execute([$product_id]);
    $prod = $check->fetch(PDO::FETCH_ASSOC);
    if (!$prod || $prod['seller_id'] != $user_id) {
      http_response_code(403);
      echo json_encode(['ok' => false, 'error' => 'Not your product']);
      exit;
    }
  }

  $stmt = db()->prepare('DELETE FROM products WHERE id = ?');
  $stmt->execute([$product_id]);

  echo json_encode(['ok' => true]);
  exit;
}
