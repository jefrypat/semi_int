<?php
/*
=================================================
File: api/test_smtp.php
Versi: 1.0
Fungsi: Skrip khusus untuk melakukan tes koneksi ke server SMTP
         dan menampilkan output debug yang detail.
=================================================
*/

// Tampilkan semua error untuk proses debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Panggil pustaka PHPMailer
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

// Muat file-file yang dibutuhkan
require 'lib/PHPMailer/src/Exception.php';
require 'lib/PHPMailer/src/PHPMailer.php';
require 'lib/PHPMailer/src/SMTP.php';
// Muat file konfigurasi Anda
require 'smtp_config.php';

// Buat instance PHPMailer baru
$mail = new PHPMailer(true);

try {
    // --- Pengaturan Server ---
    // AKTIFKAN OUTPUT DEBUG VERBOSE
    $mail->SMTPDebug = SMTP::DEBUG_SERVER; 
    
    $mail->isSMTP();
    $mail->Host       = SMTP_HOST;
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USERNAME;
    $mail->Password   = SMTP_PASSWORD;
    $mail->SMTPSecure = SMTP_SECURE;
    $mail->Port       = SMTP_PORT;

    // --- Pengaturan Email ---
    $mail->setFrom(SMTP_FROM_EMAIL, SMTP_FROM_NAME);
    // Ganti dengan alamat email pribadi Anda untuk menerima email tes
    $mail->addAddress('patriajefry@gmail.com', 'Admin Test'); 

    // Konten Email
    $mail->isHTML(true);
    $mail->Subject = 'Tes Koneksi SMTP dari SEMI Marketplace';
    $mail->Body    = 'Ini adalah email tes untuk memverifikasi bahwa koneksi SMTP dari server hosting Anda telah berhasil dikonfigurasi.';
    $mail->AltBody = 'Ini adalah email tes untuk memverifikasi koneksi SMTP.';

    // Kirim email
    $mail->send();
    echo '<h1>Berhasil!</h1>';
    echo '<p>Email tes berhasil dikirim. Silakan periksa kotak masuk Anda.</p>';

} catch (Exception $e) {
    echo "<h1>Gagal Mengirim Email.</h1>";
    echo "<p>Mailer Error: {$mail->ErrorInfo}</p>";
}

?>

