<?php
/*
=================================================
File: api/get_seller_finance_summary_admin.php
Fungsi: Mengambil ringkasan keuangan semua seller, termasuk riwayat penarikan dana.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';

try {
    if (!$conn) throw new Exception("Koneksi DB gagal.");

    // Ambil semua data toko dan keuangan mereka
    $query_stores = "SELECT 
                        s.user_id as store_id, 
                        s.store_name, 
                        sf.balance,
                        (SELECT SUM(amount) FROM store_transactions WHERE store_id = s.user_id AND type = 'Penjualan') as total_penjualan,
                        (SELECT SUM(amount) FROM withdrawal_requests WHERE store_id = s.user_id AND status = 'Selesai') as total_penarikan
                     FROM stores s
                     LEFT JOIN store_finances sf ON s.user_id = sf.store_id";
    
    $stmt_stores = $conn->prepare($query_stores);
    $stmt_stores->execute();
    $stores_data = $stmt_stores->fetchAll(PDO::FETCH_ASSOC);

    // Ambil semua riwayat penarikan dan kelompokkan berdasarkan store_id
    $query_withdrawals = "SELECT * FROM withdrawal_requests ORDER BY request_date DESC";
    $stmt_withdrawals = $conn->prepare($query_withdrawals);
    $stmt_withdrawals->execute();
    $all_withdrawals = $stmt_withdrawals->fetchAll(PDO::FETCH_ASSOC);
    
    $withdrawals_by_store = [];
    foreach ($all_withdrawals as $withdrawal) {
        $withdrawals_by_store[$withdrawal['store_id']][] = $withdrawal;
    }
    
    // Gabungkan data
    foreach ($stores_data as &$store) {
        $store['total_keuntungan'] = ($store['total_penjualan'] ?? 0) * 0.1; // Asumsi keuntungan 10%
        $store['riwayat_penarikan'] = $withdrawals_by_store[$store['store_id']] ?? [];
    }

    echo json_encode($stores_data);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server Error: " . $e->getMessage()]);
}
?>
