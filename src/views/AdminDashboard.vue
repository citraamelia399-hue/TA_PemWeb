<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const adminName = ref('Admin')
const activeTab = ref<'katalog' | 'peserta' | 'pembayaran'>('katalog')

onMounted(() => {
  const userStr = localStorage.getItem('admin_user')
  if (userStr) {
    try {
      adminName.value = JSON.parse(userStr).nama
    } catch {}
  }
})

const handleLogout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user')
  router.push('/admin/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar Atas -->
    <header class="bg-emerald-700 text-white shadow">
      <div class="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
        <div>
          <h1 class="text-lg font-bold">Dashboard Admin Arisan</h1>
          <p class="text-xs text-emerald-100">Halo, {{ adminName }}</p>
        </div>
        <button
          @click="handleLogout"
          class="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 rounded text-sm font-medium transition"
        >
          Keluar
        </button>
      </div>
    </header>

    <!-- Menu Navigasi Tab -->
    <main class="max-w-5xl mx-auto px-4 py-6">
      <div class="flex gap-2 border-b border-gray-200 mb-6">
        <button
          @click="activeTab = 'katalog'"
          :class="[
            'px-4 py-2 font-medium text-sm rounded-t-lg transition',
            activeTab === 'katalog'
              ? 'bg-white text-emerald-700 border border-b-white border-gray-200'
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          1. Katalog Barang
        </button>
        <button
          @click="activeTab = 'peserta'"
          :class="[
            'px-4 py-2 font-medium text-sm rounded-t-lg transition',
            activeTab === 'peserta'
              ? 'bg-white text-emerald-700 border border-b-white border-gray-200'
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          2. Data Peserta
        </button>
        <button
          @click="activeTab = 'pembayaran'"
          :class="[
            'px-4 py-2 font-medium text-sm rounded-t-lg transition',
            activeTab === 'pembayaran'
              ? 'bg-white text-emerald-700 border border-b-white border-gray-200'
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          3. Setoran Mingguan
        </button>
      </div>

      <!-- Konten Tab Sementara -->
      <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div v-if="activeTab === 'katalog'">
          <h2 class="text-lg font-semibold text-gray-800">Kelola Katalog Barang</h2>
          <p class="text-sm text-gray-500 mt-1">Siap diisi form tambah & daftar barang di Langkah 2.</p>
        </div>

        <div v-if="activeTab === 'peserta'">
          <h2 class="text-lg font-semibold text-gray-800">Kelola Data Peserta</h2>
          <p class="text-sm text-gray-500 mt-1">Siap diisi form pendaftaran & daftar peserta di Langkah 3.</p>
        </div>

        <div v-if="activeTab === 'pembayaran'">
          <h2 class="text-lg font-semibold text-gray-800">Catat Setoran Mingguan (1–48)</h2>
          <p class="text-sm text-gray-500 mt-1">Siap diisi form pencatatan pembayaran di Langkah 4.</p>
        </div>
      </div>
    </main>
  </div>
</template>
