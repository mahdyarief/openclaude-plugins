# Prosedur Pencadangan Basis Data

SOP-014 · Versi 2.3 · Berlaku 1 Desember 2026 · Pemilik: Tim Infrastruktur

## Tujuan

Menjamin tersedianya salinan basis data produksi yang dapat dipulihkan dalam waktu kurang dari dua jam, tanpa menghentikan layanan lebih lama dari lima menit.

## Ruang Lingkup

Prosedur ini berlaku untuk basis data `sukamaju_prod` dan seluruh lingkungan staging yang memakai skema produksi.

## Langkah Pencadangan

1. Pastikan tidak ada migrasi skema yang sedang berjalan.
2. Catat waktu mulai pada log pemeliharaan.
3. Jalankan pencadangan penuh dengan perintah berikut:

```bash
pg_dump --format=custom \
  --file=/var/backups/sukamaju-$(date +%F).dump \
  sukamaju_prod
```

4. Pindahkan berkas ke penyimpanan objek di wilayah yang sama.
5. Periksa ukuran berkas dan cocokkan dengan log `pg_dump`.
6. Tandai pekerjaan selesai pada papan pemeliharaan.

> **Catatan** — Berkas cadangan memuat data pribadi pengguna. Jangan menyalinnya ke laptop pribadi atau melampirkannya ke tiket dukungan.

## Verifikasi

Pulihkan cadangan ke basis data sementara, lalu jalankan `SELECT count(*)` pada tiga tabel inti. Jumlah baris harus sama dengan produksi pada saat pencadangan.

## Pemulihan

Hentikan layanan, ganti basis data dengan hasil pemulihan, lalu jalankan pemeriksaan kesehatan. Bila pemeriksaan gagal, kembalikan ke basis data sebelumnya dan eskalasi ke penanggung jawab infrastruktur.
