<?php
/**
 * KosCare - Database Connection Configuration (PDO)
 * Kompatibel dengan MySQL / MariaDB pada Apache XAMPP Windows
 */

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', ''); // Default password root di XAMPP kosong
define('DB_NAME', 'koscare');
define('DB_PORT', '3306');

try {
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false, // Prepared statements asli untuk keamanan SQL Injection
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
    ];
    
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    error_log("Database connection failed: " . $e->getMessage());
    die("<div style='font-family: sans-serif; padding: 40px; text-align: center; max-width: 600px; margin: 40px auto; border: 1px solid #fecaca; border-radius: 16px; background: #fff5f5;'>
        <h2 style='color: #dc2626; margin-bottom: 12px;'>Koneksi Database Gagal</h2>
        <p style='color: #4b5563; font-size: 14px; line-height: 1.6;'>Aplikasi tidak dapat terhubung ke MySQL. Pastikan service MySQL di XAMPP Control Panel sudah aktif dan database '<strong>koscare</strong>' sudah diimpor melalui phpMyAdmin.</p>
    </div>");
}
