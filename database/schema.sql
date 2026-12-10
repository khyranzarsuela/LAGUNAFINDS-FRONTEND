-- ============================================================
-- LagunaFinds — MySQL Database Schema
-- Safe to re-run: drops and recreates tables.
-- Import via phpMyAdmin/Workbench or: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS lagunafinds
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lagunafinds;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS wishlists;
DROP TABLE IF EXISTS deliveries;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS product_images;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS municipalities;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- Municipalities of Laguna (reference table)
-- ------------------------------------------------------------
CREATE TABLE municipalities (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(60)  NOT NULL UNIQUE,
  signature_product VARCHAR(120) DEFAULT NULL,
  products      TEXT,             -- comma-separated product list
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- NOTE: ang mahabang history/heritage descriptions ay nasa frontend lang
-- (scripts/municipalities.js), hindi sa database.

INSERT INTO municipalities (name, signature_product, products) VALUES
  ('Alaminos', 'Kakanin / Espasol', 'Espasol, Rice Cakes, Kakanin'),
  ('Biñan', 'Furniture & Handicrafts', 'Furniture, Handicrafts, Local Delicacies'),
  ('Bay', 'Monay Ba-i', 'Monay Ba-i Bread, Buko Pie, Local Baked Goods'),
  ('Calamba', 'Coffee & Freshwater Fish', 'Coffee, Bangus, Local Delicacies'),
  ('Calauan', 'Pineapple Products', 'Piñatuyo, Piñachampoy, Piñapie, Piña Putoseko, Piñube, Piña Atchara'),
  ('Cabuyao', 'Fish & Food Products', 'Fresh Fish, Local Delicacies, Processed Foods'),
  ('Cavinti', 'Sambalilo & Pandan Handicrafts', 'Sambalilo Hats, Pandan Mats, Woven Baskets'),
  ('Famy', 'Bamboo Handicrafts', 'Salakot, Bilao, Baskets, Fans (Pamaypay)'),
  ('Kalayaan', 'Kamoteng Kahoy (Cassava)', 'Cassava Cake, Cassava Suman, Cassava Chips'),
  ('Liliw', 'Footwear / Tsinelas', 'Handmade Slippers, Sandals, Leather Shoes'),
  ('Los Baños', 'Buko Pie', 'Buko Pie, Espasol, Fresh Tilapia'),
  ('Luisiana', 'Pandan Handicrafts', 'Bayong, Banig, Pandan Hats, Handbags, Baskets'),
  ('Lumban', 'Embroidery / Burdang Lumban', 'Barong Tagalog, Filipiniana Dresses, Terno, Wedding Gowns, Tablecloths'),
  ('Mabitac', 'Rattan & Natural Fiber Crafts', 'Bubo (Fish Traps), Rattan Furniture, Abaca Products, Toothpicks'),
  ('Magdalena', 'Bamboo Handicrafts', 'Bamboo Baskets, Furniture, Decorations, Accessories'),
  ('Majayjay', 'Mountain Coffee', 'Arabica Coffee, Citrus Fruits'),
  ('Nagcarlan', 'Underground Cemetery & Local Delicacies', 'Local Kakanin, Rice, Agricultural Products'),
  ('Paete', 'Woodcarving & Papier-Mâché', 'Wooden Figures, Religious Images, Souvenirs'),
  ('Pagsanjan', 'Banig Mats & Handicrafts', 'Banig Mats, Woven Products, Local Delicacies'),
  ('Pakil', 'Kayas Wood Shavings', 'Kayas, Birhen-Birhenan Cookies, Kakanin (Espasol, Bibingka, Puto Bumbong)'),
  ('Pangil', 'Tinuto & Woven Crafts', 'Tinuto, Yema Cakes, Cassava Cakes, Sawali, Bamboo Crafts'),
  ('Pila', 'Salted Duck Eggs & Kesong Puti', 'Itlog na Maalat, Kesong Puti, Bibingka, Puto'),
  ('Rizal', 'Lanzones & Homemade Sweets', 'Lanzones, Rambutan, Meringue, Walis Tingting, Coconut Products'),
  ('San Pablo', 'Furniture', 'Furniture, Local Delicacies'),
  ('San Pedro', 'Coffee & Agribusiness', 'Coffee, Agricultural Products, Local Delicacies'),
  ('Santa Cruz', 'Kesong Puti', 'Kesong Puti, Bibingka de Macapuno, Uraro'),
  ('Santa Rosa', 'Footwear & Furniture', 'Footwear, Furniture, Industrial Products'),
  ('Siniloan', 'Ginataang Bayuko & Native Delicacies', 'Ginataang Bayuko, Yapyap Dishes, Kalamay, Puto, Latik'),
  ('Victoria', 'Duck Products', 'Kinulob na Itik, Itlog na Pula, Balut, Penoy');

-- ------------------------------------------------------------
-- Roles (1=Admin, 2=Seller, 3=User, 4=Rider)
-- ------------------------------------------------------------
CREATE TABLE roles (
  id   TINYINT UNSIGNED PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE,
  slug VARCHAR(30) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO roles (id, name, slug) VALUES
  (1, 'Admin',  'admin'),
  (2, 'Seller', 'seller'),
  (3, 'User',   'buyer'),
  (4, 'Rider',  'rider');

-- ------------------------------------------------------------
-- Users — buyers (User), sellers, riders, admins
-- ------------------------------------------------------------
CREATE TABLE users (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name      VARCHAR(60)  NOT NULL,
  last_name       VARCHAR(60)  NOT NULL,
  username        VARCHAR(50)  NOT NULL UNIQUE,
  email           VARCHAR(120) NOT NULL UNIQUE,
  phone           VARCHAR(20)  DEFAULT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  role_id         TINYINT UNSIGNED NOT NULL DEFAULT 3,
  municipality_id INT UNSIGNED DEFAULT NULL,
  address         VARCHAR(255) DEFAULT NULL,
  vehicle_type    VARCHAR(40)  DEFAULT NULL,
  vehicle_id      VARCHAR(60)  DEFAULT NULL,
  shop_name       VARCHAR(120) DEFAULT NULL,
  pickup_address  VARCHAR(255) DEFAULT NULL,
  maker_story     TEXT         DEFAULT NULL,
  avatar_url      VARCHAR(255) DEFAULT NULL,
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_role_id (role_id),
  FOREIGN KEY (role_id)         REFERENCES roles(id)          ON DELETE RESTRICT,
  FOREIGN KEY (municipality_id) REFERENCES municipalities(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Products
-- ------------------------------------------------------------
CREATE TABLE products (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  seller_id       INT UNSIGNED NOT NULL,
  municipality_id INT UNSIGNED NOT NULL,
  name            VARCHAR(160) NOT NULL,
  description     TEXT,
  price           DECIMAL(10,2) NOT NULL,
  stock           INT UNSIGNED NOT NULL DEFAULT 0,
  category        VARCHAR(60) DEFAULT NULL,
  image_url       VARCHAR(255) DEFAULT NULL,
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_municipality (municipality_id),
  INDEX idx_category (category),
  FOREIGN KEY (seller_id)       REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (municipality_id) REFERENCES municipalities(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE product_images (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id  INT UNSIGNED NOT NULL,
  image_url   VARCHAR(255) NOT NULL,
  sort_order  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Cart
-- ------------------------------------------------------------
CREATE TABLE cart_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  quantity    INT UNSIGNED NOT NULL DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product (user_id, product_id),
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Orders
-- ------------------------------------------------------------
CREATE TABLE orders (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number     VARCHAR(20) NOT NULL UNIQUE,          -- e.g. LF-2026-0001
  buyer_id         INT UNSIGNED NOT NULL,
  status           ENUM('pending','confirmed','packed','out_for_delivery','delivered','cancelled')
                   NOT NULL DEFAULT 'pending',
  fulfillment      ENUM('pickup','rider','courier') NOT NULL DEFAULT 'pickup',
  delivery_address VARCHAR(255) DEFAULT NULL,
  subtotal         DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_fee     DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount         DECIMAL(10,2) NOT NULL DEFAULT 0,
  total            DECIMAL(10,2) NOT NULL DEFAULT 0,
  placed_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_buyer (buyer_id),
  INDEX idx_status (status),
  FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id    INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  quantity    INT UNSIGNED NOT NULL,
  unit_price  DECIMAL(10,2) NOT NULL,   -- snapshot ng price nung order
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Delivery assignments (rider)
-- ------------------------------------------------------------
CREATE TABLE deliveries (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id    INT UNSIGNED NOT NULL,
  rider_id    INT UNSIGNED DEFAULT NULL,
  status      ENUM('assigned','picked_up','in_transit','delivered') NOT NULL DEFAULT 'assigned',
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP NULL DEFAULT NULL,
  UNIQUE KEY uq_order (order_id),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (rider_id) REFERENCES users(id)   ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Reviews
-- ------------------------------------------------------------
CREATE TABLE reviews (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id  INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  order_id    INT UNSIGNED DEFAULT NULL,
  rating      TINYINT UNSIGNED NOT NULL,           -- 1-5
  comment     TEXT,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Wishlist / Save for Later
-- ------------------------------------------------------------
CREATE TABLE wishlists (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED DEFAULT NULL,
  guest_token VARCHAR(64)  DEFAULT NULL,      -- para sa hindi naka-login
  product_key VARCHAR(190) NOT NULL,          -- "name|town" o product_id kapag may products na
  product_id  INT UNSIGNED DEFAULT NULL,
  name        VARCHAR(160) NOT NULL,
  town        VARCHAR(60)  DEFAULT NULL,
  price       DECIMAL(10,2) DEFAULT NULL,
  img         TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_guest (guest_token),
  UNIQUE KEY uq_user_item (user_id, product_key),
  UNIQUE KEY uq_guest_item (guest_token, product_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Notifications (per user, role-based feed)
-- ------------------------------------------------------------
CREATE TABLE notifications (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED DEFAULT NULL,
  role        ENUM('buyer','seller','rider','admin') NOT NULL,
  title       VARCHAR(160) NOT NULL,
  body        TEXT,
  link        VARCHAR(255) DEFAULT NULL,
  is_read     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id, is_read),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Demo accounts (password for all: demo1234)
-- role_id: 1 = Admin, 2 = Seller, 3 = User, 4 = Rider
-- ------------------------------------------------------------
INSERT INTO users
  (first_name, last_name, username, email, phone, password_hash, role_id, municipality_id, address, vehicle_type, vehicle_id, shop_name, pickup_address, maker_story)
VALUES
  (
    'LagunaFinds', 'Admin', 'admin', 'admin@lagunafinds.com', '09170000001',
    '$2y$10$.SUO9.b2i7QZhIkxm9zvvOmZXImKY590ZZ0QEEZ5Gn/nunk/F8UXe',
    1, 26, 'Capitol Compound, Santa Cruz, Laguna', NULL, NULL, NULL, NULL, NULL
  ),
  (
    'Arturo', 'Mendoza', 'seller', 'seller@lagunafinds.com', '09170000002',
    '$2y$10$.SUO9.b2i7QZhIkxm9zvvOmZXImKY590ZZ0QEEZ5Gn/nunk/F8UXe',
    2, 18, '123 Rizal St, Paete, Laguna', NULL, NULL,
    'Mang Arturo''s Woodcraft', '123 Rizal St, Paete, Laguna',
    'Three generations of traditional Paete woodcarving craftsmanship.'
  ),
  (
    'Juan', 'Dela Cruz', 'buyer', 'buyer@lagunafinds.com', '09170000003',
    '$2y$10$.SUO9.b2i7QZhIkxm9zvvOmZXImKY590ZZ0QEEZ5Gn/nunk/F8UXe',
    3, 26, '45 P. Burgos St, Santa Cruz, Laguna', NULL, NULL, NULL, NULL, NULL
  ),
  (
    'Mark', 'Villanueva', 'rider', 'rider@lagunafinds.com', '09170000004',
    '$2y$10$.SUO9.b2i7QZhIkxm9zvvOmZXImKY590ZZ0QEEZ5Gn/nunk/F8UXe',
    4, 11, '88 Lopez Ave, Los Baños, Laguna', 'motorcycle', 'MC 1234', NULL, NULL, NULL
  );
