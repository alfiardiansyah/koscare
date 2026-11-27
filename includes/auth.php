<?php
/**
 * KosCare - Authentication & Role Access Control Guard
 */

require_once __DIR__ . '/../config/app.php';

function current_user() {
    return $_SESSION['user'] ?? null;
}

function is_logged_in() {
    return isset($_SESSION['user']) && !empty($_SESSION['user']['id']);
}

function require_login() {
    if (!is_logged_in()) {
        header("Location: " . BASE_URL . "login.php?msg=login_required");
        exit;
    }
}

function require_role($allowed_roles) {
    require_login();
    if (!is_array($allowed_roles)) {
        $allowed_roles = [$allowed_roles];
    }
    
    $user_role = $_SESSION['user']['role'] ?? '';
    if (!in_array($user_role, $allowed_roles)) {
        http_response_code(403);
        die("<div style='font-family:sans-serif; text-align:center; padding:50px;'>
            <h2 style='color:#dc2626;'>403 - Akses Ditolak</h2>
            <p>Anda tidak memiliki hak akses untuk membuka halaman ini.</p>
            <p><a href='" . BASE_URL . "'>Kembali ke Beranda</a></p>
        </div>");
    }
}

function enforce_feature_access($pdo, $feature_key) {
    if (!is_feature_enabled($pdo, $feature_key)) {
        http_response_code(403);
        die("<div style='font-family:sans-serif; text-align:center; padding:50px;'>
            <h2 style='color:#f59e0b;'>Fitur Dinonaktifkan Pengelola</h2>
            <p>Halaman ini sedang tidak tersedia karena dinonaktifkan oleh pengelola kos.</p>
            <p><a href='" . BASE_URL . "penghuni/dashboard.php'>Kembali ke Dashboard</a></p>
        </div>");
    }
}
