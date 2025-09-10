<?php
/*
=================================================
File: api/request_withdrawal.php
Versi: 2.2 (Implementasi Biaya Administrasi)
Fungsi: Memproses & mencatat permintaan penarikan dana dengan biaya admin.
=================================================
*/

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'lib/PHPMailer/src/Exception.php';
require 'lib/PHPMailer/src/PHPMailer.php';
require 'lib/PHPMailer/src/SMTP.php';
require 'smtp_config.php';

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once './db.php';
$data = json_decode(file_get_contents("php://input"));

// --- PENGATURAN BARU: Tentukan biaya administrasi di sini ---
define('ADMIN_FEE', 2500);

try {
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    if (!isset($data->userId) || !isset($data->amount) || !isset($data->otp)) {
        throw new Exception("Data tidak lengkap, OTP dibutuhkan.");
    }

    $store_id = (int)$data->userId;
    $amount = (float)$data->amount; // Ini adalah jumlah kotor yang diminta penjual
    $otp = $data->otp;
    
    // Validasi OTP (tidak berubah)
    $stmt_user = $conn->prepare("SELECT otp_code, otp_expiry FROM users WHERE id = :id");
    $stmt_user->execute(['id' => $store_id]);
    $user = $stmt_user->fetch(PDO::FETCH_ASSOC);
    if (!$user || $user['otp_code'] != $otp) throw new Exception("Kode OTP salah.");
    if (new DateTime() > new DateTime($user['otp_expiry'])) throw new Exception("Kode OTP sudah kedaluwarsa.");

    // Hitung jumlah bersih dan validasi
    $admin_fee = ADMIN_FEE;
    $net_amount = $amount - $admin_fee;

    if ($amount < 10000) {
        throw new Exception("Jumlah penarikan minimal adalah Rp 10.000.");
    }
    if ($net_amount <= 0) {
        throw new Exception("Jumlah penarikan setelah dipotong biaya admin harus lebih dari 0.");
    }

    $conn->beginTransaction();

    $stmt = $conn->prepare("SELECT * FROM store_finances WHERE store_id = :store_id FOR UPDATE");
    $stmt->execute(['store_id' => $store_id]);
    $finance = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$finance || $finance['balance'] < $amount) {
        throw new Exception("Saldo tidak mencukupi atau data keuangan tidak ditemukan.");
    }

    // Potong saldo sebesar jumlah kotor
    $new_balance = $finance['balance'] - $amount;
    $stmt_update = $conn->prepare("UPDATE store_finances SET balance = :new_balance WHERE store_id = :store_id");
    $stmt_update->execute(['new_balance' => $new_balance, 'store_id' => $store_id]);
    
    // Hapus OTP setelah berhasil digunakan
    $stmt_clear_otp = $conn->prepare("UPDATE users SET otp_code = NULL, otp_expiry = NULL WHERE id = :id");
    $stmt_clear_otp->execute(['id' => $store_id]);

    // Catat transaksi sebesar jumlah kotor
    $description = "Penarikan dana (Gross: Rp " . number_format($amount) . ")";
    $stmt_trans = $conn->prepare("INSERT INTO store_transactions (store_id, type, amount, description) VALUES (:store_id, 'Penarikan', :amount, :description)");
    $stmt_trans->execute(['store_id' => $store_id, 'amount' => $amount, 'description' => $description]);
    
    // --- PERUBAHAN UTAMA: Simpan jumlah kotor, biaya, dan jumlah bersih ---
    $stmt_request = $conn->prepare(
        "INSERT INTO withdrawal_requests (store_id, amount, admin_fee, net_amount, status) 
         VALUES (:store_id, :amount, :admin_fee, :net_amount, 'Pending')"
    );
    $stmt_request->execute([
        'store_id' => $store_id,
        'amount' => $amount,
        'admin_fee' => $admin_fee,
        'net_amount' => $net_amount,
    ]);
    $last_request_id = $conn->lastInsertId();

    $stmt_store = $conn->prepare("SELECT store_name FROM stores WHERE user_id = :user_id");
    $stmt_store->execute(['user_id' => $store_id]);
    $store = $stmt_store->fetch(PDO::FETCH_ASSOC);
    $store_name = $store ? $store['store_name'] : 'ID Toko: ' . $store_id;

    $conn->commit();
    
    // Kirim email dengan rincian biaya
    $mail = new PHPMailer(true);
    // ... (konfigurasi PHPMailer tidak berubah)
    $mail->isSMTP();
    $mail->Host = SMTP_HOST; $mail->SMTPAuth = true; $mail->Username = SMTP_USERNAME; $mail->Password = SMTP_PASSWORD; $mail->SMTPSecure = SMTP_SECURE; $mail->Port = SMTP_PORT;
    $mail->setFrom(SMTP_FROM_EMAIL, SMTP_FROM_NAME);
    $mail->addAddress('financeteam.semi@gmail.com', 'Tim Keuangan SEMI');
    $mail->isHTML(true);
    $mail->Subject = "Pengajuan Penarikan Dana Baru (Req ID: {$last_request_id}) - {$store_name}";
    $mail->Body = "
        <html><body>
            <h2>Pengajuan Penarikan Dana Baru</h2>
            <p><strong>ID Permintaan:</strong> {$last_request_id}</p>
            <p><strong>Nama Toko:</strong> {$store_name}</p>
            <p><strong>Jumlah Penarikan (Gross):</strong> Rp " . number_format($amount, 2, ',', '.') . "</p>
            <p><strong>Biaya Admin:</strong> - Rp " . number_format($admin_fee, 2, ',', '.') . "</p>
            <p><strong>Jumlah Bersih (Akan Ditransfer):</strong> <strong>Rp " . number_format($net_amount, 2, ',', '.') . "</strong></p>
            <hr>
            <h3>Detail Rekening Tujuan:</h3>
            <p><strong>Nama Bank:</strong> {$finance['bank_name']}</p>
            <p><strong>No. Rekening:</strong> {$finance['account_number']}</p>
            <p><strong>Atas Nama:</strong> {$finance['account_holder_name']}</p>
            <hr>
            <p>Harap segera proses permintaan ini. Terima kasih.</p>
        </body></html>
    ";
    $mail->send();

    echo json_encode(["status" => "success", "message" => "Permintaan penarikan dana telah berhasil diajukan."]);

} catch (Exception $e) {
    if ($conn->inTransaction()) $conn->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

