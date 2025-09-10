<?php
include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

// Validasi dasar untuk memastikan semua data terisi
if (
    !isset($data->nama) || empty(trim($data->nama)) ||
    !isset($data->wa) || empty(trim($data->wa)) ||
    !isset($data->tempat_lahir) || empty(trim($data->tempat_lahir)) ||
    !isset($data->tanggal_lahir) || empty($data->tanggal_lahir) ||
    !isset($data->jenis_kelamin) || empty($data->jenis_kelamin) ||
    !isset($data->email) || !filter_var($data->email, FILTER_VALIDATE_EMAIL) ||
    !isset($data->password) || empty($data->password)
) {
    http_response_code(400); // Bad Request
    echo json_encode(["status" => "error", "message" => "Semua data wajib diisi."]);
    exit();
}

// Cek apakah email sudah terdaftar sebelumnya
$query_check = "SELECT id FROM users WHERE email = :email";
$stmt_check = $conn->prepare($query_check);
$stmt_check->bindParam(':email', $data->email);
$stmt_check->execute();

if ($stmt_check->rowCount() > 0) {
    http_response_code(409); // Conflict
    echo json_encode(["status" => "error", "message" => "Email ini sudah terdaftar."]);
    exit();
}

// HASH PASSWORD
$hashed_password = password_hash($data->password, PASSWORD_BCRYPT);

// Query untuk memasukkan pengguna baru
$query_insert = "INSERT INTO users (nama, no_whatsapp, tempat_lahir, tanggal_lahir, jenis_kelamin, email, password) VALUES (:nama, :wa, :tempat_lahir, :tanggal_lahir, :jenis_kelamin, :email, :password)";
$stmt_insert = $conn->prepare($query_insert);

$stmt_insert->bindParam(':nama', $data->nama);
$stmt_insert->bindParam(':wa', $data->wa);
$stmt_insert->bindParam(':tempat_lahir', $data->tempat_lahir);
$stmt_insert->bindParam(':tanggal_lahir', $data->tanggal_lahir);
$stmt_insert->bindParam(':jenis_kelamin', $data->jenis_kelamin);
$stmt_insert->bindParam(':email', $data->email);
$stmt_insert->bindParam(':password', $hashed_password);

if ($stmt_insert->execute()) {
    // --- PERBAIKAN DI SINI ---
    // Ambil data pengguna yang baru saja dibuat
    $newUserId = $conn->lastInsertId();
    $stmt_user = $conn->prepare("SELECT id, nama, email, no_whatsapp, tempat_lahir, tanggal_lahir, jenis_kelamin, role FROM users WHERE id = :id");
    $stmt_user->execute(['id' => $newUserId]);
    $newUser = $stmt_user->fetch(PDO::FETCH_ASSOC);
    
    // Tambahkan displayName untuk konsistensi dengan objek user di frontend
    $newUser['displayName'] = $newUser['nama'];

    http_response_code(201);
    echo json_encode([
        "status" => "success", 
        "message" => "Pendaftaran berhasil!",
        "user" => $newUser // Kirim data pengguna baru kembali ke React
    ]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Gagal mendaftarkan akun."]);
}
?>
