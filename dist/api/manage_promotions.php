<?php
/*
=================================================
File: api/manage_promotions.php
Fungsi: Menambah dan menghapus produk dari promosi.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->action) || !isset($data->promo_type)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Permintaan tidak valid."]);
    exit();
}

$action = $data->action;
$promo_type = $data->promo_type;

try {
    if ($action === 'add' && isset($data->product_id)) {
        // Cek apakah produk sudah ada di promo yang sama
        $check_stmt = $conn->prepare("SELECT id FROM promotions WHERE product_id = :product_id AND promo_type = :promo_type");
        $check_stmt->execute(['product_id' => $data->product_id, 'promo_type' => $promo_type]);
        if($check_stmt->fetch()){
            throw new Exception("Produk ini sudah ada dalam kategori promosi tersebut.");
        }

        $sql = "INSERT INTO promotions (product_id, promo_type) VALUES (:product_id, :promo_type)";
        $stmt = $conn->prepare($sql);
        $stmt->execute([
            'product_id' => $data->product_id,
            'promo_type' => $promo_type
        ]);
        echo json_encode(["status" => "success", "message" => "Produk berhasil ditambahkan ke promosi."]);

    } elseif ($action === 'remove' && isset($data->promotion_id)) {
        $sql = "DELETE FROM promotions WHERE id = :promotion_id";
        $stmt = $conn->prepare($sql);
        $stmt->execute(['promotion_id' => $data->promotion_id]);
        echo json_encode(["status" => "success", "message" => "Produk berhasil dihapus dari promosi."]);
    } else {
        throw new Exception("Aksi atau data tidak valid.");
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
