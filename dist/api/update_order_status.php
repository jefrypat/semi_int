<?php
/*
=================================================
File: api/update_order_status.php
Versi: 2.6 (Definitive Fix - Explicit Type Casting & PDO Attributes)
Fungsi: Mengubah status pesanan, menambah resi, dan logistik.
=================================================
*/

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->orderId) || !isset($data->newStatus) || !isset($data->userId)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data tidak lengkap."]);
    exit();
}

// --- PERBAIKAN KUNCI 1: Lakukan type casting eksplisit ke integer ---
$orderId = (int)$data->orderId;
$newStatus = $data->newStatus;
$trackingNumber = $data->trackingNumber ?? null;
$logistic = $data->logistic ?? null;
$userId = (int)$data->userId;

try {
    if (!$conn) {
        throw new Exception("Koneksi database (variabel \$conn) tidak ditemukan atau null.");
    }
    
    // --- PERBAIKAN KUNCI 2: Atur atribut PDO secara eksplisit di sini ---
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    $conn->beginTransaction();
    
    $query = "UPDATE orders 
              SET 
                status = :status, 
                tracking_number = :tracking,
                logistic = :logistic
              WHERE 
                id = :id AND store_id = :store_id";
                
    $stmt = $conn->prepare($query);
    
    // Mengikat parameter dengan tipe data yang sudah dikonversi
    $stmt->bindValue(':status', $newStatus, PDO::PARAM_STR);
    $stmt->bindValue(':tracking', $trackingNumber, $trackingNumber === null ? PDO::PARAM_NULL : PDO::PARAM_STR);
    $stmt->bindValue(':logistic', $logistic, $logistic === null ? PDO::PARAM_NULL : PDO::PARAM_STR);
    $stmt->bindValue(':id', $orderId, PDO::PARAM_INT);
    $stmt->bindValue(':store_id', $userId, PDO::PARAM_INT);
    
    $stmt->execute();

    if ($stmt->rowCount() == 0) {
        $checkStmt = $conn->prepare("SELECT COUNT(*) FROM orders WHERE id = :id AND store_id = :store_id");
        $checkStmt->bindValue(':id', $orderId, PDO::PARAM_INT);
        $checkStmt->bindValue(':store_id', $userId, PDO::PARAM_INT);
        $checkStmt->execute();
        $orderExists = $checkStmt->fetchColumn();

        if ($orderExists == 0) {
            throw new Exception("Pembaruan gagal: Pesanan ID ($orderId) tidak ditemukan atau bukan milik toko Anda (Store ID: $userId).");
        }
        // Jika pesanan ada tapi tidak ter-update, kemungkinan statusnya sama, jadi kita anggap sukses.
    }

    if ($newStatus === 'Selesai') {
        $stmt_order = $conn->prepare("SELECT store_id, total_amount FROM orders WHERE id = :id");
        $stmt_order->execute(['id' => $orderId]);
        $order = $stmt_order->fetch(PDO::FETCH_ASSOC);

        if ($order) {
            $stmt_balance = $conn->prepare("UPDATE store_finances SET balance = balance + :amount WHERE store_id = :store_id");
            $stmt_balance->execute(['amount' => $order['total_amount'], 'store_id' => $order['store_id']]);

            $stmt_trans = $conn->prepare("INSERT INTO store_transactions (store_id, order_id, type, amount, description) VALUES (:store_id, :order_id, 'Penjualan', :amount, :desc)");
            $stmt_trans->execute([
                'store_id' => $order['store_id'],
                'order_id' => $orderId,
                'amount' => $order['total_amount'],
                'desc' => 'Penjualan dari pesanan #' . $orderId
            ]);
        }
    }
    
    $conn->commit();
    echo json_encode(["status" => "success", "message" => "Status pesanan berhasil diperbarui."]);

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

