<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const adminName = ref('Admin')
const activeTab = ref<'katalog' | 'peserta' | 'pembayaran'>('katalog')
const notif = ref('')

const listKatalog = ref<any[]>([])
const listPeserta = ref<any[]>([])
const riwayatBayar = ref<any[]>([])

const formKatalog = ref({ namaBarang: '', kategori: 'Sembako', harga: '', satuan: 'paket', stok: 10 })
const formPeserta = ref({ nama: '', alamat: '', noHp: '', paket: '' })
const formBayar = ref({ pesertaId: '', mingguKe: 1, jumlahBayar: '' })

const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
})

const showNotif = (msg: string) => {
  notif.value = msg
  setTimeout(() => (notif.value = ''), 3000)
}

const fetchData = async () => {
  const [resKat, resPes] = await Promise.all([fetch('/api/katalog'), fetch('/api/peserta')])
  if (resKat.ok) listKatalog.value = (await resKat.json()).data || []
  if (resPes.ok) listPeserta.value = (await resPes.json()).data || []
}

const tambahKatalog = async () => {
  const res = await fetch('/api/katalog', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(formKatalog.value),
  })
  if (res.ok) {
    showNotif('Barang berhasil ditambahkan!')
    formKatalog.value = { namaBarang: '', kategori: 'Sembako', harga: '', satuan: 'paket', stok: 10 }
    fetchData()
  }
}

const tambahPeserta = async () => {
  const res = await fetch('/api/peserta', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(formPeserta.value),
  })
  if (res.ok) {
    showNotif('Peserta berhasil ditambahkan!')
    formPeserta.value = { nama: '', alamat: '', noHp: '', paket: '' }
    fetchData()
  }
}

const loadRiwayat = async (pesertaId: string) => {
  if (!pesertaId) return
  const res = await fetch(`/api/peserta/${pesertaId}`)
  if (res.ok) {
    const data = await res.json()
    riwayatBayar.value = data.pembayaran || []
  }
}

const catatPembayaran = async () => {
  const res = await fetch('/api/pembayaran', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(formBayar.value),
  })
  if (res.ok) {
    showNotif('Setoran mingguan berhasil dicatat!')
    loadRiwayat(formBayar.value.pesertaId)
    formBayar.value.mingguKe = Number(formBayar.value.mingguKe) + 1
  }
}

const handleLogout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user')
  router.push('/admin/login')
}

