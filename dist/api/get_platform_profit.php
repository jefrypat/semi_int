<?php
/*
=================================================
File: api/get_platform_profit.php
Fungsi: Menghitung dan mengambil total keuntungan platform.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

try {
    if (!$conn) {
        throw new Exception("Koneksi DB gagal.");
    }
    
    // Asumsi keuntungan platform adalah 10% dari total penjualan yang selesai
    $profit_percentage = 0.10;

    // 1. Hitung total penjualan dari semua pesanan yang statusnya 'Selesai'
    $stmt_sales = $conn->prepare("SELECT SUM(total_amount) as totalSales FROM orders WHERE status = 'Selesai'");
    $stmt_sales->execute();
    $sales_data = $stmt_sales->fetch(PDO::FETCH_ASSOC);
    $total_sales = $sales_data['totalSales'] ?? 0;

    // 2. Hitung total keuntungan
    $total_profit = $total_sales * $profit_percentage;
    
    $response = [
        "total_sales" => (float)$total_sales,
        "total_profit" => (float)$total_profit,
        "profit_percentage" => $profit_percentage * 100
    ];

    http_response_code(200);
    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
