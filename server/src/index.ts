/// <reference types="../../worker-configuration.d.ts" />
import { Hono } from 'hono'
import { drizzle } from 'drizzle-orm/d1'
import { eq, like, and } from 'drizzle-orm'
import { admins, peserta, katalogBarang, pembayaran } from './db/schema'

type Bindings = {
  arisan_sembako_mama: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// Cek status API
app.get('/api/hello', (c) => {
  return c.json({ status: 'ok', message: 'REST API Arisan Sembako Aktif!' })
})

// ==========================================
// 1. AUTENTIKASI ADMIN (Progres 2 - Poin 8)
// ==========================================

app.post('/api/admin/setup', async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const existing = await db.select().from(admins).limit(1)
  if (existing.length > 0) {
    return c.json({ message: 'Admin sudah terdaftar' }, 400)
  }

  const body = await c.req.json()
  const result = await db.insert(admins).values({
    nama: body.nama || 'Admin Utama',
    email: body.email,
    password: body.password,
    createdAt: new Date().toISOString(),
  }).returning()

  return c.json({ message: 'Admin berhasil dibuat', data: result[0] })
})

app.post('/api/admin/login', async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const { email, password } = await c.req.json()

  const found = await db
    .select()
    .from(admins)
    .where(and(eq(admins.email, email), eq(admins.password, password)))
    .limit(1)

  if (found.length === 0) {
    return c.json({ success: false, message: 'Email atau password salah' }, 401)
  }

  const token = btoa(`${found[0].id}:${found[0].email}`)
  return c.json({
    success: true,
    token,
    admin: { id: found[0].id, nama: found[0].nama, email: found[0].email },
  })
})

const authAdmin = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ message: 'Akses ditolak: Silakan login sebagai Admin' }, 401)
  }
  await next()
}

// ==========================================
// 2. REST API KATALOG BARANG
// ==========================================

app.get('/api/katalog', async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const data = await db.select().from(katalogBarang)
  return c.json({ data })
})

app.post('/api/katalog', authAdmin, async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const body = await c.req.json()
  const result = await db.insert(katalogBarang).values({
    namaBarang: body.namaBarang,
    kategori: body.kategori,
    harga: Number(body.harga),
    satuan: body.satuan || 'paket',
    stok: Number(body.stok || 0),
    createdAt: new Date().toISOString(),
  }).returning()

  return c.json({ message: 'Barang ditambahkan', data: result[0] }, 201)
})

// ==========================================
// 3. REST API PESERTA
// ==========================================

app.get('/api/peserta', async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const namaQuery = c.req.query('nama')

  const data = namaQuery
    ? await db.select().from(peserta).where(like(peserta.nama, `%${namaQuery}%`))
    : await db.select().from(peserta)

  return c.json({ data })
})

app.get('/api/peserta/:id', async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const id = Number(c.req.param('id'))

  const detail = await db.select().from(peserta).where(eq(peserta.id, id)).limit(1)
  if (detail.length === 0) {
    return c.json({ message: 'Peserta tidak ditemukan' }, 404)
  }

  const riwayat = await db.select().from(pembayaran).where(eq(pembayaran.pesertaId, id))
  return c.json({ peserta: detail[0], pembayaran: riwayat })
})

app.post('/api/peserta', authAdmin, async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const body = await c.req.json()
  const result = await db.insert(peserta).values({
    nama: body.nama,
    alamat: body.alamat,
    noHp: body.noHp || '-',
    paket: body.paket,
    tanggalDaftar: body.tanggalDaftar || new Date().toISOString().split('T')[0],
    status: 'Aktif',
    createdAt: new Date().toISOString(),
  }).returning()

  return c.json({ message: 'Peserta ditambahkan', data: result[0] }, 201)
})

// ==========================================
// 4. REST API PEMBAYARAN 48 MINGGU
// ==========================================

app.post('/api/pembayaran', authAdmin, async (c) => {
  const db = drizzle(c.env.arisan_sembako_mama)
  const body = await c.req.json()

  const result = await db.insert(pembayaran).values({
    pesertaId: Number(body.pesertaId),
    mingguKe: Number(body.mingguKe),
    tanggalBayar: body.tanggalBayar || new Date().toISOString().split('T')[0],
    jumlahBayar: Number(body.jumlahBayar),
    status: 'Lunas',
    createdAt: new Date().toISOString(),
  }).returning()

  return c.json({ message: 'Pembayaran berhasil dicatat', data: result[0] }, 201)
})

export default app
