<?php
/*
=================================================
File: api/smtp_config.php
Versi: 2.0 (Final - Menggunakan nama konstanta standar)
Fungsi: Menyimpan semua kredensial dan pengaturan untuk pengiriman email via SMTP.
=================================================
*/

// --- PASTIKAN SEMUA DETAIL DI BAWAH INI SUDAH BENAR ---

// Host server email Anda. Untuk Gmail, ini sudah benar.
define('SMTP_HOST', 'smtp.gmail.com'); 

// Username SMTP, biasanya sama dengan alamat email Anda.
define('SMTP_USERNAME', 'financeteam.semi@gmail.com');

// PENTING: Gunakan "App Password" 16 karakter dari Google, BUKAN password login biasa.
define('SMTP_PASSWORD', 'swna geyg grsb yyky');

// Keamanan & Port. Pengaturan ini sudah benar untuk Gmail.
define('SMTP_SECURE', 'tls');
define('SMTP_PORT', 587);

// Alamat email dan nama yang akan muncul sebagai pengirim.
define('SMTP_FROM_EMAIL', 'financeteam.semi@gmail.com');
define('SMTP_FROM_NAME', 'Notifikasi SEMI Marketplace');

?>

