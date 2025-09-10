<?php
/*
=================================================
File: api/manage_voucher.php
Fungsi: Menambah, menghapus, dan mengaktifkan/menonaktifkan voucher.
=================================================
*/
include_once './db.php';
$data = json_decode(file_get_contents("php://input"));
$action = $data->action ?? '';
$userId = $data->userId;

try {
    if ($action == 'add') {
        $stmt = $conn->prepare("INSERT INTO vouchers (store_id, code, type, value, expiry_date) VALUES (:store_id, :code, :type, :value, :expiry)");
        $stmt->execute([
            'store_id' => $userId,
            'code' => $data->code,
            'type' => $data->type,
            'value' => $data->value,
            'expiry' => $data->expiry_date
        ]);
        echo json_encode(["status" => "success", "message" => "Voucher berhasil dibuat."]);
    } elseif ($action == 'delete') {
        $stmt = $conn->prepare("DELETE FROM vouchers WHERE id = :id AND store_id = :store_id");
        $stmt->execute(['id' => $data->voucherId, 'store_id' => $userId]);
        echo json_encode(["status" => "success", "message" => "Voucher berhasil dihapus."]);
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Aksi tidak valid."]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

<?php