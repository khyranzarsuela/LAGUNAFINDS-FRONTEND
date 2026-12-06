<?php
// Orders API
// Methods: GET (list), PUT (update status)
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

if (session_status() === PHP_SESSION_NONE) session_start();

$user = require_user();
$user_id = $user['id'];
$role = $user['role'];

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

// GET: List orders based on role
if ($method === 'GET') {
  if ($role === 'admin') {
    // Admin sees all orders
    $stmt = db()->prepare('
      SELECT o.*, CONCAT(u.first_name, " ", u.last_name) as buyer_name, u.address as buyer_address, o.delivery_address, d.rider_id, CONCAT(r.first_name, " ", r.last_name) as rider_name
      FROM orders o
      LEFT JOIN users u ON o.buyer_id = u.id
      LEFT JOIN deliveries d ON o.id = d.order_id
      LEFT JOIN users r ON d.rider_id = r.id
      ORDER BY o.placed_at DESC
    ');
    $stmt->execute();
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
  } elseif ($role === 'seller') {
    // Seller sees orders containing their products
    $stmt = db()->prepare('
      SELECT o.*, CONCAT(u.first_name, " ", u.last_name) as buyer_name, u.address as buyer_address, pm.name as municipality_name, p.name as product_name, oi.quantity, oi.unit_price as item_price
      FROM orders o
      LEFT JOIN users u ON o.buyer_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN municipalities pm ON p.municipality_id = pm.id
      WHERE p.seller_id = ?
      ORDER BY o.placed_at DESC
    ');
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
  } elseif ($role === 'buyer') {
    // Buyer sees their own orders
    $stmt = db()->prepare('
      SELECT o.*, d.rider_id, CONCAT(r.first_name, " ", r.last_name) as rider_name
      FROM orders o
      LEFT JOIN deliveries d ON o.id = d.order_id
      LEFT JOIN users r ON d.rider_id = r.id
      WHERE o.buyer_id = ?
      ORDER BY o.placed_at DESC
    ');
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
  } elseif ($role === 'rider') {
    // Rider sees assigned deliveries
    $stmt = db()->prepare('
      SELECT o.*, CONCAT(u.first_name, " ", u.last_name) as buyer_name, o.delivery_address as buyer_address, u.phone as buyer_phone, d.status as delivery_status
      FROM orders o
      LEFT JOIN users u ON o.buyer_id = u.id
      LEFT JOIN deliveries d ON o.id = d.order_id
      WHERE d.rider_id = ?
      ORDER BY o.placed_at DESC
    ');
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
  } else {
    $orders = [];
  }

  echo json_encode(['ok' => true, 'orders' => $orders]);
  exit;
}

// PUT: Update order status
if ($method === 'PUT') {
  $order_id = intval($input['order_id'] ?? 0);
  $status = trim($input['status'] ?? '');

  if (!$order_id || !$status) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Order ID and status required']);
    exit;
  }

  // Validate status
  $valid_statuses = ['pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!in_array($status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid status']);
    exit;
  }

  // Role-based permission checks
  if ($role === 'seller') {
    // Seller can update: pending -> confirmed, confirmed -> packed
    $check = db()->prepare('SELECT o.status FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id LEFT JOIN products p ON oi.product_id = p.id WHERE o.id = ? AND p.seller_id = ? LIMIT 1');
    $check->execute([$order_id, $user_id]);
    $order = $check->fetch(PDO::FETCH_ASSOC);
    if (!$order) {
      http_response_code(403);
      echo json_encode(['ok' => false, 'error' => 'Not your order']);
      exit;
    }
    $current = $order['status'];
    if (!(
      ($current === 'pending' && $status === 'confirmed') ||
      ($current === 'confirmed' && $status === 'packed')
    )) {
      http_response_code(400);
      echo json_encode(['ok' => false, 'error' => 'Invalid status transition for seller']);
      exit;
    }
  } elseif ($role === 'admin') {
    // Admin can update any status
  } elseif ($role === 'rider') {
    // Rider can update: packed -> out_for_delivery, out_for_delivery -> delivered
    $check = db()->prepare('SELECT o.status FROM orders o LEFT JOIN deliveries d ON o.id = d.order_id WHERE o.id = ? AND d.rider_id = ?');
    $check->execute([$order_id, $user_id]);
    $order = $check->fetch(PDO::FETCH_ASSOC);
    if (!$order) {
      http_response_code(403);
      echo json_encode(['ok' => false, 'error' => 'Not your delivery']);
      exit;
    }
    $current = $order['status'];
    if (!(
      ($current === 'packed' && $status === 'out_for_delivery') ||
      ($current === 'out_for_delivery' && $status === 'delivered')
    )) {
      http_response_code(400);
      echo json_encode(['ok' => false, 'error' => 'Invalid status transition for rider']);
      exit;
    }
  } else {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
    exit;
  }

  // Update order status
  $stmt = db()->prepare('UPDATE orders SET status = ? WHERE id = ?');
  $stmt->execute([$status, $order_id]);

  // If status is 'delivered', create notification for buyer
  if ($status === 'delivered') {
    $getBuyer = db()->prepare('SELECT buyer_id FROM orders WHERE id = ?');
    $getBuyer->execute([$order_id]);
    $buyer = $getBuyer->fetch(PDO::FETCH_ASSOC);
    if ($buyer) {
      $notif = db()->prepare('INSERT INTO notifications (user_id, type, title, message, created_at) VALUES (?, ?, ?, ?, NOW())');
      $notif->execute([$buyer['buyer_id'], 'order_delivered', 'Order Delivered', 'Your order #' . $order_id . ' has been delivered!']);
    }
  }

  echo json_encode(['ok' => true]);
  exit;
}
