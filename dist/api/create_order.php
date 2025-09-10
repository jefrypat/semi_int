<?php
header("Content-Type: application/json; charset=UTF-8");
include_once './db.php';

$data = json_decode(file_get_contents("php://input"));

// Validasi data dasar
if (
    !isset($data->userId) || 
    !isset($data->cartItems) || 
    !is_array($data->cartItems) || 
    empty($data->cartItems)
) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Data pesanan tidak lengkap atau tidak valid.']);
    exit();
}

// Asumsi untuk saat ini: semua item dalam keranjang berasal dari satu toko yang sama
$firstItem = $data->cartItems[0];
$storeId = $firstItem->user_id; // user_id di produk adalah store_id

$totalAmount = 0;
foreach ($data->cartItems as $item) {
    $totalAmount += $item->price * $item->quantity;
}

$conn->beginTransaction();

try {
    // 1. Masukkan data ke tabel 'orders'
    // PERBAIKAN: Menambahkan 'Baru' sebagai status default saat pesanan dibuat
    $stmt_order = $conn->prepare(
        "INSERT INTO orders (user_id, store_id, total_amount, status, order_date) 
         VALUES (:user_id, :store_id, :total_amount, 'Baru', NOW())"
    );
    $stmt_order->execute([
        'user_id' => $data->userId,
        'store_id' => $storeId,
        'total_amount' => $totalAmount
    ]);
    $orderId = $conn->lastInsertId();

    // 2. Masukkan setiap item ke tabel 'order_items'
    $stmt_items = $conn->prepare(
        "INSERT INTO order_items (order_id, product_id, quantity, price, product_name) 
         VALUES (:order_id, :product_id, :quantity, :price, :product_name)"
    );

    foreach ($data->cartItems as $item) {
        $stmt_items->execute([
            'order_id' => $orderId,
            'product_id' => $item->id,
            'quantity' => $item->quantity,
            'price' => $item->price,
            'product_name' => $item->name
        ]);
    }

    // 3. Kurangi stok produk (opsional tapi sangat direkomendasikan)
    $stmt_stock = $conn->prepare("UPDATE products SET stock = stock - :quantity WHERE id = :product_id");
    foreach ($data->cartItems as $item) {
        $stmt_stock->execute([
            'quantity' => $item->quantity,
            'product_id' => $item->id
        ]);
    }

    $conn->commit();
    http_response_code(201);
    echo json_encode(['status' => 'success', 'message' => 'Pesanan berhasil dibuat!', 'orderId' => $orderId]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Gagal menyimpan pesanan: ' . $e->getMessage()]);
}
?>
