# Verifikasi visual

Samakan state, data, scroll, viewport, skala dan tema. Tunggu font dan gambar selesai dimuat. Stabilkan animasi.
Untuk PNG 1× gunakan DPR 1. Jika dimensi tidak sama, telusuri penyebabnya sebelum membandingkan piksel. Jangan meregangkan gambar.
Simpan reference.png, actual.png dan diff.png di luar snapshot per board dan state. Laporkan jumlah piksel berbeda, total piksel, toleransi dan area terdampak. Bedakan pergeseran layout dari perbedaan rasterisasi.
Perbaiki dari geometri induk ke detail anak dan ulangi pengukuran. Jangan mengklaim identik tanpa hasil pengukuran selisih nol pada toleransi nol.

Gunakan report.json untuk mencari kotak selisih (kiri, atas, kanan eksklusif, bawah eksklusif). Baca comparison.png dari kiri ke kanan untuk referensi, aktual dan selisih. Periksa computed style, ukuran DOM dan font yang benar-benar dimuat. Uji mulai dari toleransi nol. Bila ada toleransi, sebutkan nilainya dan laporkan juga maxChannelDelta. Periksa kontrol interaktif secara terpisah.
