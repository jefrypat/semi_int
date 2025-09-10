<?php
/*
=================================================
File: api/get_products.php
Versi: 2.1 (Filter status 'published')
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

try {
    // 1. Ambil semua produk yang statusnya 'published'
    $stmt_products = $conn->prepare("
        SELECT p.*, s.store_name as sellerName, s.location as sellerLocation 
        FROM products p 
        JOIN stores s ON p.user_id = s.user_id 
        WHERE p.status = 'published'
        ORDER BY p.created_at DESC
    ");
    $stmt_products->execute();
    $products = $stmt_products->fetchAll(PDO::FETCH_ASSOC);

    // 2. Ambil semua varian untuk produk-produk tersebut
    $productIds = array_column($products, 'id');
    $variants = [];
    if (!empty($productIds)) {
        $in_placeholders = implode(',', array_fill(0, count($productIds), '?'));
        $stmt_variants = $conn->prepare("SELECT * FROM product_variants WHERE product_id IN ($in_placeholders)");
        $stmt_variants->execute($productIds);
        $all_variants = $stmt_variants->fetchAll(PDO::FETCH_ASSOC);
        // Kelompokkan varian berdasarkan product_id
        foreach ($all_variants as $variant) {
            $variants[$variant['product_id']][] = $variant;
        }
    }
    
    // 3. Gabungkan produk dengan variannya dan decode kolom JSON
    foreach ($products as &$product) {
        $product['variants'] = $variants[$product['id']] ?? [];
        $product['product_images'] = json_decode($product['product_images'], true) ?: [];
        $product['shipping_options'] = json_decode($product['shipping_options'], true) ?: [];
    }

    http_response_code(200);
    echo json_encode($products);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Gagal mengambil data produk: " . $e->getMessage()
    ]);
}
?>

