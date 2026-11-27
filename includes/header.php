<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/app.php';

$appTheme = get_app_theme($pdo);
$page_title = $page_title ?? $appTheme['nama_aplikasi'];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($page_title) ?> - <?= e($appTheme['nama_aplikasi']) ?></title>
    
    <style>
        :root {
            --primary-color: <?= e($appTheme['warna_utama']) ?>;
            --secondary-color: <?= e($appTheme['warna_sekunder']) ?>;
            --accent-color: <?= e($appTheme['warna_aksen']) ?>;
            --bg-color: <?= e($appTheme['warna_latar']) ?>;
            --btn-color: <?= e($appTheme['warna_tombol']) ?>;
        }
    </style>
    <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/style.css">
</head>
<body class="<?= e($appTheme['mode_bawaan']) ?>-mode">
