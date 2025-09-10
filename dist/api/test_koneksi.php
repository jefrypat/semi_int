<?php
/*
=================================================
File: api/test_koneksi.php
Versi: 1.0
Fungsi: Skrip khusus untuk melakukan tes koneksi jaringan langsung
         ke server SMTP Google pada port 587.
=================================================
*/

// Tampilkan semua error untuk proses debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

$host = 'smtp.gmail.com';
$port = 587;
$timeout = 15; // Timeout dalam detik

echo "<h1>Tes Koneksi Jaringan ke Server SMTP</h1>";
echo "<p>Mencoba membuka koneksi ke <strong>{$host}</strong> pada port <strong>{$port}</strong>...</p>";
echo "<hr>";

// Menggunakan fsockopen untuk membuka koneksi socket
// Simbol '@' menekan peringatan PHP standar agar kita bisa menampilkan pesan custom
$socket = @fsockopen($host, $port, $errno, $errstr, $timeout);

if ($socket) {
    echo "<h2><span style='color: green;'>BERHASIL!</span></h2>";
    echo "<p>Koneksi ke server SMTP Google berhasil dibuat dari server hosting Anda.</p>";
    echo "<p>Artinya, tidak ada blokir jaringan atau firewall. Jika PHPMailer masih gagal, masalahnya kemungkinan ada pada konfigurasi SSL/TLS di server Anda.</p>";
    fclose($socket);
} else {
    echo "<h2><span style='color: red;'>GAGAL!</span></h2>";
    echo "<p>Server hosting Anda <strong>tidak dapat terhubung</strong> ke server SMTP Google.</p>";
    echo "<p>Ini adalah bukti bahwa ada sesuatu (kemungkinan besar firewall) di sisi hosting yang memblokir koneksi keluar ke port 587.</p>";
    echo "<hr>";
    echo "<h3>Detail Error Teknis:</h3>";
    echo "<p><strong>Error Number:</strong> {$errno}</p>";
    echo "<p><strong>Error String:</strong> {$errstr}</p>";
    echo "<hr>";
    echo "<p><strong>Tindakan Selanjutnya:</strong> Kirimkan screenshot halaman ini ke tim support hosting Anda sebagai bukti bahwa koneksi keluar diblokir.</p>";
}

?>
