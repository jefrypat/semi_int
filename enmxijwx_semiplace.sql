-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Sep 10, 2025 at 03:12 AM
-- Server version: 11.4.8-MariaDB-cll-lve
-- PHP Version: 8.4.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `enmxijwx_semiplace`
--

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `store_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `order_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `total_amount` decimal(10,2) NOT NULL,
  `status` enum('Baru','Diproses','Dikirim','Selesai','Dibatalkan','Komplain') NOT NULL DEFAULT 'Baru',
  `tracking_number` varchar(100) DEFAULT NULL,
  `customerAddress` text DEFAULT NULL,
  `customerDistrict` varchar(255) DEFAULT NULL,
  `customerProvince` varchar(255) DEFAULT NULL,
  `shipping_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `service_fee` decimal(10,2) NOT NULL DEFAULT 0.00,
  `logistic` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `store_id`, `user_id`, `order_date`, `total_amount`, `status`, `tracking_number`, `customerAddress`, `customerDistrict`, `customerProvince`, `shipping_cost`, `service_fee`, `logistic`) VALUES
(25, 12, 12, '2025-09-02 21:09:06', 9999.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(26, 12, 12, '2025-09-02 21:10:13', 100000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(27, 12, 12, '2025-09-03 04:01:08', 20000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(28, 12, 12, '2025-09-03 04:16:45', 111111.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(29, 12, 12, '2025-09-03 04:56:01', 9999.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(30, 14, 14, '2025-09-04 08:23:52', 31986.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(31, 14, 12, '2025-09-04 16:40:47', 20999.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(32, 12, 12, '2025-09-04 16:41:07', 100000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(33, 12, 12, '2025-09-04 16:59:07', 100000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(34, 12, 12, '2025-09-05 01:27:04', 100000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL),
(35, 12, 12, '2025-09-05 03:24:53', 100000.00, 'Selesai', NULL, NULL, NULL, NULL, 0.00, 0.00, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL COMMENT 'Harga produk saat dibeli',
  `product_name` varchar(255) NOT NULL COMMENT 'Nama produk (termasuk varian) saat dibeli'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `price`, `product_name`) VALUES
(20, 25, 2, 1, 9999.00, 'tes'),
(21, 26, 3, 1, 100000.00, 'tes2ff'),
(22, 27, 6, 1, 20000.00, 'fdgdfg'),
(23, 28, 7, 1, 111111.00, 'gfdgfdg - 1527'),
(24, 29, 2, 1, 9999.00, 'tes'),
(25, 30, 8, 2, 9994.00, 'kentang'),
(26, 30, 8, 1, 11998.00, 'kentang - cunun'),
(27, 31, 8, 1, 11000.00, 'kentang - boled'),
(28, 31, 2, 1, 9999.00, 'tes'),
(29, 32, 3, 1, 100000.00, 'tes2ff'),
(30, 33, 3, 1, 100000.00, 'tes2ff'),
(31, 34, 3, 1, 100000.00, 'tes2ff'),
(32, 35, 3, 1, 100000.00, 'tes2ff');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `brand` varchar(100) DEFAULT NULL,
  `expired` date DEFAULT NULL,
  `weight` int(11) DEFAULT 0,
  `volume` varchar(50) DEFAULT NULL,
  `hpp` decimal(10,2) DEFAULT 0.00,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL,
  `min_purchase` int(11) NOT NULL DEFAULT 1,
  `preorder` varchar(10) NOT NULL DEFAULT 'Tidak',
  `insurance` varchar(10) NOT NULL DEFAULT 'Tidak',
  `product_condition` varchar(20) NOT NULL DEFAULT 'Baru',
  `sku` varchar(100) DEFAULT NULL,
  `shipping_options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`shipping_options`)),
  `product_images` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`product_images`)),
  `video_url` varchar(255) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `product_type` enum('Non Digital','Digital','Jasa') NOT NULL DEFAULT 'Non Digital',
  `status` varchar(20) NOT NULL DEFAULT 'published' COMMENT 'Status produk (published, unpublished, etc.)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `user_id`, `name`, `description`, `brand`, `expired`, `weight`, `volume`, `hpp`, `price`, `stock`, `min_purchase`, `preorder`, `insurance`, `product_condition`, `sku`, `shipping_options`, `product_images`, `video_url`, `category`, `product_type`, `status`, `created_at`, `updated_at`) VALUES
