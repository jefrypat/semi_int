<?php
/*
=================================================
File: api/get_site_settings.php
Fungsi: Mengambil semua pengaturan dari tabel site_settings.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

try {
    if (!$conn) {
        throw new Exception("Koneksi DB gagal.");
    }

    $stmt = $conn->prepare("SELECT setting_key, setting_value FROM site_settings");
    $stmt->execute();
    
    // Menggunakan FETCH_KEY_PAIR untuk membuat array asosiatif [key => value]
    $settings_array = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    http_response_code(200);
    echo json_encode($settings_array);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
