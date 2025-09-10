<?php
include_once './db.php'; // Menggunakan koneksi database yang sudah ada

// Mengambil data JSON yang dikirim dari React
$data = json_decode(file_get_contents("php://input"));

// Validasi dasar untuk memastikan data yang dibutuhkan ada
if (
    !isset($data->userId) ||
    !isset($data->name) ||
    !isset($data->description) ||
    !isset($data->price) ||
    !isset($data->stock) ||
    !isset($data->category)
) {
    http_response_code(400); // Bad Request
    echo json_encode(["status" => "error", "message" => "Semua data produk wajib diisi."]);
    exit();
}

// Ambil data dari request
$userId = $data->userId;
$name = $data->name;
$description = $data->description;
$price = $data->price;
$stock = $data->stock;
$category = $data->category;
$imageUrl = isset($data->imageUrl) ? $data->imageUrl : null; // Gambar bersifat opsional

// Siapkan query SQL untuk memasukkan produk baru
$query = "INSERT INTO products (user_id, name, description, price, stock, category, image_url) VALUES (:user_id, :name, :description, :price, :stock, :category, :image_url)";

$stmt = $conn->prepare($query);

// Bind semua parameter untuk keamanan (mencegah SQL Injection)
$stmt->bindParam(':user_id', $userId);
$stmt->bindParam(':name', $name);
$stmt->bindParam(':description', $description);
$stmt->bindParam(':price', $price);
$stmt->bindParam(':stock', $stock);
$stmt->bindParam(':category', $category);
$stmt->bindParam(':image_url', $imageUrl);

// Eksekusi query dan berikan respons
if ($stmt->execute()) {
    http_response_code(201); // Created
    echo json_encode(["status" => "success", "message" => "Produk berhasil ditambahkan."]);
} else {
    http_response_code(500); // Internal Server Error
    echo json_encode(["status" => "error", "message" => "Gagal menambahkan produk ke database."]);
}
?>
