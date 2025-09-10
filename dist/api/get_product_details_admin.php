<?php
/*
=================================================
File: api/get_product_details_admin.php
Fungsi: Mengambil detail lengkap satu produk untuk diedit oleh admin.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

$productId = $_GET['id'] ?? null;

if (!$productId) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Product ID tidak diberikan."]);
    exit();
}

try {
    // 1. Ambil data produk utama
    $stmt_product = $conn->prepare("SELECT * FROM products WHERE id = :id");
    $stmt_product->execute(['id' => $productId]);
    $product = $stmt_product->fetch(PDO::FETCH_ASSOC);

    if (!$product) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Produk tidak ditemukan."]);
        exit();
    }

    // 2. Ambil varian produk
    $stmt_variants = $conn->prepare("SELECT * FROM product_variants WHERE product_id = :id");
    $stmt_variants->execute(['id' => $productId]);
    $variants = $stmt_variants->fetchAll(PDO::FETCH_ASSOC);

    // 3. Gabungkan dan format data
    $product['variants'] = $variants ?: [];
    $product['product_images'] = json_decode($product['product_images'], true) ?: [];
    $product['shipping_options'] = json_decode($product['shipping_options'], true) ?: [];
    // Ganti nama kunci agar konsisten dengan form di frontend
    $product['condition'] = $product['product_condition'];

    http_response_code(200);
    echo json_encode($product);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Gagal mengambil detail produk: " . $e->getMessage()
    ]);
}
?>
