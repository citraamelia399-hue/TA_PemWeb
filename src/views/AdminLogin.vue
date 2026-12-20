<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const nama = ref('Admin Utama')
const isSetupMode = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const loading = ref(false)

const handleSubmit = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  loading.value = true

  try {
    const endpoint = isSetupMode.value ? '/api/admin/setup' : '/api/admin/login'
    const payload = isSetupMode.value
      ? { nama: nama.value, email: email.value, password: password.value }
      : { email: email.value, password: password.value }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await res.json()

    if (!res.ok) {
      errorMsg.value = data.message || 'Terjadi kesalahan'
      return
    }

    if (isSetupMode.value) {
      successMsg.value = 'Admin berhasil dibuat! Silakan login.'
      isSetupMode.value = false
    } else {
      localStorage.setItem('admin_token', data.token)
      localStorage.setItem('admin_user', JSON.stringify(data.admin))
      router.push('/admin/dashboard')
    }
  } catch (err) {
    errorMsg.value = 'Gagal terhubung ke server'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <div class="max-w-md w-full bg-white rounded-xl shadow-md p-8">
      <h1 class="text-2xl font-bold text-center text-gray-800 mb-2">
        {{ isSetupMode ? 'Setup Admin Pertama' : 'Login Admin Arisan' }}
      </h1>
      <p class="text-sm text-center text-gray-500 mb-6">
        Kelola katalog barang, peserta, dan setoran mingguan
      </p>

      <div v-if="errorMsg" class="mb-4 p-3 rounded bg-red-50 text-red-600 text-sm">
        {{ errorMsg }}
      </div>
      <div v-if="successMsg" class="mb-4 p-3 rounded bg-green-50 text-green-600 text-sm">
        {{ successMsg }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="isSetupMode">
          <label class="block text-sm font-medium text-gray-700 mb-1">Nama Admin</label>
          <input
            v-model="nama"
            type="text"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="admin@arisan.com"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
        >
          {{ loading ? 'Memproses...' : isSetupMode ? 'Buat Akun Admin' : 'Masuk Dashboard' }}
        </button>
      </form>

      <div class="mt-6 text-center">
        <button
          type="button"
          @click="isSetupMode = !isSetupMode; errorMsg = ''; successMsg = ''"
          class="text-xs text-emerald-600 hover:underline"
        >
          {{ isSetupMode ? 'Sudah punya akun? Login di sini' : 'Belum ada akun admin di database? Buat Admin Pertama' }}
        </button>
      </div>
    </div>
  </div>
</template>
