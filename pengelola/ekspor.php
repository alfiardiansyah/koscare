<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

if (isset($_GET['download']) && $_GET['download'] === 'csv') {
    $status_filter = $_GET['status'] ?? '';
    
    $query = "SELECT r.nomor_laporan, u.nama_lengkap as penghuni, r.nomor_kamar, c.nama as kategori, 
                     r.judul, r.urgensi, r.status, t.nama_lengkap as teknisi, r.created_at, r.tanggal_penyelesaian
              FROM reports r
              JOIN users u ON r.user_id = u.id
              JOIN categories c ON r.kategori_id = c.id
              LEFT JOIN users t ON r.teknisi_id = t.id";
    
    $params = [];
    if (!empty($status_filter)) {
        $query .= " WHERE r.status = ?";
        $params[] = $status_filter;
    }
    $query .= " ORDER BY r.created_at DESC";

    $stmt = $pdo->prepare($query);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $filename = "koscare_laporan_" . date('Ymd_His') . ".csv";
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');

    $output = fopen('php://output', 'w');
    fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
    fputcsv($output, ['Nomor Laporan', 'Nama Penghuni', 'Kamar', 'Kategori', 'Judul Masalah', 'Urgensi', 'Status', 'Teknisi', 'Tanggal Lapor', 'Tanggal Selesai']);

    foreach ($rows as $row) {
        fputcsv($output, [
            $row['nomor_laporan'],
            $row['penghuni'],
            $row['nomor_kamar'],
            $row['kategori'],
            $row['judul'],
            ucfirst($row['urgensi']),
            $row['status'],
            $row['teknisi'] ?? '-',
            $row['created_at'],
            $row['tanggal_penyelesaian'] ?? '-'
        ]);
    }
    fclose($output);
    exit;
}

$page_title = 'Ekspor Laporan Kerusakan';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Ekspor Data Laporan Kerusakan</h2>
            <p class="text-muted">Unduh rekapitulasi data laporan kerusakan kos ke format file spreadsheet CSV (kompatibel dengan Microsoft Excel dan Google Sheets).</p>
        </div>

        <div class="card" style="max-width: 600px;">
            <h3>Pilih Filter Ekspor</h3>
            <form method="GET" action="" class="app-form mt-3">
                <input type="hidden" name="download" value="csv">

                <div class="form-group">
                    <label for="status">Filter Berdasarkan Status</label>
                    <select id="status" name="status" class="form-control">
                        <option value="">-- Semua Status Laporan --</option>
                        <option value="Menunggu">Menunggu</option>
                        <option value="Diverifikasi">Diverifikasi</option>
                        <option value="Dijadwalkan">Dijadwalkan</option>
                        <option value="Sedang dikerjakan">Sedang dikerjakan</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Ditolak">Ditolak</option>
                    </select>
                </div>

                <div class="form-actions mt-4">
                    <button type="submit" class="btn btn-primary">Unduh File CSV (.csv)</button>
                </div>
            </form>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
