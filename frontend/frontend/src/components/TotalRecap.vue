<template>
  <div class="fade-in">
    <h3 class="fw-bold mb-4" style="color: #2b3674;">Rekapitulasi Total</h3>
    
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h5 class="fw-bold m-0 text-muted">Akumulasi Kehadiran Seluruh Siswa</h5>
          <button @click="loadTotalSummary" class="btn btn-sm btn-light rounded-pill px-3">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh Tabel
          </button>
        </div>

        <div class="table-responsive">
          <table class="table table-hover align-middle m-0">
            <thead class="table-light">
              <tr class="text-center">
                <th class="text-start">Nama Siswa</th>
                <th class="text-success">Hadir</th>
                <th class="text-warning">Telat</th>
                <th class="text-info">Ijin</th>
                <th class="text-secondary">Sakit</th>
                <th class="text-danger">Alpha</th>
                <th class="text-dark">Reset Data</th>
              </tr>
            </thead>
            <tbody class="text-center">
              <tr v-for="s in summaryData" :key="s.id">
                <td class="text-start fw-bold">{{ s.name }}</td>
                <td><span class="badge bg-success-subtle text-success px-3">{{ s.total_hadir || 0 }}</span></td>
                <td><span class="badge bg-warning-subtle text-warning px-3">{{ s.total_telat || 0 }}</span></td>
                <td><span class="badge bg-info-subtle text-info px-3">{{ s.total_ijin || 0 }}</span></td>
                <td><span class="badge bg-secondary-subtle text-secondary px-3">{{ s.total_sakit || 0 }}</span></td>
                <td><span class="badge bg-danger-subtle text-danger px-3">{{ s.total_alpha || 0 }}</span></td>
                <td>
                  <button @click="resetRecord(s.id, s.name)" class="btn btn-sm btn-outline-danger border-0 rounded-pill px-3" title="Kosongkan Absensi">
                    <i class="bi bi-trash3 me-1"></i> Reset
                  </button>
                </td>
              </tr>
              <tr v-if="summaryData.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">Tidak ada data siswa ditemukan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const summaryData = ref([]);

// 1. Fungsi Load Data (Mengambil total akumulasi dari Backend)
const loadTotalSummary = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/students-summary');
    summaryData.value = await res.json();
  } catch (err) { 
    console.error("Gagal memuat rekap:", err); 
  }
};

// 2. Fungsi Reset (Hanya menghapus absensi, siswa tetap ada)
const resetRecord = async (id, name) => {
  const isConfirmed = confirm(`Apakah Anda yakin ingin MENGOSONGKAN semua riwayat absen untuk "${name}"? Statistik akan kembali ke 0.`);
  
  if (isConfirmed) {
    try {
      // Menggunakan endpoint reset yang sudah kita buat di server.js tadi
      const res = await fetch(`http://localhost:5000/api/attendance/reset/${id}`, {
        method: 'DELETE'
      });
      
      const data = await res.json();
      
      if (res.ok) {
        alert(data.message);
        // Refresh tabel agar angka-angka di layar langsung berubah jadi 0
        loadTotalSummary(); 
      } else {
        alert("Gagal mereset: " + data.message);
      }
    } catch (err) {
      console.error("Error saat reset:", err);
      alert("Terjadi kesalahan pada koneksi server.");
    }
  }
};

onMounted(loadTotalSummary);
</script>

<style scoped>
.fade-in { animation: fadeIn 0.5s ease-in; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.badge { 
  font-size: 0.9rem; 
  min-width: 40px;
}

.table-hover tbody tr:hover {
  background-color: #f8f9ff;
}

.btn-outline-danger:hover {
  background-color: #dc3545;
  color: white;
}
</style>