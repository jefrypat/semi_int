<?php
include_once './db.php';
// Ganti ke GET request karena hanya mengambil data
$userId = $_GET['userId'] ?? null;

if (!$userId) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "User ID tidak ditemukan."]);
    exit();
}

try {
    // Ambil pesanan dan juga nama pembeli
    $query = "SELECT o.*, u.nama as customerName FROM orders o JOIN users u ON o.user_id = u.id WHERE o.store_id = :id ORDER BY o.order_date DESC";
    $stmt = $conn->prepare($query);
    $stmt->execute(['id' => $userId]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($orders);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>