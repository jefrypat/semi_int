<?php
include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->email) || !isset($data->password)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Email dan password harus diisi."]);
    exit();
}

$email = $data->email;
$password = $data->password;

// Cari pengguna berdasarkan email
$query = "SELECT id, nama, email, password FROM users WHERE email = :email LIMIT 1";
$stmt = $conn->prepare($query);
$stmt->bindParam(':email', $email);
$stmt->execute();

if ($stmt->rowCount() == 1) {
    $user_row = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verifikasi password yang di-hash dengan input dari pengguna
    if (password_verify($password, $user_row['password'])) {
        
        // Buat data pengguna untuk dikirim kembali ke React
        $user_data = [
            "id" => (int)$user_row['id'],
            "name" => $user_row['nama'],
            "displayName" => $user_row['nama'],
            "email" => $user_row['email'],
            "role" => "customer" // Anda bisa menambahkan kolom 'role' di DB jika perlu
        ];

        // Login sukses
        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "Login berhasil.",
            "user" => $user_data
        ]);

    } else {
        // Password salah
        http_response_code(401); // Unauthorized
        echo json_encode(["status" => "error", "message" => "Email atau password yang Anda masukkan salah."]);
    }
} else {
    // Pengguna tidak ditemukan
    http_response_code(401); // Unauthorized
    echo json_encode(["status" => "error", "message" => "Email atau password yang Anda masukkan salah."]);
}
?>
