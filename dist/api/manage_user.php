<?php
/*
=================================================
File: api/manage_user.php
Fungsi: Menangani aksi Super Admin terhadap pengguna (ubah peran, hapus).
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->action) || !isset($data->userId)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Permintaan tidak valid."]);
    exit();
}

$action = $data->action;
$userId = $data->userId;

$conn->beginTransaction();

try {
    if ($action == 'change_role') {
        $newRole = $data->newRole ?? null;
        if (!$newRole || !in_array($newRole, ['customer', 'seller', 'reseller', 'affiliate'])) {
            throw new Exception("Peran baru tidak valid.");
        }
        
        $stmt = $conn->prepare("UPDATE users SET role = :role WHERE id = :id");
        $stmt->execute(['role' => $newRole, 'id' => $userId]);
        
        $message = "Peran pengguna berhasil diubah menjadi " . $newRole;

    } elseif ($action == 'delete_user') {
        // Karena ada ON DELETE CASCADE di database, data terkait (toko, produk, dll) akan ikut terhapus.
        $stmt = $conn->prepare("DELETE FROM users WHERE id = :id");
        $stmt->execute(['id' => $userId]);
        
        if ($stmt->rowCount() == 0) {
            throw new Exception("Pengguna tidak ditemukan atau sudah dihapus.");
        }

        $message = "Pengguna dan semua data terkait berhasil dihapus secara permanen.";
    } else {
        throw new Exception("Aksi tidak valid.");
    }

    $conn->commit();
    echo json_encode(["status" => "success", "message" => $message]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
