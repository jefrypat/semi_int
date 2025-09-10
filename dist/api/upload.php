<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *"); // Izinkan akses dari domain manapun (sesuaikan di produksi)
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Tentukan direktori tujuan upload
// PENTING: Pastikan folder 'uploads' ada di root proyek Anda dan memiliki izin tulis (CHMOD 755 atau 777)
$uploadDir = '../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Cek apakah ada file yang diupload
if (isset($_FILES['file'])) {
    $file = $_FILES['file'];
    $error = $file['error'];
    $fileName = $file['name'];
    $fileTmpName = $file['tmp_name'];
    $fileSize = $file['size'];
    $fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
    
    // Tentukan ekstensi file yang diizinkan
    $allowedImageExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    $allowedVideoExt = ['mp4', 'mov', 'avi'];

    // Validasi dasar
    if ($error !== UPLOAD_ERR_OK) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Terjadi error saat upload. Kode: ' . $error]);
        exit();
    }

    if (in_array($fileExt, $allowedImageExt)) {
        // Proses file gambar
        if ($fileSize > 2 * 1024 * 1024) { // Maks 2MB
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Ukuran gambar maksimal 2MB.']);
            exit();
        }
    } elseif (in_array($fileExt, $allowedVideoExt)) {
        // Proses file video
        if ($fileSize > 30 * 1024 * 1024) { // Maks 30MB
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Ukuran video maksimal 30MB.']);
            exit();
        }
    } else {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Format file tidak diizinkan.']);
        exit();
    }

    // Buat nama file yang unik untuk menghindari duplikasi
    $newFileName = uniqid('', true) . '.' . $fileExt;
    $destination = $uploadDir . $newFileName;

    // Pindahkan file ke direktori tujuan
    if (move_uploaded_file($fileTmpName, $destination)) {
        // Kembalikan URL publik dari file yang berhasil diupload
        // Sesuaikan 'https://newdev.semi.biz.id' dengan URL domain Anda
        $fileUrl = 'https://newdev.semi.biz.id/uploads/' . $newFileName;
        echo json_encode(['status' => 'success', 'url' => $fileUrl]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Gagal memindahkan file.']);
    }

} else {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Tidak ada file yang dikirim.']);
}
?>
