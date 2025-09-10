<?php
/*
=================================================
File: api/manage_product.php
Fungsi: Menangani Tambah, Edit, dan Hapus produk (Versi 2.1 - Menyimpan Gambar & Video).
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

ini_set('display_errors', 0);
error_reporting(E_ALL);

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->action) || !isset($data->userId)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Permintaan tidak valid atau data tidak lengkap."]);
    exit();
}

$action = $data->action;
$userId = $data->userId;

$conn->beginTransaction();

try {
    if ($action == 'add' || $action == 'edit') {
        $productDetails = [
            'user_id' => $userId,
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
            // PERBAIKAN: Menambahkan data gambar dan video
            'product_images' => json_encode($data->product_images ?? []),
            'video_url' => $data->video_url ?? null,
        ];

        if ($action == 'add') {
            // PERBAIKAN: Menambahkan kolom product_images dan video_url ke query INSERT
            $sql = "INSERT INTO products (user_id, name, category, description, brand, expired, weight, volume, hpp, price, stock, min_purchase, preorder, insurance, product_condition, sku, shipping_options, product_images, video_url) 
                    VALUES (:user_id, :name, :category, :description, :brand, :expired, :weight, :volume, :hpp, :price, :stock, :min_purchase, :preorder, :insurance, :product_condition, :sku, :shipping_options, :product_images, :video_url)";
            $stmt = $conn->prepare($sql);
            $stmt->execute($productDetails);
            $productId = $conn->lastInsertId();
            $message = "Produk berhasil ditambahkan.";

        } else { // action == 'edit'
            if (!isset($data->id)) {
                throw new Exception("ID Produk tidak ditemukan untuk proses edit.");
            }
            $productId = $data->id;
            $productDetails['id'] = $productId;

            // PERBAIKAN: Menambahkan kolom product_images dan video_url ke query UPDATE
            $sql = "UPDATE products SET 
                        name = :name, category = :category, description = :description, brand = :brand, expired = :expired, 
                        weight = :weight, volume = :volume, hpp = :hpp, price = :price, stock = :stock, 
                        min_purchase = :min_purchase, preorder = :preorder, insurance = :insurance, 
                        product_condition = :product_condition, sku = :sku, shipping_options = :shipping_options,
                        product_images = :product_images, video_url = :video_url
                    WHERE id = :id AND user_id = :user_id";
            $stmt = $conn->prepare($sql);
            $stmt->execute($productDetails);

            $stmt_delete_variants = $conn->prepare("DELETE FROM product_variants WHERE product_id = :product_id");
            $stmt_delete_variants->execute(['product_id' => $productId]);
            
            $message = "Produk berhasil diperbarui.";
        }

        if (isset($data->variants) && is_array($data->variants) && !empty($data->variants)) {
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
        
        $conn->commit();
        echo json_encode(["status" => "success", "message" => $message, "productId" => $productId]);

    } elseif ($action == 'delete') {
        if (!isset($data->productId)) {
            throw new Exception("ID Produk tidak ditemukan untuk proses hapus.");
        }
        $productId = $data->productId;

        $stmt_delete_variants = $conn->prepare("DELETE FROM product_variants WHERE product_id = :id");
        $stmt_delete_variants->execute(['id' => $productId]);

        $stmt = $conn->prepare("DELETE FROM products WHERE id = :id AND user_id = :user_id");
        $stmt->execute(['id' => $productId, 'user_id' => $userId]);
        
        $conn->commit();
        echo json_encode(["status" => "success", "message" => "Produk berhasil dihapus."]);

    } else {
        throw new Exception("Aksi tidak valid.");
    }
} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
