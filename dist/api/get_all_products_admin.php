<?php
/*
=================================================
File: api/get_all_products_admin.php
Versi: 2.0 (Filter berdasarkan Tipe Produk)
Fungsi: Mengambil semua data produk, dengan filter berdasarkan product_type.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';

try {
    if (!$conn) throw new Exception("Koneksi DB gagal.");
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    // --- PERUBAHAN UTAMA: Filter berdasarkan tipe produk ---
    $type_filter = $_GET['type'] ?? null;

    $query = "SELECT 
                p.id, p.name, p.price, p.status, p.category, p.product_images, p.product_type,
                s.store_name
              FROM products p
              JOIN stores s ON p.user_id = s.user_id";

    // Jika ada filter tipe, tambahkan klausa WHERE
    if ($type_filter && in_array($type_filter, ['Non Digital', 'Digital', 'Jasa'])) {
        $query .= " WHERE p.product_type = :product_type";
    }
    
    $query .= " ORDER BY p.created_at DESC";

    $stmt = $conn->prepare($query);

    if ($type_filter && in_array($type_filter, ['Non Digital', 'Digital', 'Jasa'])) {
        $stmt->bindParam(':product_type', $type_filter, PDO::PARAM_STR);
    }

    $stmt->execute();
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Decode product_images untuk setiap produk
    foreach($products as &$product) {
        $product['product_images'] = json_decode($product['product_images']);
    }

    echo json_encode($products);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

