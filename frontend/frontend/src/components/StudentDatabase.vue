<template>
  <div class="fade-in">
    <h3 class="fw-bold mb-4" style="color: #4318ff;">Input Absensi & Database</h3>

    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-3">Tambah Siswa Baru</h5>
        <form @submit.prevent="addStudent" class="row g-2">
          <div class="col-md-4">
            <input v-model="formSiswa.name" type="text" class="form-control" placeholder="Nama Lengkap" required>
          </div>
          <div class="col-md-3">
            <input v-model="formSiswa.class" type="text" class="form-control" placeholder="Kelas" required>
          </div>
          <div class="col-md-3">
            <input v-model="formSiswa.nis" type="text" class="form-control" placeholder="NIS" required>
          </div>
          <div class="col-md-2">
            <button type="submit" class="btn btn-primary w-100 fw-bold">Tambah</button>
          </div>
        </form>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-3 text-muted">Input Absensi ({{ todayDate }})</h5>
        <div class="table-responsive">
          <table class="table align-middle">
            <thead class="table-light">
              <tr>
                <th>Nama</th>
                <th>Kelas</th>
                <th>Status</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in students" :key="s.id">
                <td class="fw-bold">{{ s.name }}</td>
                <td>{{ s.class }}</td>
                <td>
                  <select v-model="s.currentStatus" class="form-select form-select-sm border-2">
                    <option value="">-- Pilih Status --</option>
                    <option v-for="opt in ['Hadir', 'Telat', 'Ijin', 'Sakit', 'Alpha']" :key="opt" :value="opt">{{ opt }}</option>
                  </select>
                </td>
                <td class="text-center">
                  <button @click="submitAbsen(s)" class="btn btn-success btn-sm px-4 fw-bold rounded-pill">Simpan</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4 shadow-sm">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h5 class="fw-bold m-0">Riwayat Harian & Manajemen</h5>
          <div class="d-flex align-items-center bg-light p-2 rounded-3">
            <i class="bi bi-calendar-event me-2 text-primary"></i>
            <input type="date" v-model="historyDate" @change="loadHistory" class="form-control form-control-sm border-0 bg-transparent fw-bold">
          </div>
        </div>
        
        <div class="table-responsive">
          <table class="table table-hover align-middle">
            <thead class="table-light">
              <tr>
                <th>Nama</th>
                <th>Kelas</th>
                <th class="text-center">Status Kehadiran</th>
                <th class="text-center">Reset Absen</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="h in historyList" :key="h.id">
                <td>{{ h.name }}</td>
                <td>{{ h.class }}</td>
                <td class="text-center">
                  <span :class="statusBadge(h.status)">{{ h.status || 'Belum Absen' }}</span>
                </td>
                <td class="text-center">
                  <button @click="resetAttendance(h.id, h.name)" class="btn btn-outline-warning btn-sm border-0 rounded-circle" title="Reset Absensi">
                    <i class="bi bi-arrow-counterclockwise fs-5"></i>
                  </button>
                </td>
              </tr>
              <tr v-if="historyList.length === 0">
                <td colspan="4" class="text-center py-4 text-muted">Belum ada data siswa.</td>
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

const students = ref([]);
const historyList = ref([]);
const todayDate = ref(new Date().toISOString().split('T')[0]);
const historyDate = ref(new Date().toISOString().split('T')[0]);
const formSiswa = ref({ name: '', class: '', nis: '' });

// Mengambil Data Siswa
const loadData = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/students-summary');
    const data = await res.json();
    students.value = data.map(s => ({ ...s, currentStatus: '' }));
  } catch (err) { console.error(err); }
};

// Mengambil Riwayat Absensi
const loadHistory = async () => {
  try {
    const res = await fetch(`http://localhost:5000/api/attendance/history?date=${historyDate.value}`);
    historyList.value = await res.json();
  } catch (err) { console.error(err); }
};

// Tambah Siswa Baru
const addStudent = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name: formSiswa.value.name, 
        studentClass: formSiswa.value.class, 
        nis: formSiswa.value.nis 
      })
    });
    if(res.ok) {
      formSiswa.value = { name: '', class: '', nis: '' };
      loadData();
      loadHistory();
    }
  } catch (err) { alert("Gagal tambah siswa"); }
};

// Simpan Absen
const submitAbsen = async (s) => {
  if (!s.currentStatus) return alert("Pilih status!");
  try {
    await fetch('http://localhost:5000/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: s.id, date: todayDate.value, status: s.currentStatus })
    });
    alert(`Berhasil Simpan Absen: ${s.name}`);
    loadHistory();
  } catch (err) { alert("Gagal simpan absen"); }
};

// --- LOGIKA RESET RIWAYAT (TANPA HAPUS SISWA) ---
const resetAttendance = async (id, name) => {
  if (!id) return;
  
  if (confirm(`Hapus SEMUA riwayat kehadiran "${name}"? Nama siswa akan tetap ada di database.`)) {
    try {
      const res = await fetch(`http://localhost:5000/api/attendance/reset/${id}`, { 
        method: 'DELETE' 
      });
      const data = await res.json();
      
      if (res.ok) {
        alert(data.message);
        // Refresh data agar tampilan di tabel riwayat & rekap langsung kosong
        loadData();
        loadHistory();
      }
    } catch (err) {
      alert("Gagal mereset data riwayat");
    }
  }
};

const statusBadge = (s) => {
  const c = { 'Hadir': 'bg-success', 'Telat': 'bg-warning text-dark', 'Ijin': 'bg-info', 'Sakit': 'bg-secondary', 'Alpha': 'bg-danger' };
  return `badge ${c[s] || 'bg-light text-dark border'} px-3 py-2`;
};

onMounted(() => { 
  loadData(); 
  loadHistory(); 
});
</script>

<style scoped>
.fade-in { animation: fadeIn 0.4s ease-in; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style> 