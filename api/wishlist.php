<?php
// ===== Wishlist API =====
// GET    /api/wishlist.php            -> list items (session user o guest token)
// POST   /api/wishlist.php            -> {key,name,town,price,img} toggle/save
// DELETE /api/wishlist.php?key=...    -> remove item
require __DIR__ . '/config.php';

$u = current_user();
$gt = guest_token();

// Kailangan ng isa: naka-login o may guest token
if (!$u && !$gt) json_err('Missing guest token', 400);

$method = $_SERVER['REQUEST_METHOD'];

// ---------- LIST ----------
if ($method === 'GET') {
    if ($u) {
        $stmt = db()->prepare('SELECT product_key AS `key`, name, town, price, img FROM wishlists WHERE user_id = ? ORDER BY created_at DESC');
        $stmt->execute([$u['id']]);
    } else {
        $stmt = db()->prepare('SELECT product_key AS `key`, name, town, price, img FROM wishlists WHERE guest_token = ? ORDER BY created_at DESC');
        $stmt->execute([$gt]);
    }
    json_out(['ok' => true, 'items' => $stmt->fetchAll()]);
}

// ---------- TOGGLE (add or remove) ----------
if ($method === 'POST') {
    $b = body();
    $key = trim($b['key'] ?? '');
    if ($key === '' || strlen($key) > 190) json_err('Invalid item key');

    // Toggle: kung existing na, alisin; kung wala, idagdag
    if ($u) {
        $stmt = db()->prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_key = ?');
        $stmt->execute([$u['id'], $key]);
    } else {
        $stmt = db()->prepare('SELECT id FROM wishlists WHERE guest_token = ? AND product_key = ?');
        $stmt->execute([$gt, $key]);
    }
    $existing = $stmt->fetch();

    if ($existing) {
        $stmt = db()->prepare('DELETE FROM wishlists WHERE id = ?');
        $stmt->execute([$existing['id']]);
        json_out(['ok' => true, 'wished' => false]);
    }

    $stmt = db()->prepare(
        'INSERT INTO wishlists (user_id, guest_token, product_key, name, town, price, img)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $u['id'] ?? null, $u ? null : $gt, $key,
        mb_substr($b['name'] ?? '', 0, 160),
        mb_substr($b['town'] ?? '', 0, 60) ?: null,
        isset($b['price']) ? (float)$b['price'] : null,
        $b['img'] ?? null,
    ]);
    json_out(['ok' => true, 'wished' => true]);
}

// ---------- REMOVE ----------
if ($method === 'DELETE') {
    $key = $_GET['key'] ?? '';
    if ($key === '') json_err('Missing key');
    if ($u) {
        $stmt = db()->prepare('DELETE FROM wishlists WHERE user_id = ? AND product_key = ?');
        $stmt->execute([$u['id'], $key]);
    } else {
        $stmt = db()->prepare('DELETE FROM wishlists WHERE guest_token = ? AND product_key = ?');
        $stmt->execute([$gt, $key]);
    }
    json_out(['ok' => true]);
}

json_err('Method not allowed', 405);
