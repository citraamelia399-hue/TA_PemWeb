CREATE TABLE `admins` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama` text NOT NULL,
	`email` text NOT NULL,
	`password` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admins_email_unique` ON `admins` (`email`);--> statement-breakpoint
CREATE TABLE `katalog_barang` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama_barang` text NOT NULL,
	`kategori` text NOT NULL,
	`harga` integer NOT NULL,
	`satuan` text DEFAULT 'paket' NOT NULL,
	`stok` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pembayaran` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`peserta_id` integer NOT NULL,
	`minggu_ke` integer NOT NULL,
	`tanggal_bayar` text,
	`jumlah_bayar` integer NOT NULL,
	`status` text DEFAULT 'Belum Bayar' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`peserta_id`) REFERENCES `peserta`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "cek_minggu_1_sampai_48" CHECK("pembayaran"."minggu_ke" >= 1 AND "pembayaran"."minggu_ke" <= 48)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unik_peserta_minggu` ON `pembayaran` (`peserta_id`,`minggu_ke`);--> statement-breakpoint
CREATE TABLE `peserta` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama` text NOT NULL,
	`alamat` text NOT NULL,
	`no_hp` text,
	`paket` text NOT NULL,
	`tanggal_daftar` text NOT NULL,
	`status` text DEFAULT 'Aktif' NOT NULL,
	`created_at` text NOT NULL
);