(2, 12, 'tes', 'dsgfdgfd', 'fgh', NULL, 100, '', 9000.00, 9999.00, -2, 1, 'Tidak', 'Tidak', 'Baru', '', '[]', '[\"https:\\/\\/newdev.semi.biz.id\\/uploads\\/68b0eddac4d8c7.64096987.jpg\",\"https:\\/\\/newdev.semi.biz.id\\/uploads\\/68b0edd9b72939.24133185.png\",\"https:\\/\\/newdev.semi.biz.id\\/uploads\\/68b0edd9b8a636.76628556.png\"]', NULL, 'Makanan & Minuman', 'Non Digital', 'published', '2025-08-28 23:38:30', '2025-09-04 16:40:47'),
(3, 12, 'tes2ff', 'edddd', 'fgh', NULL, 1000, '', 1000.00, 100000.00, -6, 1, 'Tidak', 'Tidak', 'Baru', '', '[]', '[\"https:\\/\\/newdev.semi.biz.id\\/uploads\\/68b0edc4012538.62495313.jpg\"]', NULL, 'Rumah Tangga', 'Non Digital', 'published', '2025-08-28 23:50:31', '2025-09-05 03:24:53'),
(6, 12, 'fdgdfg', 'dsfdsf', 'fdgdf', '1990-01-01', 1000, '', 10000.00, 20000.00, 11, 1, 'Tidak', 'Tidak', 'Baru', '', '[\"Hemat\",\"Regular\",\"Kilat\",\"Instant\",\"Sameday\"]', '[]', NULL, 'Makanan & Minuman', 'Non Digital', 'published', '2025-09-03 03:50:28', '2025-09-09 14:17:30'),
(7, 12, 'gfdgfdg', 'fdgdfgfd', 'gdfgfdgfdg', '1011-01-01', 1000, '', 10101.00, 111109.00, 10, 1, 'Tidak', 'Tidak', 'Baru', '', '[]', '[]', NULL, 'Hobi & Koleksi', 'Non Digital', 'published', '2025-09-03 04:16:28', '2025-09-09 14:40:37');

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `name`, `stock`, `price`) VALUES
(16, 2, 'tes', 10, 10000.00),
(17, 2, 'tes 2', 0, 0.00),
(18, 3, 'tes', 1, 10000.00),
(19, 3, 'tes', 2, 998.00),
(21, 6, 'fdgdfg', 0, 0.00),
(22, 7, 'fdgdfg', 10, 111111.00),
(23, 7, '1527', 10, 111111.00);

-- --------------------------------------------------------

--
-- Table structure for table `promotions`
--

CREATE TABLE `promotions` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `promo_type` enum('flash_sale','highlight','banner','ads') NOT NULL,
  `start_date` datetime DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `site_settings`
--

