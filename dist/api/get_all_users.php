<?php
/*
=================================================
File: api/get_all_users.php
Fungsi: Mengambil semua data pengguna, dengan filter berdasarkan peran (role).
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';

try {
    if (!$conn) throw new Exception("Koneksi DB gagal.");
    
    $role_filter = $_GET['role'] ?? null;

    if (!$role_filter || !in_array($role_filter, ['customer', 'seller', 'reseller', 'affiliate'])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Filter peran tidak valid."]);
        exit();
    }

    // Menggunakan LEFT JOIN agar pengguna yang belum punya toko (jika ada) tetap muncul
    $query = "SELECT 
                u.id, u.nama, u.email, u.no_whatsapp, u.role, u.created_at,
                s.store_name
              FROM users u
              LEFT JOIN stores s ON u.id = s.user_id
              WHERE u.role = :role
              ORDER BY u.created_at DESC";

    $stmt = $conn->prepare($query);
    $stmt->bindParam(':role', $role_filter, PDO::PARAM_STR);
    $stmt->execute();
    
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($users);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
