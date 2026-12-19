import { sqliteTable, integer, text, uniqueIndex, check } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const admins = sqliteTable('admins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: text('created_at').notNull(),
})


export const peserta = sqliteTable('peserta', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull(),
  alamat: text('alamat').notNull(),
  noHp: text('no_hp'),
  paket: text('paket').notNull(),
  tanggalDaftar: text('tanggal_daftar').notNull(),
  status: text('status').notNull().default('Aktif'),
  createdAt: text('created_at').notNull(),
})
 

export const katalogBarang = sqliteTable('katalog_barang', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  namaBarang: text('nama_barang').notNull(),
  kategori: text('kategori').notNull(),
  harga: integer('harga').notNull(),
  satuan: text('satuan').notNull().default('paket'),
  stok: integer('stok').notNull().default(0),
  createdAt: text('created_at').notNull(),
})


export const pembayaran = sqliteTable(
  'pembayaran',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    pesertaId: integer('peserta_id')
      .notNull()
      .references(() => peserta.id),
    mingguKe: integer('minggu_ke').notNull(),
    tanggalBayar: text('tanggal_bayar'),
    jumlahBayar: integer('jumlah_bayar').notNull(),
    status: text('status').notNull().default('Belum Bayar'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    check(
      'cek_minggu_1_sampai_48',
      sql`${table.mingguKe} >= 1 AND ${table.mingguKe} <= 48`,
    ),
    uniqueIndex('unik_peserta_minggu').on(
      table.pesertaId,
      table.mingguKe,
    ),
  ],
)

