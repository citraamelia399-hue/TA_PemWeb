<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const searchQuery = ref('')
const listPeserta = ref<any[]>([])
const listKatalog = ref<any[]>([])
const selectedPeserta = ref<any | null>(null)
const riwayatBayar = ref<any[]>([])
const loading = ref(false)

const loadInitialData = async () => {
  const [resPes, resKat] = await Promise.all([fetch('/api/peserta'), fetch('/api/katalog')])
  if (resPes.ok) listPeserta.value = (await resPes.json()).data || []
  if (resKat.ok) listKatalog.value = (await resKat.json()).data || []
}

const filteredPeserta = computed(() => {
  if (!searchQuery.value.trim()) return listPeserta.value
  return listPeserta.value.filter((p) =>
    p.nama.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const pilihPeserta = async (peserta: any) => {
  loading.value = true
  try {
    const res = await fetch(`/api/peserta/${peserta.id}`)
    if (res.ok) {
      const data = await res.json()
      selectedPeserta.value = data.peserta
      riwayatBayar.value = data.pembayaran || []
    }
  } finally {
    loading.value = false
  }
}

const ringkasanKeuangan = computed(() => {
  if (!selectedPeserta.value) return null

  const paketInfo = listKatalog.value.find(
    (k) => k.namaBarang.toLowerCase() === selectedPeserta.value.paket?.toLowerCase()
  )

  const tagihanMingguan = paketInfo ? Number(paketInfo.harga) : 0
  const totalTagihan48Minggu = tagihanMingguan * 48

  const totalTerkumpul = riwayatBayar.value.reduce(
    (sum, item) => sum + Number(item.jumlahBayar || 0),
    0
  )
  const jumlahMingguLunas = riwayatBayar.value.length

  const kewajibanBerjalan = tagihanMingguan * jumlahMingguLunas
  const sisaUangBerjalan = totalTerkumpul - kewajibanBerjalan
  const sisaKurangLunas = Math.max(totalTagihan48Minggu - totalTerkumpul, 0)

  return {
    tagihanMingguan,
    totalTagihan48Minggu,
    totalTerkumpul,
    sisaUangBerjalan,
    sisaKurangLunas,
    jumlahMingguLunas,
    isLunas: totalTagihan48Minggu > 0 && totalTerkumpul >= totalTagihan48Minggu && jumlahMingguLunas >= 48,
  }
})

const getStatusMinggu = (minggu: number) => {
  return riwayatBayar.value.find((b) => Number(b.mingguKe) === minggu)
}

onMounted(loadInitialData)
</script>

<template>
  <div class="min-h-screen bg-emerald-50/50">
    <header class="bg-emerald-700 text-white shadow">
      <div class="max-w-4xl mx-auto px-4 py-5 flex justify-between items-center">
        <div>
          <h1 class="text-xl font-bold">Arisan Sembako Mama</h1>
          <p class="text-xs text-emerald-100">Cek Progres Setoran & Tabungan 48 Minggu</p>
        </div>
        <router-link
          to="/admin/login"
          class="text-xs bg-emerald-800 hover:bg-emerald-900 px-3 py-1.5 rounded-lg transition"
        >
          Login Admin
        </router-link>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <!-- Kotak Pencarian Nama Peserta -->
      <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <label class="block text-sm font-bold text-gray-700 mb-2">
          Cari Nama Peserta Arisan
        </label>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Ketik nama Anda di sini..."
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        <div class="mt-4">
          <p class="text-xs text-gray-500 mb-2">
            Pilih nama Anda untuk melihat rincian ({{ filteredPeserta.length }} peserta):
          </p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="p in filteredPeserta"
              :key="p.id"
              @click="pilihPeserta(p)"
              :class="[
                'px-3 py-1.5 rounded-lg text-sm font-medium border transition',
                selectedPeserta?.id === p.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50'
              ]"
            >
              {{ p.nama }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" class="text-center py-8 text-gray-500 text-sm">
        Memuat data peserta...
      </div>

      <!-- Detail Peserta Terpilih -->
      <div v-else-if="selectedPeserta && ringkasanKeuangan" class="space-y-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex flex-wrap justify-between items-start gap-4 border-b pb-4">
            <div>
              <h2 class="text-xl font-bold text-gray-800">{{ selectedPeserta.nama }}</h2>
              <p class="text-sm text-gray-500">{{ selectedPeserta.alamat }}</p>
              <p class="mt-2 inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded">
                Paket: {{ selectedPeserta.paket }}
              </p>
            </div>
            <span
              :class="[
                'px-3 py-1 rounded-full text-xs font-bold',
                ringkasanKeuangan.isLunas
                  ? 'bg-green-100 text-green-700'
                  : 'bg-amber-100 text-amber-700'
              ]"
            >
              {{ ringkasanKeuangan.isLunas ? 'LUNAS' : 'AKTIF BERJALAN' }}
            </span>
          </div>

          <!-- Ringkasan 4 Angka Keuangan -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div class="p-3 bg-gray-50 rounded-lg">
              <p class="text-xs text-gray-500">Tagihan / Minggu</p>
              <p class="text-base font-bold text-gray-800">
                Rp {{ ringkasanKeuangan.tagihanMingguan.toLocaleString('id-ID') }}
              </p>
              <p class="text-[10px] text-gray-400">
                Total 48 Mgg: Rp {{ ringkasanKeuangan.totalTagihan48Minggu.toLocaleString('id-ID') }}
              </p>
            </div>

            <div class="p-3 bg-emerald-50 rounded-lg">
              <p class="text-xs text-emerald-700">Total Titipan Masuk</p>
              <p class="text-base font-bold text-emerald-700">
                Rp {{ ringkasanKeuangan.totalTerkumpul.toLocaleString('id-ID') }}
              </p>
              <p class="text-[10px] text-emerald-600">
                Dari {{ ringkasanKeuangan.jumlahMingguLunas }} minggu bayar
              </p>
            </div>

            <div class="p-3 bg-blue-50 rounded-lg">
              <p class="text-xs text-blue-700">Sisa Uang (Kembalian)</p>
              <p class="text-base font-bold text-blue-700">
                Rp {{ ringkasanKeuangan.sisaUangBerjalan.toLocaleString('id-ID') }}
              </p>
              <p class="text-[10px] text-blue-600">
                Selisih titipan - tagihan berjalan
              </p>
            </div>

            <div class="p-3 bg-rose-50 rounded-lg">
              <p class="text-xs text-rose-700">Sisa Kekurangan 48 Mgg</p>
              <p class="text-base font-bold text-rose-700">
                Rp {{ ringkasanKeuangan.sisaKurangLunas.toLocaleString('id-ID') }}
              </p>
              <p class="text-[10px] text-rose-600">
                Target lunas 48 minggu
              </p>
            </div>
          </div>
        </div>

        <!-- Kalender / Grid Pembayaran Minggu 1 - 48 -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-base font-bold text-gray-800">
              Kartu Setoran Minggu 1 – 48
            </h3>
            <span class="text-xs font-semibold text-emerald-700">
              Terbayar: {{ ringkasanKeuangan.jumlahMingguLunas }} / 48 Minggu
            </span>
          </div>

          <div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            <div
              v-for="minggu in 48"
              :key="minggu"
              :class="[
                'p-2 rounded-lg border text-center text-xs transition',
                getStatusMinggu(minggu)
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-gray-50 text-gray-400 border-gray-200'
              ]"
            >
              <div class="font-bold">M-{{ minggu }}</div>
              <div class="text-[10px] mt-0.5">
                {{
                  getStatusMinggu(minggu)
                    ? 'Rp ' + Number(getStatusMinggu(minggu).jumlahBayar).toLocaleString('id-ID')
                    : 'Belum'
                }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
