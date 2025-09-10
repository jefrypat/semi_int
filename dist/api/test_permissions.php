<?php
/*
=================================================
File: api/test_permissions.php
Fungsi: Skrip tes mandiri untuk memverifikasi apakah server
         mengizinkan PHP untuk membuat dan menulis file.
=================================================
*/

// Tampilkan semua error untuk proses debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

$log_file = __DIR__ . '/permission_test_log.txt';
$message = "Tes tulis file berhasil pada " . date('Y-m-d H:i:s');

echo "<h1>Tes Izin Tulis Folder '/api/'</h1>";
echo "<p>Mencoba menulis ke file: <code>{$log_file}</code></p>";
echo "<hr>";

// Coba tulis ke file
if (file_put_contents($log_file, $message)) {
    echo "<h2><span style='color: green;'>BERHASIL!</span></h2>";
    echo "<p>Skrip PHP berhasil dieksekusi DAN memiliki izin untuk membuat/menulis file di dalam folder '/api/'.</p>";
    echo "<p>Ini berarti masalah pada 'settings_log.txt' kemungkinan besar disebabkan oleh error fatal di dalam skrip 'update_store_settings.php' sebelum fungsi log dipanggil.</p>";
    // Hapus file tes setelah berhasil
    unlink($log_file);
} else {
    echo "<h2><span style='color: red;'>GAGAL!</span></h2>";
    echo "<p>Skrip PHP berhasil dieksekusi, tetapi <strong>GAGAL</strong> membuat/menulis file.</p>";
    echo "<p>Ini adalah konfirmasi bahwa ada masalah dengan izin folder (permissions) atau kepemilikan (ownership) di server Anda. Meskipun Anda sudah mengatur ke 755, server web tetap tidak diizinkan untuk menulis.</p>";
    echo "<hr>";
    echo "<p><strong>Tindakan Selanjutnya:</strong> Hubungi kembali tim support hosting Anda dengan screenshot halaman ini dan minta mereka untuk memeriksa 'ownership' dan 'permissions' dari folder '/api/' untuk pengguna web server (misalnya: 'apache', 'www-data', atau 'nobody').</p>";
}
?>
