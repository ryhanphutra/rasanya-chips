-- =============================================================================
-- RasanyaChips E-Commerce Marketplace Database Schema (MySQL / MariaDB)
-- Compatible with XAMPP MariaDB 10.4+ / MySQL 8.0+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `rasanyachips_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `rasanyachips_db`;

SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 1. Tabel users (Pembeli, Admin, Superadmin)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin', 'superadmin') NOT NULL DEFAULT 'user',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_username` (`username`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Tabel admins (Metadata / profil administratif tambahan)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `admin_level` ENUM('Kasir', 'Admin', 'Admin Utama') NOT NULL DEFAULT 'Admin',
  `department` VARCHAR(80) NOT NULL DEFAULT 'Operasional Toko',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_user_id` (`user_id`),
  CONSTRAINT `fk_admins_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Tabel alamat (Alamat pengiriman pembeli)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `alamat` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `label` VARCHAR(50) NOT NULL DEFAULT 'Rumah',
  `recipient_name` VARCHAR(120) NOT NULL,
  `recipient_phone` VARCHAR(30) NOT NULL,
  `full_address` TEXT NOT NULL,
  `city` VARCHAR(100) NULL,
  `postal_code` VARCHAR(15) NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_alamat_user_id` (`user_id`),
  CONSTRAINT `fk_alamat_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Tabel kategori (Kategori produk keripik)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `kategori` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_kategori_name` (`name`),
  UNIQUE KEY `uq_kategori_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Tabel produk
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `produk` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `stock` INT NOT NULL DEFAULT 0,
  `min_stock` INT NOT NULL DEFAULT 10,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `is_archived` TINYINT(1) NOT NULL DEFAULT 0,
  `description` TEXT NULL,
  `image_url` VARCHAR(500) NULL,
  `weight_gram` INT UNSIGNED NOT NULL DEFAULT 250,
  `sold_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_produk_slug` (`slug`),
  KEY `idx_produk_category_id` (`category_id`),
  KEY `idx_produk_status` (`status`, `is_archived`),
  CONSTRAINT `fk_produk_kategori` FOREIGN KEY (`category_id`) REFERENCES `kategori` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Tabel stock_logs (Riwayat perubahan stok - menjaga fitur existing BR-06)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `stock_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `product_name` VARCHAR(160) NOT NULL,
  `type` ENUM('initial', 'in', 'out', 'sale', 'cancel_restore') NOT NULL,
  `quantity` INT NOT NULL,
  `previous_stock` INT NOT NULL,
  `current_stock` INT NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `operator_id` INT UNSIGNED NULL,
  `operator_name` VARCHAR(120) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_stock_logs_product_id` (`product_id`),
  KEY `idx_stock_logs_created_at` (`created_at`),
  CONSTRAINT `fk_stock_logs_produk` FOREIGN KEY (`product_id`) REFERENCES `produk` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_stock_logs_operator` FOREIGN KEY (`operator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. Tabel cart (1 keranjang aktif per user)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cart` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_user_id` (`user_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. Tabel cart_items (Item di keranjang tanpa duplikasi produk)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cart_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_items_cart_product` (`cart_id`, `product_id`),
  KEY `idx_cart_items_product_id` (`product_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `cart` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_items_produk` FOREIGN KEY (`product_id`) REFERENCES `produk` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. Tabel orders (Pesanan marketplace & transaksi POS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(40) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `order_source` ENUM('marketplace', 'pos') NOT NULL DEFAULT 'marketplace',
  `recipient_name` VARCHAR(120) NOT NULL,
  `recipient_phone` VARCHAR(30) NOT NULL,
  `shipping_address` TEXT NOT NULL,
  `shipping_note` TEXT NULL,
  `subtotal_amount` DECIMAL(12,2) NOT NULL,
  `shipping_cost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(12,2) NOT NULL,
  `status` ENUM('Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu Pembayaran',
  `courier_name` VARCHAR(80) NULL,
  `tracking_number` VARCHAR(100) NULL,
  `handled_by` VARCHAR(120) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_order_number` (`order_number`),
  KEY `idx_orders_user_id` (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_created_at` (`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. Tabel order_items
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NULL,
  `product_name` VARCHAR(160) NOT NULL,
  `product_image` VARCHAR(500) NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  KEY `idx_order_items_product_id` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_produk` FOREIGN KEY (`product_id`) REFERENCES `produk` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 11. Tabel pembayaran
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pembayaran` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `payment_method` ENUM('Transfer Bank', 'QRIS', 'COD', 'Tunai') NOT NULL DEFAULT 'Transfer Bank',
  `amount` DECIMAL(12,2) NOT NULL,
  `cash_received` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `cash_change` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `paid_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pembayaran_order_id` (`order_id`),
  CONSTRAINT `fk_pembayaran_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- SEED DATA AWAL (Idempotent)
-- Akun Demo:
--   Superadmin : admin / admin@rasanyachips.com | Password: admin123
--   Admin/Kasir: kasir1 / kasir@rasanyachips.com | Password: kasir123
--   User/Pembeli: pembeli@rasanyachips.com | Password: user123
-- =============================================================================

INSERT IGNORE INTO `users` (`id`, `username`, `name`, `email`, `phone`, `password_hash`, `role`, `is_active`) VALUES
(1, 'admin', 'Raihan Admin', 'admin@rasanyachips.com', '081234567890', '$2y$10$S.sbyowS3pUT0.38gsU1g.7iQG0XCJE4RArgxRUnIguq6xnSbWPJK', 'superadmin', 1),
(2, 'kasir1', 'Siti Kasir', 'kasir@rasanyachips.com', '081298765432', '$2y$10$J8..d6M3f8dVLCg8LVRGX.lct04Sljt.MO04adnJdWoi9paLxyI1e', 'admin', 1),
(3, 'pembeli', 'Budi Santoso', 'pembeli@rasanyachips.com', '081355551234', '$2y$10$lLunZJZPkRGRFfSy41MLUeoOrwjgABCn6daTBStaa35HwKEQfA7BC', 'user', 1);

INSERT IGNORE INTO `admins` (`id`, `user_id`, `admin_level`, `department`) VALUES
(1, 1, 'Admin Utama', 'Manajemen Toko'),
(2, 2, 'Kasir', 'Penjualan & Kasir');

INSERT IGNORE INTO `alamat` (`id`, `user_id`, `label`, `recipient_name`, `recipient_phone`, `full_address`, `city`, `postal_code`, `is_default`) VALUES
(1, 3, 'Rumah', 'Budi Santoso', '081355551234', 'Jl. Melati Indah No. 18, RT 03/RW 05, Kel. Sukamaju', 'Bandung', '40123', 1);

INSERT IGNORE INTO `kategori` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Keripik Singkong', 'keripik-singkong', 'Olahan singkong pilihan dengan aneka bumbu gurih & pedas'),
(2, 'Keripik Pisang', 'keripik-pisang', 'Keripik pisang renyah manis dan lumer beraneka rasa'),
(3, 'Keripik Tempe', 'keripik-tempe', 'Keripik tempe gurih khas dengan bumbu rempah tradisional'),
(4, 'Keripik Umbi & Buah', 'keripik-umbi-buah', 'Keripik ubi ungu, talas, dan varian buah segar');

INSERT IGNORE INTO `produk` (`id`, `category_id`, `name`, `slug`, `price`, `stock`, `min_stock`, `status`, `is_archived`, `description`, `image_url`, `weight_gram`, `sold_count`) VALUES
(1, 1, 'Keripik Singkong Balado Merah', 'keripik-singkong-balado-merah', 18000.00, 35, 10, 'active', 0, 'Rasa pedas manis khas balado Minang dengan daun jeruk segar, renyah tanpa pengawet.', 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80', 250, 42),
(2, 1, 'Keripik Singkong Keju Bakar', 'keripik-singkong-keju-bakar', 20000.00, 18, 10, 'active', 0, 'Gurih creamy dengan taburan keju panggang aromatik yang disukai semua usia.', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80', 250, 29),
(3, 2, 'Keripik Pisang Cokelat Lumer', 'keripik-pisang-cokelat-lumer', 22000.00, 24, 10, 'active', 0, 'Pisang kepok iris tipis berlapis saus dark cokelat premium yang lumer dan renyah.', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=80', 250, 64),
(4, 2, 'Keripik Pisang Karamel Wijen', 'keripik-pisang-karamel-wijen', 19000.00, 8, 10, 'active', 0, 'Manis legit gula aren berpadu aroma wijen sangrai tradisional.', 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=600&q=80', 200, 19),
(5, 3, 'Keripik Tempe Daun Jeruk', 'keripik-tempe-daun-jeruk', 16000.00, 40, 10, 'active', 0, 'Tempe kedelai renyah non-kolesterol gurih wangi daun jeruk purut pilihan.', 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80', 200, 51),
(6, 4, 'Keripik Ubi Ungu Crispy', 'keripik-ubi-ungu-crispy', 21000.00, 15, 10, 'active', 0, 'Ubi ungu organik renyah kaya antioksidan tanpa pemanis buatan.', 'https://images.unsplash.com/photo-1596463059283-da257325bee8?auto=format&fit=crop&w=600&q=80', 200, 15),
(7, 1, 'Keripik Singkong Pedas Gila Lv. 5', 'keripik-singkong-pedas-gila-lv-5', 19500.00, 30, 10, 'active', 0, 'Racikan cabai rawit asli dan bawang putih goreng untuk pecinta pedas sejati.', 'https://images.unsplash.com/photo-1613919113640-25732ec5e61f?auto=format&fit=crop&w=600&q=80', 250, 37),
(8, 3, 'Keripik Tempe Original Sagu', 'keripik-tempe-original-sagu', 15000.00, 45, 10, 'active', 0, 'Adonan tepung sagu super tipis dan renyah tahan lama dalam kemasan zip-lock.', 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80', 200, 22);

INSERT IGNORE INTO `stock_logs` (`id`, `product_id`, `product_name`, `type`, `quantity`, `previous_stock`, `current_stock`, `reason`, `operator_id`, `operator_name`, `created_at`) VALUES
(1, 1, 'Keripik Singkong Balado Merah', 'initial', 40, 0, 40, 'Stok awal produksi toko', 1, 'Raihan Admin', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 1, 'Keripik Singkong Balado Merah', 'sale', -5, 40, 35, 'Penjualan RC-20261224-1001', 1, 'Sistem Toko', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 2, 'Keripik Singkong Keju Bakar', 'initial', 25, 0, 25, 'Stok awal produksi toko', 1, 'Raihan Admin', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(4, 2, 'Keripik Singkong Keju Bakar', 'sale', -7, 25, 18, 'Penjualan TRX-20261225-1002', 2, 'Siti Kasir', DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT IGNORE INTO `orders` (`id`, `order_number`, `user_id`, `order_source`, `recipient_name`, `recipient_phone`, `shipping_address`, `shipping_note`, `subtotal_amount`, `shipping_cost`, `total_amount`, `status`, `courier_name`, `tracking_number`, `handled_by`, `created_at`) VALUES
(1, 'RC-20261224-1001', 3, 'marketplace', 'Budi Santoso', '081355551234', 'Jl. Melati Indah No. 18, RT 03/RW 05, Kel. Sukamaju, Bandung 40123', 'Packing bubble wrap ya kak', 90000.00, 12000.00, 102000.00, 'Selesai', 'JNE Reguler', 'JNE-RC-882910', 'Raihan Admin', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 'TRX-20261225-1002', NULL, 'pos', 'Pelanggan Toko Langsung', '-', 'Pembelian Langsung di Toko RasanyaChips', NULL, 140000.00, 0.00, 140000.00, 'Selesai', NULL, NULL, 'Siti Kasir', DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT IGNORE INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_image`, `unit_price`, `quantity`, `subtotal`) VALUES
(1, 1, 1, 'Keripik Singkong Balado Merah', 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80', 18000.00, 5, 90000.00),
(2, 2, 2, 'Keripik Singkong Keju Bakar', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80', 20000.00, 7, 140000.00);

INSERT IGNORE INTO `pembayaran` (`id`, `order_id`, `payment_method`, `amount`, `cash_received`, `cash_change`, `payment_status`, `paid_at`) VALUES
(1, 1, 'Transfer Bank', 102000.00, 102000.00, 0.00, 'paid', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 2, 'QRIS', 140000.00, 140000.00, 0.00, 'paid', DATE_SUB(NOW(), INTERVAL 1 DAY));
