<?php
/*
=================================================
File: api/manage_product_admin.php
Versi: 2.0 (Menambahkan fungsi Edit Produk)
Fungsi: Menangani aksi Super Admin terhadap produk (toggle status, delete, edit).
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once './db.php';

ini_set('display_errors', 1);
error_reporting(E_ALL);

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->action)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Permintaan tidak valid."]);
    exit();
}

$action = $data->action;
$productId = $data->productId ?? $data->id ?? null;

if (!$productId && $action !== 'add_product') { // add_product tidak butuh productId
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Product ID tidak ditemukan."]);
    exit();
}


$conn->beginTransaction();

try {
    if ($action == 'toggle_status') {
        $stmt_get = $conn->prepare("SELECT status FROM products WHERE id = :id");
        $stmt_get->execute(['id' => $productId]);
        $current_status = $stmt_get->fetchColumn();

        if ($current_status === false) throw new Exception("Produk tidak ditemukan.");

        $new_status = ($current_status == 'published') ? 'unpublished' : 'published';

        $stmt_update = $conn->prepare("UPDATE products SET status = :status WHERE id = :id");
        $stmt_update->execute(['status' => $new_status, 'id' => $productId]);
        
        $message = "Status produk berhasil diubah menjadi " . $new_status;

    } elseif ($action == 'delete_product') {
        $stmt_delete_variants = $conn->prepare("DELETE FROM product_variants WHERE product_id = :id");
        $stmt_delete_variants->execute(['id' => $productId]);

        $stmt_delete_product = $conn->prepare("DELETE FROM products WHERE id = :id");
        $stmt_delete_product->execute(['id' => $productId]);
        
        if ($stmt_delete_product->rowCount() == 0) {
             throw new Exception("Produk tidak ditemukan atau sudah dihapus.");
        }

        $message = "Produk berhasil dihapus secara permanen.";

    } elseif ($action == 'edit_product') {
        // Logika edit sama seperti di manage_product.php, tapi tanpa validasi user_id
        $productDetails = [
            'id' => $productId,
            'name' => $data->name ?? null,
            'category' => $data->category ?? null,
            'description' => $data->description ?? '',
            'brand' => $data->brand ?? null,
            'expired' => empty($data->expired) ? null : $data->expired,
            'weight' => $data->weight ?? 0,
            'volume' => $data->volume ?? null,
            'hpp' => $data->hpp ?? 0,
            'price' => $data->price ?? 0,
            'stock' => $data->stock ?? 0,
            'min_purchase' => $data->minPurchase ?? 1,
            'preorder' => $data->preorder ?? 'Tidak',
            'insurance' => $data->insurance ?? 'Tidak',
            'product_condition' => $data->condition ?? 'Baru',
            'sku' => $data->sku ?? null,
            'shipping_options' => json_encode($data->shipping ?? []),
            'product_images' => json_encode($data->product_images ?? []),
            'video_url' => $data->video_url ?? null,
        ];

        $sql = "UPDATE products SET 
                    name = :name, category = :category, description = :description, brand = :brand, expired = :expired, 
                    weight = :weight, volume = :volume, hpp = :hpp, price = :price, stock = :stock, 
                    min_purchase = :min_purchase, preorder = :preorder, insurance = :insurance, 
                    product_condition = :product_condition, sku = :sku, shipping_options = :shipping_options,
                    product_images = :product_images, video_url = :video_url
                WHERE id = :id";
        $stmt = $conn->prepare($sql);
        $stmt->execute($productDetails);

        // Hapus varian lama dan masukkan yang baru
        $stmt_delete_variants = $conn->prepare("DELETE FROM product_variants WHERE product_id = :product_id");
        $stmt_delete_variants->execute(['product_id' => $productId]);
        
        if (isset($data->variants) && is_array($data->variants)) {
            $sql_variant = "INSERT INTO product_variants (product_id, name, stock, price) VALUES (:product_id, :name, :stock, :price)";
            $stmt_variant = $conn->prepare($sql_variant);

            foreach ($data->variants as $variant) {
                if (!empty($variant->name)) {
                    $stmt_variant->execute([
                        'product_id' => $productId,
                        'name' => $variant->name,
                        'stock' => $variant->stock ?? 0,
                        'price' => $variant->price ?? 0
                    ]);
                }
            }
        }
        
        $message = "Produk berhasil diperbarui.";

    } else {
        throw new Exception("Aksi tidak valid.");
    }

    $conn->commit();
    echo json_encode(["status" => "success", "message" => $message]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>

