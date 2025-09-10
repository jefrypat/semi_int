<?php
// Mengizinkan permintaan dari domain manapun (Cross-Origin Resource Sharing)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, PUT, DELETE");
header("Content-Type: application/json; charset=UTF-8");

// Menangani pre-flight request dari browser
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// --- GANTI DENGAN DETAIL DATABASE ANDA YANG BENAR ---
$host = "localhost";
$db_name = "enmxijwx_semiplace";
$username = "enmxijwx_semiplace";
$password_db = "Jefrypat0404"; // Pastikan password ini benar
// -------------------------------------------------

$conn = null;

try {
    // PERBAIKAN: Cek apakah ekstensi PDO dan PDO_MYSQL sudah aktif di server.
    // Ini adalah penyebab paling umum dari error HTML/DOCTYPE.
    if (!class_exists('PDO')) {
        throw new Exception("Ekstensi PHP 'PDO' tidak diaktifkan di server Anda.");
    }
    if (!in_array('mysql', PDO::getAvailableDrivers())) {
        throw new Exception("Driver 'PDO_MYSQL' untuk PHP tidak diaktifkan di server Anda.");
    }

    // Membuat koneksi baru ke database
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password_db);
    
    // Mengatur mode error agar menampilkan exception jika terjadi kesalahan SQL
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

} catch(PDOException $e) {
    // Jika koneksi gagal karena kredensial salah (username/password/nama_db)
    http_response_code(503); // Service Unavailable
    echo json_encode([
        "status" => "error", 
        "message" => "Koneksi database gagal: " . $e->getMessage()
    ]);
    exit();
} catch(Exception $e) {
    // Menangkap error lain, termasuk error ekstensi yang tidak aktif
    http_response_code(500); // Internal Server Error
    echo json_encode([
        "status" => "error", 
        "message" => "Server Error: " . $e->getMessage()
    ]);
    exit();
}

// Jangan ada karakter atau spasi kosong setelah tag penutup PHP ini
?>
