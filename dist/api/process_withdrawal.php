<?php
/*
=================================================
File: api/process_withdrawal.php
Fungsi: Memproses permintaan penarikan dana (menyetujui atau menolak).
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->requestId) || !isset($data->action)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Permintaan tidak valid."]);
    exit();
}

$requestId = $data->requestId;
$action = $data->action; // "Selesai" atau "Ditolak"
$adminNotes = $data->adminNotes ?? '';

$conn->beginTransaction();

try {
    // 1. Ambil data permintaan yang masih pending
    $stmt_get = $conn->prepare("SELECT * FROM withdrawal_requests WHERE id = :id AND status = 'Pending'");
    $stmt_get->execute(['id' => $requestId]);
    $request = $stmt_get->fetch(PDO::FETCH_ASSOC);

    if (!$request) {
        throw new Exception("Permintaan penarikan tidak ditemukan atau sudah diproses.");
    }

    $storeId = $request['store_id'];
    $amount = $request['amount'];

    // 2. Lakukan aksi berdasarkan input admin
    if ($action == 'Selesai') {
        $stmt_update = $conn->prepare("UPDATE withdrawal_requests SET status = 'Selesai', processed_date = NOW() WHERE id = :id");
        $stmt_update->execute(['id' => $requestId]);
        $message = "Permintaan penarikan dana disetujui.";

    } elseif ($action == 'Ditolak') {
        // Update status permintaan
        $stmt_update = $conn->prepare("UPDATE withdrawal_requests SET status = 'Ditolak', processed_date = NOW(), admin_notes = :notes WHERE id = :id");
        $stmt_update->execute(['id' => $requestId, 'notes' => $adminNotes]);

        // Kembalikan saldo ke penjual
        $stmt_refund = $conn->prepare("UPDATE store_finances SET balance = balance + :amount WHERE store_id = :store_id");
        $stmt_refund->execute(['amount' => $amount, 'store_id' => $storeId]);

        // Catat transaksi pengembalian
        $description = "Pengembalian dana dari penarikan yang ditolak (Req ID: " . $requestId . ")";
        $stmt_trans = $conn->prepare("INSERT INTO store_transactions (store_id, withdrawal_id, type, amount, description) VALUES (:store_id, :withdrawal_id, 'Lainnya', :amount, :description)");
        $stmt_trans->execute([
            'store_id' => $storeId,
            'withdrawal_id' => $requestId,
            'amount' => $amount,
            'description' => $description
        ]);
        
        $message = "Permintaan penarikan dana ditolak dan saldo telah dikembalikan.";
    } else {
        throw new Exception("Aksi tidak valid.");
    }

    $conn->commit();
    http_response_code(200);
    echo json_encode(["status" => "success", "message" => $message]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
