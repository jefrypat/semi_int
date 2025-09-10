<?php
/*
=================================================
File: api/manage_rekening.php
Fungsi: Menyimpan atau memperbarui rekening bank.
=================================================
*/
include_once './db.php';
$data = json_decode(file_get_contents("php://input"));
$userId = $data->userId;

try {
    $stmt_check = $conn->prepare("SELECT id, last_update_request FROM store_finances WHERE store_id = :id");
    $stmt_check->execute(['id' => $userId]);
    $finance = $stmt_check->fetch(PDO::FETCH_ASSOC);

    if ($finance) {
        if ($finance['last_update_request']) {
            $lastUpdate = new DateTime($finance['last_update_request']);
            $now = new DateTime();
            $interval = $lastUpdate->diff($now);
            if ($interval->days < 7) {
                http_response_code(403);
                echo json_encode(["status" => "error", "message" => "Anda hanya bisa mengubah rekening setiap 7 hari sekali."]);
                exit();
            }
        }
        $stmt = $conn->prepare("UPDATE store_finances SET bank_name = :bank, account_number = :acc_num, account_holder_name = :acc_name, last_update_request = NOW() WHERE store_id = :id");
    } else {
        $stmt = $conn->prepare("INSERT INTO store_finances (store_id, bank_name, account_number, account_holder_name, last_update_request) VALUES (:id, :bank, :acc_num, :acc_name, NOW())");
    }

    $stmt->execute([
        'id' => $userId,
        'bank' => $data->bank_name,
        'acc_num' => $data->account_number,
        'acc_name' => $data->account_holder_name
    ]);
    echo json_encode(["status" => "success", "message" => "Informasi rekening berhasil disimpan."]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
