<?php
/*
=================================================
File: api/register_courier.php
Fungsi: Menyimpan data pendaftaran mitra kurir.
=================================================
*/
include_once './db.php';
$data = json_decode(file_get_contents("php://input"));
$userId = $data->userId;

try {
    $stmt = $conn->prepare("INSERT INTO courier_partners (user_id, nama_lengkap, nik, alamat, wilayah_operasi, jenis_kendaraan, no_polisi) VALUES (:user_id, :nama, :nik, :alamat, :wilayah, :kendaraan, :nopol)");
    $stmt->execute([
        'user_id' => $userId,
        'nama' => $data->nama_lengkap,
        'nik' => $data->nik,
        'alamat' => $data->alamat,
        'wilayah' => $data->wilayah_operasi,
        'kendaraan' => $data->jenis_kendaraan,
        'nopol' => $data->no_polisi
    ]);
    echo json_encode(["status" => "success", "message" => "Pengajuan menjadi mitra kurir berhasil dikirim."]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
