<?php
/*
=================================================
File: api/update_store_settings.php
Versi: 1.2 (Final - Pengecekan Eksplisit & Tipe Data)
Fungsi: Menerima data dari form pengaturan toko dan memperbarui database.
=================================================
*/

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

ini_set('display_errors', 1);
error_reporting(E_ALL);

try {
    include_once './db.php';

    if (!$conn) {
        throw new Exception("Koneksi ke database gagal. Periksa file db.php.");
    }
    
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    $data = json_decode(file_get_contents("php://input"));

    if (!$data || !isset($data->userId) || !isset($data->storeName)) {
        throw new Exception("Data yang dikirim tidak lengkap atau tidak valid.");
    }

    $userId = (int)$data->userId;
    $storeName = trim($data->storeName);
    $description = $data->description ?? null;
    $logoUrl = $data->logoUrl ?? null;
    $bannerUrl = $data->bannerUrl ?? null;

    if (empty($storeName)) {
        throw new Exception("Nama toko tidak boleh kosong.");
    }
    
    $query = "UPDATE stores 
              SET 
                store_name = :store_name, 
                description = :description,
                store_logo = :logo_url,
                banner_url = :banner_url
              WHERE 
                user_id = :user_id";
                
    $stmt = $conn->prepare($query);
    
    $stmt->bindValue(':store_name', $storeName, PDO::PARAM_STR);
    $stmt->bindValue(':description', $description, PDO::PARAM_STR);
    $stmt->bindValue(':logo_url', $logoUrl, PDO::PARAM_STR);
    $stmt->bindValue(':banner_url', $bannerUrl, PDO::PARAM_STR);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        echo json_encode(["status" => "success", "message" => "Pengaturan toko berhasil diperbarui."]);
    } else {
        $checkStmt = $conn->prepare("SELECT COUNT(*) FROM stores WHERE user_id = :user_id");
        $checkStmt->execute([':user_id' => $userId]);
        $storeExists = $checkStmt->fetchColumn();

        if ($storeExists) {
            echo json_encode(["status" => "success", "message" => "Tidak ada perubahan data yang disimpan."]);
        } else {
            throw new Exception("Gagal menyimpan: Toko untuk pengguna (ID: $userId) tidak ditemukan di database.");
        }
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database Error: " . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}

?>

