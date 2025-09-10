<?php
/*
=================================================
File: api/update_site_settings.php
Fungsi: Menyimpan atau memperbarui pengaturan di tabel site_settings.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data tidak valid."]);
    exit();
}

$conn->beginTransaction();

try {
    if (!$conn) {
        throw new Exception("Koneksi DB gagal.");
    }

    // Menggunakan ON DUPLICATE KEY UPDATE untuk efisiensi
    $sql = "INSERT INTO site_settings (setting_key, setting_value) VALUES (:key, :value)
            ON DUPLICATE KEY UPDATE setting_value = :value";
    $stmt = $conn->prepare($sql);

    foreach ($data as $key => $value) {
        $stmt->execute(['key' => $key, 'value' => $value]);
    }

    $conn->commit();
    
    http_response_code(200);
    echo json_encode(["status" => "success", "message" => "Pengaturan berhasil disimpan."]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Gagal menyimpan pengaturan: " . $e->getMessage()]);
}
?>
