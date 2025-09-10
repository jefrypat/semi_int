<?php
/*
=================================================
File: api/generate_withdrawal_otp.php
Fungsi: Membuat & mengirim kode OTP ke email penjual.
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

try {
    if (!$conn) throw new Exception("Koneksi DB gagal.");
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    if (!isset($data->userId)) throw new Exception("User ID tidak ditemukan.");
    $userId = (int)$data->userId;

    // 1. Ambil email user
    $stmt_user = $conn->prepare("SELECT email, nama FROM users WHERE id = :id");
    $stmt_user->execute(['id' => $userId]);
    $user = $stmt_user->fetch(PDO::FETCH_ASSOC);

    if (!$user || empty($user['email'])) {
        throw new Exception("Email pengguna tidak ditemukan.");
    }

    // 2. Buat kode OTP dan waktu kedaluwarsa (5 menit)
    $otp_code = rand(100000, 999999);
    $otp_expiry = date('Y-m-d H:i:s', time() + (5 * 60));

    // 3. Simpan OTP ke database
    $stmt_update = $conn->prepare("UPDATE users SET otp_code = :otp, otp_expiry = :expiry WHERE id = :id");
    $stmt_update->execute(['otp' => $otp_code, 'expiry' => $otp_expiry, 'id' => $userId]);

    // 4. Kirim OTP ke email
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = SMTP_HOST;
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USERNAME;
    $mail->Password   = SMTP_PASSWORD;
    $mail->SMTPSecure = SMTP_SECURE;
    $mail->Port       = SMTP_PORT;
    $mail->setFrom(SMTP_FROM_EMAIL, SMTP_FROM_NAME);
    $mail->addAddress($user['email'], $user['nama']);
    $mail->isHTML(true);
    $mail->Subject = 'Kode OTP Penarikan Dana Anda';
    $mail->Body    = "
        <html><body>
            <h2>Verifikasi Penarikan Dana</h2>
            <p>Halo {$user['nama']},</p>
            <p>Gunakan kode di bawah ini untuk melanjutkan proses penarikan dana Anda. Jangan berikan kode ini kepada siapa pun.</p>
            <h1 style='font-size: 36px; letter-spacing: 5px; text-align: center; margin: 20px 0;'>{$otp_code}</h1>
            <p>Kode ini hanya berlaku selama 5 menit.</p>
            <p>Terima kasih,<br>Tim SEMI Marketplace</p>
        </body></html>
    ";
    $mail->send();

    echo json_encode(["status" => "success", "message" => "Kode OTP telah dikirim ke email Anda."]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
