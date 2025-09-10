<?php
/*
=================================================
File: api/create_voucher.php
Fungsi: Menerima data dari modal dan menyimpan voucher baru ke database.
=================================================
*/

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

include_once './db.php';
$data = json_decode(file_get_contents("php://input"));

// Validasi input dasar
if (
    !isset($data->userId) ||
    !isset($data->code) ||
    !isset($data->type) ||
    !isset($data->value)
) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data tidak lengkap."]);
    exit();
}

$store_id = (int)$data->userId;
$code = trim(strtoupper($data->code));
$type = $data->type;
$value = (float)$data->value;
$expiry_date = !empty($data->expiry_date) ? $data->expiry_date : null;

// Validasi lebih lanjut
if (empty($code) || strlen($code) < 5) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Kode voucher minimal 5 karakter."]);
    exit();
}
if ($value <= 0) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Nilai voucher harus lebih dari 0."]);
    exit();
}
if ($type === 'percentage' && $value > 100) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Nilai persentase tidak boleh lebih dari 100."]);
    exit();
}


try {
    if (!$conn) {
        throw new Exception("Koneksi database gagal.");
    }
    
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Cek apakah kode voucher sudah ada untuk toko ini
    $checkStmt = $conn->prepare("SELECT id FROM vouchers WHERE code = :code AND store_id = :store_id");
    $checkStmt->execute(['code' => $code, 'store_id' => $store_id]);
    if ($checkStmt->fetch()) {
        http_response_code(409); // Conflict
        echo json_encode(["status" => "error", "message" => "Kode voucher '$code' sudah digunakan."]);
        exit();
    }

    $conn->beginTransaction();

    $query = "INSERT INTO vouchers (store_id, code, type, value, expiry_date, is_active) 
              VALUES (:store_id, :code, :type, :value, :expiry_date, 1)";
              
    $stmt = $conn->prepare($query);
    
    $stmt->execute([
        'store_id' => $store_id,
        'code' => $code,
        'type' => $type,
        'value' => $value,
        'expiry_date' => $expiry_date
    ]);

    $conn->commit();
    echo json_encode(["status" => "success", "message" => "Voucher berhasil dibuat."]);

} catch (PDOException $e) {
    if($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database Error: " . $e->getMessage()]);

} catch (Exception $e) {
    if($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