CREATE TABLE `site_settings` (
  `setting_key` varchar(50) NOT NULL,
  `setting_value` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `site_settings`
--

INSERT INTO `site_settings` (`setting_key`, `setting_value`) VALUES
('footer_about_us', 'SEMI Marketplace adalah platform untuk memberdayakan UMKM Indonesia....'),
('footer_copyright', '© 2025 SEMI Marketplace. Dibuat dengan ❤️ untuk UMKM Indonesia. From Kab Bandung'),
('header_logo_url', 'https://imgur.com/18Ythw9.png');

-- --------------------------------------------------------

--
-- Table structure for table `stores`
--

CREATE TABLE `stores` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `store_name` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `store_logo` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `banner_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stores`
--

INSERT INTO `stores` (`id`, `user_id`, `store_name`, `location`, `store_logo`, `description`, `banner_url`, `created_at`) VALUES
(38, 12, 'xxxkjhgvhj', ', , ,', 'https://newdev.semi.biz.id/uploads/68bb2caa02d4c9.84764450.jpg', 'fdgfd', NULL, '2025-08-28 22:09:19'),
(40, 13, 'xxx', ', , ,', NULL, NULL, 'https://placehold.co/1200x300/a16207/ffffff?text=xxx', '2025-08-29 06:15:01'),
(42, 14, 'adultertert', ', , ,', NULL, '', NULL, '2025-09-04 08:21:28'),
(43, 15, 'test', ', , ,', NULL, NULL, 'https://placehold.co/1200x300/a16207/ffffff?text=test', '2025-09-07 09:03:11');

-- --------------------------------------------------------

--
-- Table structure for table `store_finances`
--

CREATE TABLE `store_finances` (
  `id` int(11) NOT NULL,
  `store_id` int(11) NOT NULL,
  `balance` decimal(15,2) NOT NULL DEFAULT 0.00,
  `bank_name` varchar(100) DEFAULT NULL,
  `account_number` varchar(50) DEFAULT NULL,
  `account_holder_name` varchar(150) DEFAULT NULL,
  `last_update_request` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `store_finances`
--

INSERT INTO `store_finances` (`id`, `store_id`, `balance`, `bank_name`, `account_number`, `account_holder_name`, `last_update_request`) VALUES
(1, 12, 84509.00, 'BCA', '432432', 'DFRDSFR', '2025-08-30 00:17:07');

-- --------------------------------------------------------

--
-- Table structure for table `store_transactions`
--

CREATE TABLE `store_transactions` (
  `id` int(11) NOT NULL,
  `store_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `withdrawal_id` int(11) DEFAULT NULL,
  `type` enum('Penjualan','Penarikan','Biaya Admin','Bonus','Lainnya') NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `description` varchar(255) NOT NULL,
  `transaction_date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `store_transactions`
--

INSERT INTO `store_transactions` (`id`, `store_id`, `order_id`, `withdrawal_id`, `type`, `amount`, `description`, `transaction_date`) VALUES
(1, 12, 19, NULL, 'Penjualan', 9999.00, 'Penjualan dari pesanan #19', '2025-09-02 18:04:13'),
(2, 12, 21, NULL, 'Penjualan', 9999.00, 'Penjualan dari pesanan #21', '2025-09-02 18:40:18'),
(3, 12, 25, NULL, 'Penjualan', 9999.00, 'Penjualan dari pesanan #25', '2025-09-02 21:09:45'),
(4, 12, 26, NULL, 'Penjualan', 100000.00, 'Penjualan dari pesanan #26', '2025-09-02 21:10:38'),
(5, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana ke BCA (432432)', '2025-09-02 22:17:19'),
(6, 12, NULL, NULL, 'Penarikan', 100000.00, 'Penarikan dana ke BCA (432432)', '2025-09-02 22:18:10'),
(7, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana ke BCA (432432)', '2025-09-02 22:22:42'),
(8, 12, 27, NULL, 'Penjualan', 20000.00, 'Penjualan dari pesanan #27', '2025-09-03 04:01:24'),
(9, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana ke BCA (432432)', '2025-09-03 04:01:36'),
(10, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana ke BCA (432432)', '2025-09-03 04:02:27'),
(11, 12, 29, NULL, 'Penjualan', 9999.00, 'Penjualan dari pesanan #29', '2025-09-03 04:56:26'),
(12, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 06:53:37'),
(13, 12, 28, NULL, 'Penjualan', 111111.00, 'Penjualan dari pesanan #28', '2025-09-03 06:57:35'),
(14, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 06:57:40'),
(15, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 06:57:53'),
(16, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:02:45'),
(17, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:04:04'),
(18, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:04:24'),
(19, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:08:18'),
(20, 12, NULL, NULL, 'Penarikan', 20000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:08:56'),
(21, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-03 07:13:53'),
(22, 14, 30, NULL, 'Penjualan', 31986.00, 'Penjualan dari pesanan #30', '2025-09-04 08:24:36'),
(23, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 09:59:11'),
(24, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:37:33'),
(25, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:40:00'),
(26, 12, 32, NULL, 'Penjualan', 100000.00, 'Penjualan dari pesanan #32', '2025-09-04 16:41:21'),
(27, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:41:30'),
(28, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:42:44'),
(29, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:43:02'),
(30, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:43:12'),
(31, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:50:03'),
(32, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:51:00'),
(33, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:51:12'),
(34, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:52:22'),
(35, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:56:10'),
(36, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:56:26'),
(37, 12, 33, NULL, 'Penjualan', 100000.00, 'Penjualan dari pesanan #33', '2025-09-04 16:59:21'),
(38, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:59:29'),
(39, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:59:34'),
(40, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 16:59:41'),
(41, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:36:33'),
(42, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:38:30'),
(43, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:46:47'),
(44, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:47:00'),
(45, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:47:28'),
(46, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:47:55'),
(47, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-04 17:48:19'),
(48, 12, 34, NULL, 'Penjualan', 100000.00, 'Penjualan dari pesanan #34', '2025-09-05 01:27:21'),
(49, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 01:27:30'),
(50, 12, NULL, NULL, 'Penarikan', 36598.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 01:28:31'),
(51, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 02:35:54'),
(52, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 02:36:01'),
(53, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 02:36:09'),
(54, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 02:36:24'),
(55, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 02:36:40'),
(56, 12, 35, NULL, 'Penjualan', 100000.00, 'Penjualan dari pesanan #35', '2025-09-05 03:25:10'),
(57, 12, NULL, NULL, 'Penarikan', 10000.00, 'Pengajuan penarikan dana ke BCA', '2025-09-05 03:26:41'),
(58, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana (Gross: Rp 10,000)', '2025-09-05 03:54:54'),
(59, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana (Gross: Rp 10,000)', '2025-09-05 03:59:26'),
(60, 12, NULL, NULL, 'Penarikan', 10000.00, 'Penarikan dana (Gross: Rp 10,000)', '2025-09-05 05:01:49'),
(61, 14, 31, NULL, 'Penjualan', 20999.00, 'Penjualan dari pesanan #31', '2025-09-06 05:32:50'),
(62, 12, NULL, NULL, 'Lainnya', 10000.00, 'Pengembalian dana dari penarikan yang ditolak (Req ID: 38)', '2025-09-06 08:27:02'),
(63, 12, NULL, NULL, 'Lainnya', 10000.00, 'Pengembalian dana dari penarikan yang ditolak (Req ID: 31)', '2025-09-06 09:22:26');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `no_whatsapp` varchar(20) NOT NULL,
  `tempat_lahir` varchar(100) DEFAULT NULL,
  `tanggal_lahir` date DEFAULT NULL,
  `jenis_kelamin` enum('Laki-Laki','Perempuan') DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'customer',
  `otp_code` varchar(6) DEFAULT NULL,
  `otp_expiry` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nama`, `no_whatsapp`, `tempat_lahir`, `tanggal_lahir`, `jenis_kelamin`, `email`, `password`, `role`, `otp_code`, `otp_expiry`, `created_at`) VALUES
(12, 'Jefry Patria Awaluddin', '081234802242', 'BANDUNG', '1992-04-04', 'Laki-Laki', 'patriajefry@gmail.com', '$2y$10$iidN/67b/QBHyWkUe0E83uMNKptvUB5F2PfmvSgRswCscP00yR8Mm', 'seller', NULL, NULL, '2025-08-28 17:51:34'),
(13, 'wanda audina', '085171744992', 'BANDUNG', '1992-04-04', 'Perempuan', 'patriajefry1@gmail.com', '$2y$10$sfpSpEWAh/.zecsivg8mZ.yMf.E9Rh950fv/6n/efKL/CdNJmRtG.', 'seller', NULL, NULL, '2025-08-29 06:14:48'),
(14, 'adult', '0874868468388', 'bandung', '1991-09-04', 'Laki-Laki', 'widinuralifa25@gmail.com', '$2y$10$jK1rnL8NzPeolVLzJAbv.eg44h7xbwboWQAUpJkxsVw4ttmTjVP4u', 'seller', NULL, NULL, '2025-09-04 08:20:53'),
(15, 'test', '082123456789', '07', '1995-07-07', 'Perempuan', 'test@gmail.com', '$2y$10$tYqO9wMPZ9/wu8CAvuVzRe8BNQA8AeZYlBj96ySzDqbubJlWYrsxm', 'seller', NULL, NULL, '2025-09-07 09:01:59');

-- --------------------------------------------------------

--
-- Table structure for table `vouchers`
--

CREATE TABLE `vouchers` (
  `id` int(11) NOT NULL,
  `store_id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `type` enum('percentage','fixed') NOT NULL,
  `value` decimal(10,2) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `expiry_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vouchers`
--

INSERT INTO `vouchers` (`id`, `store_id`, `code`, `type`, `value`, `is_active`, `expiry_date`) VALUES
(1, 12, 'FG5555', 'fixed', 10.00, 1, '2025-09-02');

-- --------------------------------------------------------

--
-- Table structure for table `withdrawal_requests`
--

CREATE TABLE `withdrawal_requests` (
  `id` int(11) NOT NULL,
  `store_id` int(11) NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `admin_fee` decimal(10,2) NOT NULL DEFAULT 0.00,
  `net_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('Pending','Selesai','Ditolak') NOT NULL DEFAULT 'Pending',
  `request_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `processed_date` timestamp NULL DEFAULT NULL,
  `admin_notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `withdrawal_requests`
--

INSERT INTO `withdrawal_requests` (`id`, `store_id`, `amount`, `admin_fee`, `net_amount`, `status`, `request_date`, `processed_date`, `admin_notes`) VALUES
(1, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-03 06:53:37', NULL, NULL),
(2, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 06:57:40', NULL, NULL),
(3, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 06:57:53', NULL, NULL),
(4, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:02:45', NULL, NULL),
(5, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:04:04', NULL, NULL),
(6, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:04:24', NULL, NULL),
(7, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:08:18', NULL, NULL),
(8, 12, 20000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:08:56', NULL, NULL),
(9, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-03 07:13:53', NULL, NULL),
(10, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 09:59:11', NULL, NULL),
(11, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:37:33', NULL, NULL),
(12, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:40:00', NULL, NULL),
(13, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:41:30', NULL, NULL),
(14, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:42:44', NULL, NULL),
(15, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:43:02', NULL, NULL),
(16, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:43:12', NULL, NULL),
(17, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:50:03', NULL, NULL),
(18, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:51:00', NULL, NULL),
(19, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:51:12', NULL, NULL),
(20, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:52:22', NULL, NULL),
(21, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:56:10', NULL, NULL),
(22, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:56:26', NULL, NULL),
(23, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:59:29', NULL, NULL),
(24, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:59:34', NULL, NULL),
(25, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 16:59:41', NULL, NULL),
(26, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 17:36:33', NULL, NULL),
(27, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 17:38:30', NULL, NULL),
(28, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 17:46:47', NULL, NULL),
(29, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 17:47:00', NULL, NULL),
(30, 12, 10000.00, 0.00, 0.00, 'Pending', '2025-09-04 17:47:28', NULL, NULL),
(31, 12, 10000.00, 0.00, 0.00, 'Ditolak', '2025-09-04 17:47:55', '2025-09-06 09:22:26', ''),
(32, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-04 17:48:19', '2025-09-06 09:22:35', ''),
(33, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 01:27:30', '2025-09-06 09:22:25', ''),
(34, 12, 36598.00, 0.00, 0.00, 'Selesai', '2025-09-05 01:28:31', '2025-09-06 09:22:20', ''),
(35, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 02:35:54', '2025-09-06 09:22:22', ''),
(36, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 02:36:01', '2025-09-06 09:22:18', ''),
(37, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 02:36:09', '2025-09-06 09:22:17', ''),
(38, 12, 10000.00, 0.00, 0.00, 'Ditolak', '2025-09-05 02:36:24', '2025-09-06 08:27:02', 'gf'),
(39, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 02:36:40', '2025-09-06 08:26:54', ''),
(40, 12, 10000.00, 0.00, 0.00, 'Selesai', '2025-09-05 03:26:41', '2025-09-06 08:26:49', ''),
(41, 12, 10000.00, 2500.00, 7500.00, 'Selesai', '2025-09-05 03:54:54', '2025-09-06 06:34:09', ''),
(42, 12, 10000.00, 2500.00, 7500.00, 'Selesai', '2025-09-05 03:59:26', NULL, NULL),
(43, 12, 10000.00, 2500.00, 7500.00, 'Selesai', '2025-09-05 05:01:49', NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `fk_orders_stores` (`store_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `promotions`
--
ALTER TABLE `promotions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `promo_type` (`promo_type`);

--
-- Indexes for table `site_settings`
--
ALTER TABLE `site_settings`
  ADD PRIMARY KEY (`setting_key`);

--
-- Indexes for table `stores`
--
ALTER TABLE `stores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `store_finances`
--
ALTER TABLE `store_finances`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `store_id` (`store_id`);

--
-- Indexes for table `store_transactions`
--
ALTER TABLE `store_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `store_id` (`store_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `vouchers`
--
ALTER TABLE `vouchers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `store_id` (`store_id`);

--
-- Indexes for table `withdrawal_requests`
--
ALTER TABLE `withdrawal_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `store_id` (`store_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `promotions`
--
ALTER TABLE `promotions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stores`
--
ALTER TABLE `stores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `store_finances`
--
ALTER TABLE `store_finances`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `store_transactions`
--
ALTER TABLE `store_transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `vouchers`
--
ALTER TABLE `vouchers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `withdrawal_requests`
--
ALTER TABLE `withdrawal_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_stores` FOREIGN KEY (`store_id`) REFERENCES `stores` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `promotions`
--
ALTER TABLE `promotions`
  ADD CONSTRAINT `promotions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `stores`
--
ALTER TABLE `stores`
  ADD CONSTRAINT `stores_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `store_finances`
--
ALTER TABLE `store_finances`
  ADD CONSTRAINT `store_finances_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `store_transactions`
--
ALTER TABLE `store_transactions`
  ADD CONSTRAINT `store_transactions_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `vouchers`
--
ALTER TABLE `vouchers`
  ADD CONSTRAINT `vouchers_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`user_id`);

--
-- Constraints for table `withdrawal_requests`
--
ALTER TABLE `withdrawal_requests`
  ADD CONSTRAINT `withdrawal_requests_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
