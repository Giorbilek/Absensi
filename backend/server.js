const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Konfigurasi Koneksi Database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'edu_absensi'
});

db.connect(err => {
    if(err) {
        console.error('Gagal koneksi ke MySQL/XAMPP:', err);
    } else {
        console.log('Terhubung ke MySQL XAMPP - Siap Digunakan');
    }
});

// --- 1. ENDPOINT MANAJEMEN SISWA ---

// Tambah Siswa Baru (Nama, Kelas, NIS)
app.post('/api/students', (req, res) => {
    const { name, studentClass, nis } = req.body;
    const query = "INSERT INTO students (name, class, nis) VALUES (?, ?, ?)";
    db.query(query, [name, studentClass, nis], (err, result) => {
        if(err) {
            console.error(err);
            return res.status(500).json({ message: "Gagal! NIS mungkin sudah terdaftar." });
        }
        res.json({ message: "Siswa berhasil ditambahkan!" });
    });
});

// Ambil List Siswa + Rekap Akumulasi (Hadir, Telat, dsb)
app.get('/api/students-summary', (req, res) => {
    const query = `
        SELECT s.*, 
        SUM(CASE WHEN a.status = 'Hadir' THEN 1 ELSE 0 END) as total_hadir,
        SUM(CASE WHEN a.status = 'Telat' THEN 1 ELSE 0 END) as total_telat,
        SUM(CASE WHEN a.status = 'Ijin' THEN 1 ELSE 0 END) as total_ijin,
        SUM(CASE WHEN a.status = 'Sakit' THEN 1 ELSE 0 END) as total_sakit,
        SUM(CASE WHEN a.status = 'Alpha' THEN 1 ELSE 0 END) as total_alpha
        FROM students s
        LEFT JOIN attendance a ON s.id = a.student_id
        GROUP BY s.id`;
    db.query(query, (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});


// --- 2. ENDPOINT ABSENSI ---

// Simpan atau Update Absensi Harian (Anti-Duplikat per Tanggal)
app.post('/api/attendance', (req, res) => {
    const { student_id, date, status } = req.body;
    const query = `
        INSERT INTO attendance (student_id, date, status) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE status = VALUES(status)`;
        
    db.query(query, [student_id, date, status], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({ message: "Absensi berhasil diperbarui!" });
    });
});

// Ambil Riwayat Absensi Berdasarkan Tanggal Spesifik
app.get('/api/attendance/history', (req, res) => {
    const { date } = req.query;
    const query = `
        SELECT s.id, s.name, s.class, a.status 
        FROM students s 
        LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
    `;
    db.query(query, [date], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});


// --- 3. FITUR RESET & STATISTIK (DIPERBAIKI) ---

// FITUR BARU: Menghapus data kehadiran TANPA menghapus identitas siswa
app.delete('/api/attendance/reset/:student_id', (req, res) => {
    const studentId = req.params.student_id;
    const query = "DELETE FROM attendance WHERE student_id = ?";
    
    db.query(query, [studentId], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal mereset data" });
        res.json({ message: "Riwayat kehadiran siswa telah dikosongkan!" });
    });
});

// Statistik Dashboard (Perhitungan Akurat 0% jika data kosong)
app.get('/api/dashboard-stats', (req, res) => {
    const query = "SELECT status, COUNT(*) as count FROM attendance GROUP BY status";
    db.query(query, (err, results) => {
        if(err) return res.status(500).json(err);

        // Hitung total record yang ada di tabel attendance saat ini
        const total = results.reduce((acc, row) => acc + row.count, 0);
        
        const allStatuses = ['Hadir', 'Telat', 'Ijin', 'Sakit', 'Alpha'];
        const stats = allStatuses.map(s => {
            const found = results.find(r => r.status === s);
            const count = found ? found.count : 0;
            
            // Jika total 0 (karena direset), persen otomatis 0
            const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
            
            return {
                status: s,
                count: count,
                percentage: percentage
            };
        });
        res.json({ total, stats });
    });
});

// Port Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});