onMounted(() => {
  const userStr = localStorage.getItem('admin_user')
  if (userStr) {
    try {
      adminName.value = JSON.parse(userStr).nama
    } catch {}
  }
  fetchData()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-emerald-700 text-white shadow">
      <div class="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
        <div>
          <h1 class="text-lg font-bold">Dashboard Admin Arisan</h1>
          <p class="text-xs text-emerald-100">Halo, {{ adminName }}</p>
        </div>
        <button @click="handleLogout" class="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 rounded text-sm">
          Keluar
        </button>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-6">
      <div v-if="notif" class="mb-4 p-3 rounded-lg bg-emerald-100 text-emerald-800 text-sm font-medium">
        {{ notif }}
      </div>

      <div class="flex gap-2 border-b border-gray-200 mb-6">
        <button
          @click="activeTab = 'katalog'"
          :class="['px-4 py-2 font-medium text-sm rounded-t-lg', activeTab === 'katalog' ? 'bg-white text-emerald-700 border border-b-white' : 'text-gray-600']"
        >
          1. Katalog Barang
        </button>
        <button
          @click="activeTab = 'peserta'"
          :class="['px-4 py-2 font-medium text-sm rounded-t-lg', activeTab === 'peserta' ? 'bg-white text-emerald-700 border border-b-white' : 'text-gray-600']"
        >
          2. Data Peserta
        </button>
        <button
          @click="activeTab = 'pembayaran'"
          :class="['px-4 py-2 font-medium text-sm rounded-t-lg', activeTab === 'pembayaran' ? 'bg-white text-emerald-700 border border-b-white' : 'text-gray-600']"
        >
          3. Setoran Mingguan
        </button>
      </div>

      <!-- TAB 1: KATALOG BARANG -->
      <div v-if="activeTab === 'katalog'" class="space-y-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border">
          <h2 class="text-base font-bold mb-4">Tambah Katalog Barang / Paket</h2>
          <form @submit.prevent="tambahKatalog" class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input v-model="formKatalog.namaBarang" placeholder="Nama Paket / Barang" required class="border p-2 rounded" />
            <input v-model="formKatalog.kategori" placeholder="Kategori (mis. Sembako)" required class="border p-2 rounded" />
            <input v-model="formKatalog.harga" type="number" placeholder="Harga / Target Total (Rp)" required class="border p-2 rounded" />
            <button type="submit" class="md:col-span-3 bg-emerald-600 text-white py-2 rounded font-semibold hover:bg-emerald-700">
              Simpan Barang
            </button>
          </form>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border">
          <h3 class="text-base font-bold mb-3">Daftar Katalog ({{ listKatalog.length }})</h3>
          <table class="w-full text-sm text-left border-collapse">
            <thead>
              <tr class="border-b bg-gray-50">
                <th class="p-2">Nama Barang</th>
                <th class="p-2">Kategori</th>
                <th class="p-2">Harga</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in listKatalog" :key="item.id" class="border-b">
                <td class="p-2 font-medium">{{ item.namaBarang }}</td>
                <td class="p-2">{{ item.kategori }}</td>
                <td class="p-2">Rp {{ Number(item.harga).toLocaleString('id-ID') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 2: DATA PESERTA -->
      <div v-if="activeTab === 'peserta'" class="space-y-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border">
          <h2 class="text-base font-bold mb-4">Tambah Peserta Baru</h2>
          <form @submit.prevent="tambahPeserta" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input v-model="formPeserta.nama" placeholder="Nama Peserta" required class="border p-2 rounded" />
            <input v-model="formPeserta.alamat" placeholder="Alamat" required class="border p-2 rounded" />
            <input v-model="formPeserta.noHp" placeholder="No. HP / WA" class="border p-2 rounded" />
            <select v-model="formPeserta.paket" required class="border p-2 rounded">
              <option value="" disabled>-- Pilih Paket Barang --</option>
              <option v-for="k in listKatalog" :key="k.id" :value="k.namaBarang">
                {{ k.namaBarang }} (Rp {{ Number(k.harga).toLocaleString('id-ID') }})
              </option>
            </select>
            <button type="submit" class="md:col-span-2 bg-emerald-600 text-white py-2 rounded font-semibold hover:bg-emerald-700">
              Daftarkan Peserta
            </button>
          </form>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border">
          <h3 class="text-base font-bold mb-3">Daftar Peserta ({{ listPeserta.length }})</h3>
          <table class="w-full text-sm text-left border-collapse">
            <thead>
              <tr class="border-b bg-gray-50">
                <th class="p-2">Nama</th>
                <th class="p-2">Alamat</th>
                <th class="p-2">Paket Dipilih</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in listPeserta" :key="p.id" class="border-b">
                <td class="p-2 font-medium">{{ p.nama }}</td>
                <td class="p-2">{{ p.alamat }}</td>
                <td class="p-2">{{ p.paket }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 3: SETORAN MINGGUAN -->
      <div v-if="activeTab === 'pembayaran'" class="space-y-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border">
          <h2 class="text-base font-bold mb-4">Catat Setoran Mingguan (Minggu 1–48)</h2>
          <form @submit.prevent="catatPembayaran" class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              v-model="formBayar.pesertaId"
              @change="loadRiwayat(formBayar.pesertaId)"
              required
              class="border p-2 rounded"
            >
              <option value="" disabled>-- Pilih Peserta --</option>
              <option v-for="p in listPeserta" :key="p.id" :value="p.id">{{ p.nama }} ({{ p.paket }})</option>
            </select>
            <input
              v-model="formBayar.mingguKe"
              type="number"
              min="1"
              max="48"
              placeholder="Minggu Ke (1-48)"
              required
              class="border p-2 rounded"
            />
            <input
              v-model="formBayar.jumlahBayar"
              type="number"
              placeholder="Nominal Setoran (Rp)"
              required
              class="border p-2 rounded"
            />
            <button type="submit" class="md:col-span-3 bg-emerald-600 text-white py-2 rounded font-semibold hover:bg-emerald-700">
              Simpan Setoran
            </button>
          </form>
        </div>

        <div v-if="formBayar.pesertaId" class="bg-white p-6 rounded-xl shadow-sm border">
          <h3 class="text-base font-bold mb-3">Riwayat Setoran Peserta Terpilih</h3>
          <table class="w-full text-sm text-left border-collapse">
            <thead>
              <tr class="border-b bg-gray-50">
                <th class="p-2">Minggu Ke</th>
                <th class="p-2">Tanggal Bayar</th>
                <th class="p-2">Nominal</th>
                <th class="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in riwayatBayar" :key="b.id" class="border-b">
                <td class="p-2 font-medium">Minggu {{ b.mingguKe }}</td>
                <td class="p-2">{{ b.tanggalBayar }}</td>
                <td class="p-2">Rp {{ Number(b.jumlahBayar).toLocaleString('id-ID') }}</td>
                <td class="p-2 text-emerald-600 font-semibold">{{ b.status }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>
