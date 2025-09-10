<?php
/*
=================================================
File: api/get_sellers.php
=================================================
*/

// Pastikan output selalu JSON, bahkan saat error
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

try {
    // Query untuk mengambil semua pengguna yang rolenya adalah 'seller'
    // dan menggabungkannya dengan data dari tabel 'stores'
    $query = "SELECT u.id, s.store_name as name, s.location 
              FROM users u 
              JOIN stores s ON u.id = s.user_id 
              WHERE u.role = 'seller'";
    
    $stmt = $conn->prepare($query);
    $stmt->execute();
    
    $sellers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    http_response_code(200);
    echo json_encode($sellers);

} catch (Exception $e) {
    http_response_code(500);
    // Kirim pesan error dalam format JSON agar mudah dibaca di frontend
    echo json_encode([
        "status" => "error", 
        "message" => "Gagal mengambil data penjual: " . $e->getMessage()
    ]);
}
?>