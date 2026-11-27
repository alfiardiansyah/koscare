<?php
/**
 * KosCare - Application Configuration & Global Helpers
 */

if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', 1);
    ini_set('session.use_only_cookies', 1);
    ini_set('session.cookie_samesite', 'Lax');
    session_start();
}

define('BASE_URL', '/koscare/');
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('APP_NAME', 'KosCare');

function e($string) {
    return htmlspecialchars($string ?? '', ENT_QUOTES, 'UTF-8');
}

function csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf() {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $token = $_POST['csrf_token'] ?? '';
        if (!$token || !hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
            die('Validasi keamanan CSRF token gagal. Silakan muat ulang halaman.');
        }
    }
}

function get_app_theme($pdo) {
    static $theme = null;
    if ($theme !== null) return $theme;
    
    $defaults = [
        'nama_aplikasi' => 'KosCare',
        'warna_utama'   => '#8b5cf6',
        'warna_sekunder'=> '#7c3aed',
        'warna_aksen'   => '#c084fc',
        'warna_latar'   => '#faf8ff',
        'warna_tombol'  => '#8b5cf6',
        'mode_bawaan'   => 'light'
    ];
    
    try {
        $stmt = $pdo->query("SELECT setting_key, setting_value FROM app_settings");
        $rows = $stmt->fetchAll();
        foreach ($rows as $r) {
            $defaults[$r['setting_key']] = $r['setting_value'];
        }
    } catch (Exception $e) {}
    
    $theme = $defaults;
    return $theme;
}

function is_feature_enabled($pdo, $feature_key) {
    try {
        $stmt = $pdo->prepare("SELECT is_enabled FROM feature_settings WHERE feature_key = ?");
        $stmt->execute([$feature_key]);
        $val = $stmt->fetchColumn();
        return $val === false ? true : (bool)$val;
    } catch (Exception $e) {
        return true;
    }
}

function format_tgl_indo($datetime) {
    if (!$datetime) return '-';
    $timestamp = strtotime($datetime);
    $bulan = [
        1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    $d = date('d', $timestamp);
    $m = $bulan[(int)date('m', $timestamp)];
    $y = date('Y', $timestamp);
    $h = date('H:i', $timestamp);
    return "$d $m $y, $h WIB";
}

function log_activity($pdo, $user_id, $aksi, $detail = '') {
    try {
        $stmt = $pdo->prepare("INSERT INTO activity_logs (user_id, aksi, detail) VALUES (?, ?, ?)");
        $stmt->execute([$user_id, $aksi, $detail]);
    } catch (Exception $e) {}
}

function add_notification($pdo, $user_id, $judul, $pesan, $target_role = null, $report_id = null) {
    try {
        $stmt = $pdo->prepare("INSERT INTO notifications (user_id, target_role, report_id, judul, pesan) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$user_id, $target_role, $report_id, $judul, $pesan]);
    } catch (Exception $e) {}
}
