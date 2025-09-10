<?php
/*
=================================================
File: api/get_promotions.php
Fungsi: Mengambil produk yang sedang dalam promosi berdasarkan tipenya.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

$promo_type = $_GET['type'] ?? null;

if (!$promo_type) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Tipe promo dibutuhkan."]);
    exit();
}

try {
    $stmt = $conn->prepare("
        SELECT p.id, p.name, p.price, p.product_images, promo.id as promotion_id
        FROM promotions promo
        JOIN products p ON promo.product_id = p.id
        WHERE promo.promo_type = :promo_type
        ORDER BY promo.created_at DESC
    ");
    $stmt->execute(['promo_type' => $promo_type]);
    
    $promoted_products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Decode JSON string untuk gambar produk
    foreach($promoted_products as &$product) {
        $product_images_decoded = json_decode($product['product_images'], true);
        $product['product_images'] = is_array($product_images_decoded) ? $product_images_decoded : [];
    }

    http_response_code(200);
    echo json_encode($promoted_products);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Gagal mengambil data promosi: " . $e->getMessage()]);
}
?>
