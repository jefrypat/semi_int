<?php
/*
=================================================
File: api/get_withdrawals.php
Versi: 2.0 (Menambahkan Data Ringkasan/Summary)
Fungsi: Mengambil semua data permintaan penarikan dan data ringkasan untuk admin.
=================================================
*/
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';

try {
    if (!$conn) throw new Exception("Koneksi DB gagal.");
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $response = [];

    // 1. Ambil daftar permintaan (tidak berubah)
    $query_requests = "SELECT 
                wr.id, 
                wr.store_id, 
                wr.amount, 
                wr.status, 
                wr.request_date,
                s.store_name,
                sf.bank_name,
                sf.account_number,
                sf.account_holder_name
              FROM withdrawal_requests wr
              JOIN stores s ON wr.store_id = s.user_id
              JOIN store_finances sf ON wr.store_id = sf.store_id
              ORDER BY wr.request_date ASC";
              
    $stmt_requests = $conn->prepare($query_requests);
    $stmt_requests->execute();
    $response['requests'] = $stmt_requests->fetchAll(PDO::FETCH_ASSOC);

    // --- PERUBAHAN UTAMA: 2. Hitung data ringkasan ---
    
    // Total Permintaan Pending
    $stmt_pending_count = $conn->prepare("SELECT COUNT(id) as total FROM withdrawal_requests WHERE status = 'Pending'");
    $stmt_pending_count->execute();
    $pending_count = $stmt_pending_count->fetch(PDO::FETCH_ASSOC);

    // Total Dana Pending
    $stmt_pending_amount = $conn->prepare("SELECT SUM(amount) as total FROM withdrawal_requests WHERE status = 'Pending'");
    $stmt_pending_amount->execute();
    $pending_amount = $stmt_pending_amount->fetch(PDO::FETCH_ASSOC);

    // Total Dana Ditarik Bulan Ini
    $stmt_monthly_withdrawn = $conn->prepare(
        "SELECT SUM(amount) as total FROM withdrawal_requests 
         WHERE status = 'Selesai' AND MONTH(processed_date) = MONTH(CURRENT_DATE()) AND YEAR(processed_date) = YEAR(CURRENT_DATE())"
    );
    $stmt_monthly_withdrawn->execute();
    $monthly_withdrawn = $stmt_monthly_withdrawn->fetch(PDO::FETCH_ASSOC);
    
    $response['summary'] = [
        'pending_count' => (int)($pending_count['total'] ?? 0),
        'pending_amount' => (float)($pending_amount['total'] ?? 0.0),
        'monthly_withdrawn' => (float)($monthly_withdrawn['total'] ?? 0.0)
    ];
    // --- AKHIR DARI PERUBAHAN ---

    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

