<?php
// --- Baris untuk menampilkan error PHP secara detail (untuk debugging) ---
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
// --------------------------------------------------------------------

include_once './db.php';

// Pastikan koneksi database berhasil
if ($conn === null) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Koneksi ke database gagal. Periksa file db.php"]);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// Validasi data yang masuk
if (!isset($data->userId) || !isset($data->storeName) || !isset($data->location)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data pendaftaran toko tidak lengkap."]);
    exit();
}

$userId = $data->userId;
$storeName = trim($data->storeName);
$location = trim($data->location);
$bannerUrl = $data->bannerUrl ?? null;

// Mulai transaksi database
$conn->beginTransaction();

try {
    // Query 1: Masukkan data toko baru ke tabel 'stores'
    $query_store = "INSERT INTO stores (user_id, store_name, location, banner_url) VALUES (:user_id, :store_name, :location, :banner_url)";
    $stmt_store = $conn->prepare($query_store);
    $stmt_store->bindParam(':user_id', $userId);
    $stmt_store->bindParam(':store_name', $storeName);
    $stmt_store->bindParam(':location', $location);
    $stmt_store->bindParam(':banner_url', $bannerUrl);
    $stmt_store->execute();

    // Query 2: Perbarui peran pengguna di tabel 'users' menjadi 'seller'
    $query_user = "UPDATE users SET role = 'seller' WHERE id = :user_id";
    $stmt_user = $conn->prepare($query_user);
    $stmt_user->bindParam(':user_id', $userId);
    $stmt_user->execute();

    // Jika kedua query berhasil, commit transaksi
    $conn->commit();

    http_response_code(201);
    echo json_encode(["status" => "success", "message" => "Toko berhasil didaftarkan!"]);

} catch (Exception $e) {
    // Jika ada kesalahan, batalkan semua perubahan
    $conn->rollBack();
    http_response_code(500);
    // Tampilkan pesan error SQL yang spesifik
    echo json_encode(["status" => "error", "message" => "Gagal mendaftarkan toko: " . $e->getMessage()]);
}
?>
