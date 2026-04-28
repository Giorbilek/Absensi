<template>
  <div class="app-wrapper">
    
    <nav class="sidebar shadow">
      <div class="sidebar-header text-center">
        <h4 class="fw-bold text-white m-0">Edu-Center</h4>
        <small class="text-white opacity-75">School Dashboard</small>
      </div>

      <div class="nav-links mt-5 px-3">
        <button @click="currentView = 'dashboard'" 
          :class="['nav-item', currentView === 'dashboard' ? 'active' : '']">
          <i class="bi bi-grid-fill me-2"></i> Dashboard
        </button>
        <button @click="currentView = 'database'" 
          :class="['nav-item', currentView === 'database' ? 'active' : '']">
          <i class="bi bi-people-fill me-2"></i> Input Absensi
        </button>
        <button @click="currentView = 'recap'" 
          :class="['nav-item', currentView === 'recap' ? 'active' : '']">
          <i class="bi bi-file-earmark-bar-graph-fill me-2"></i> Rekap Total
        </button>
      </div>

      <div class="sidebar-footer">
        <small class="opacity-75 d-block text-white">Logged in as:</small>
        <strong class="text-white">Admin Utama</strong>
      </div>
    </nav>

    <main class="main-content">
      <div class="container-fluid p-4">
        <keep-alive>
          <component :is="components[currentView]" />
        </keep-alive>
      </div>
    </main>
    
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Dashboard from './components/Dashboard.vue';
import StudentDatabase from './components/StudentDatabase.vue';
import TotalRecap from './components/TotalRecap.vue';

const currentView = ref('dashboard');
const components = {
  dashboard: Dashboard,
  database: StudentDatabase,
  recap: TotalRecap
};
</script>

<style>
/* Reset Dasar */
body, html { margin: 0; padding: 0; background-color: #f8f9fa; font-family: 'Segoe UI', sans-serif; }

/* Sidebar Fixed */
.sidebar {
  width: 280px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  background: linear-gradient(135deg, #4318ff 0%, #9011ff 100%);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.sidebar-header { padding: 30px 20px; }

.nav-links { flex-grow: 1; }

.nav-item {
  width: 100%;
  padding: 15px 20px;
  margin-bottom: 8px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  text-align: left;
  border-radius: 12px;
  transition: all 0.3s;
  cursor: pointer;
}

.nav-item:hover { background: rgba(255, 255, 255, 0.1); color: white; }

.nav-item.active { background: white; color: #4318ff; font-weight: bold; }

.sidebar-footer { padding: 20px; background: rgba(0,0,0,0.1); text-align: center; }

/* Main Content Area */
.main-content {
  margin-left: 280px; /* SAMA DENGAN LEBAR SIDEBAR */
  width: calc(100% - 280px);
  min-height: 100vh;
}
</style>