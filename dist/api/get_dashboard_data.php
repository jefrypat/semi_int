<?php
/*
=================================================
File: api/get_dashboard_data.php
Versi: 4.5 (Menambahkan Riwayat Penarikan Dana)
=================================================
*/

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 0);
error_reporting(E_ALL);

try {
    @include_once './db.php';

    if (!isset($conn) || $conn === null) {
        throw new Exception("Koneksi ke database gagal. Periksa kredensial di file db.php.");
    }

    $userId = $_GET['userId'] ?? null;

    if (!$userId) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "User ID tidak ditemukan."]);
        exit();
    }
    
    // Atur atribut PDO untuk melaporkan error
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    $response = [];

    // Bagian 1 & 4 (summary, products, etc.) tidak diubah
    $stmt_products = $conn->prepare("SELECT * FROM products WHERE user_id = :id ORDER BY created_at DESC");
    $stmt_products->execute(['id' => $userId]);
    $products = $stmt_products->fetchAll(PDO::FETCH_ASSOC);
    $productIds = array_column($products, 'id');
    $variants = [];
    if (!empty($productIds)) {
        $in_placeholders = implode(',', array_fill(0, count($productIds), '?'));
        $stmt_variants = $conn->prepare("SELECT * FROM product_variants WHERE product_id IN ($in_placeholders)");
        $stmt_variants->execute($productIds);
        $all_variants = $stmt_variants->fetchAll(PDO::FETCH_ASSOC);
        foreach ($all_variants as $variant) {
            $variants[$variant['product_id']][] = $variant;
        }
    }
    foreach ($products as &$product) {
        $product['variants'] = $variants[$product['id']] ?? [];
        $product['product_images'] = json_decode($product['product_images']);
        $product['shipping_options'] = json_decode($product['shipping_options']);
    }
    $response['products'] = $products;

    $stmt_sales = $conn->prepare("SELECT SUM(total_amount) as totalSales FROM orders WHERE store_id = :id AND status = 'Selesai'");
    $stmt_sales->execute(['id' => $userId]);
    $sales = $stmt_sales->fetch(PDO::FETCH_ASSOC);
    $stmt_products_count = $conn->prepare("SELECT COUNT(id) as activeProducts FROM products WHERE user_id = :id");
    $stmt_products_count->execute(['id' => $userId]);
    $products_count = $stmt_products_count->fetch(PDO::FETCH_ASSOC);
    $stmt_orders_count = $conn->prepare("SELECT COUNT(id) as newOrders FROM orders WHERE store_id = :id AND status = 'Baru'");
    $stmt_orders_count->execute(['id' => $userId]);
    $orders_count = $stmt_orders_count->fetch(PDO::FETCH_ASSOC);
    $response['summary'] = [
        "totalSales" => $sales['totalSales'] ?? 0,
        "activeProducts" => $products_count['activeProducts'] ?? 0,
        "newOrders" => $orders_count['newOrders'] ?? 0
    ];

    // --- BAGIAN YANG DIPERBARUI ---
    // 5. Ambil pesanan dengan data lengkap dari kolom baru
    $stmt_orders = $conn->prepare("
        SELECT 
            o.*, 
            u.nama as customerName 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        WHERE o.store_id = :id 
        ORDER BY o.order_date DESC
    ");
    $stmt_orders->execute(['id' => $userId]);
    $orders_list = $stmt_orders->fetchAll(PDO::FETCH_ASSOC);

    $orders_with_details = [];
    foreach ($orders_list as $order) {
        $orderId = $order['id'];
        
        $stmt_details = $conn->prepare("
            SELECT oi.quantity, oi.price, oi.product_name as name, p.product_images 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = :order_id
        ");
        $stmt_details->execute(['order_id' => $orderId]);
        $product_details = $stmt_details->fetchAll(PDO::FETCH_ASSOC);

        foreach($product_details as &$detail) {
            $detail['product_images'] = json_decode($detail['product_images']);
        }
        
        $order['products'] = $product_details;
        
        // Data sekarang diambil dari kolom asli, tidak ada lagi data dummy
        $orders_with_details[] = $order;
    }

    $response['orders'] = $orders_with_details;
    // --- AKHIR DARI BAGIAN YANG DIPERBARUI ---


    // 6. Ambil data lain-lain (tidak diubah)
    $stmt_vouchers = $conn->prepare("SELECT * FROM vouchers WHERE store_id = :id");
    $stmt_vouchers->execute(['id' => $userId]);
    $response['vouchers'] = $stmt_vouchers->fetchAll(PDO::FETCH_ASSOC);

    $stmt_finances = $conn->prepare("SELECT * FROM store_finances WHERE store_id = :id");
    $stmt_finances->execute(['id' => $userId]);
    $response['finances'] = $stmt_finances->fetch(PDO::FETCH_ASSOC) ?: new stdClass();

    $stmt_transactions = $conn->prepare("SELECT * FROM store_transactions WHERE store_id = :id ORDER BY transaction_date DESC");
    $stmt_transactions->execute(['id' => $userId]);
    $response['transactions'] = $stmt_transactions->fetchAll(PDO::FETCH_ASSOC);
    
    $stmt_store = $conn->prepare("SELECT * FROM stores WHERE user_id = :id");
    $stmt_store->execute(['id' => $userId]);
    $response['store'] = $stmt_store->fetch(PDO::FETCH_ASSOC) ?: new stdClass();

    // --- KODE BARU DITAMBAHKAN DI SINI ---
    // Ambil riwayat penarikan dana
    $stmt_withdrawals = $conn->prepare("SELECT id, amount, status, request_date, processed_date FROM withdrawal_requests WHERE store_id = :id ORDER BY request_date DESC");
    $stmt_withdrawals->execute(['id' => $userId]);
    $response['withdrawal_history'] = $stmt_withdrawals->fetchAll(PDO::FETCH_ASSOC);
    // --- AKHIR DARI KODE BARU ---

    http_response_code(200);
    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
