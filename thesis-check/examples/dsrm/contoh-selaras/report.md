# Pemeriksaan Keselarasan DSRM: Contoh rekaan: model prediksi keterlambatan pengiriman

| | |
|---|---|
| Putusan | **Selaras** |
| Skor | 100 dari 100 |
| Jenis naskah | artikel |
| Simpul terpenuhi | 12 dari 12 |
| Sambungan utuh | 11 dari 11 |
| Klaim didukung bukti | 3 dari 3 |
| Jenis kontribusi | perbaikan: Solusi baru untuk masalah yang sudah dikenal |
| Titik masuk riset | berawal dari masalah |

## Langkah berikutnya

Naskah selaras. Lanjut ke penyuntingan akhir dan pengiriman.

## Skor per kriteria

| Kriteria | Skor | Bobot | Dasar bobot |
|---|---|---|---|
| K1. Masalah dan konteks | 100 | 1 | bawaan (setara) |
| K2. Keselarasan judul, masalah, tujuan, RQ, dan DSRM | 100 | 1 | bawaan (setara) |
| K3. State of the art dan research gap | 100 | 1 | bawaan (setara) |
| K4. Desain artefak | 100 | 1 | bawaan (setara) |
| K5. Implementasi dan demonstrasi | 100 | 1 | bawaan (setara) |
| K6. Evaluasi | 100 | 1 | bawaan (setara) |
| K7. Kontribusi | 100 | 1 | bawaan (setara) |
| K8. Struktur IMRAD dan konsistensi DSRM | 100 | 1 | bawaan (setara) |

## Perkiraan menurut Rubrik proposal tesis (R1 sampai R5)

Skor rubrik dihitung dari baris yang sama dengan skala alat ini (Terpenuhi 100, Sebagian 50, Tidak ada 0). Skala ini belum dikalibrasi ke skala penilai manusia, jadi jangan dibandingkan dengan batas lulus. Pakai untuk melihat rubrik mana yang paling lemah.

| Rubrik | Skor | Baris |
|---|---|---|
| R1. Memaparkan ide dan masalah | 100 | N1, N2, E1, N12, E11 |
| R2. Memberikan solusi | 100 | N6, N7, N8, E5, E6, N9, E7 |
| R3. Memberikan rekomendasi | 100 | N11, E9, E10 |
| R4. Menilai tujuan | 100 | N4, N5, E3, E4, N10, E8 |
| R5. Gap analysis | 100 | N3, E2 |

Dasar pemetaan: U26: rubrik yang dipakai ulasan pembimbing, 2026-12-03. Aspek formal (tata tulis, referensi, identitas pengusul) tidak dinilai di sini.

## K1. Masalah dan konteks

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N1 | Imperatif bisnis | Terpenuhi | "mencatat tingkat pengiriman tepat waktu 82% pada 2025, di bawah target perusahaan 92%" (Bab 1) |  |  |
| N2 | Masalah | Terpenuhi | "Data layanan pelanggan menunjukkan 61% dari 4.310 keluhan pada 2025 menyangkut keterlambatan yang tidak diberitahukan sebelumnya." (Bab 1) |  |  |
| E1 | Imperatif bisnis -> masalah | Terpenuhi | "petugas operasional baru mengetahui sebuah paket terlambat setelah batas waktu lewat" (Bab 1) |  |  |

## K2. Keselarasan judul, masalah, tujuan, RQ, dan DSRM

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N4 | Tujuan solusi | Terpenuhi | "O1. Memprediksi paket yang berisiko terlambat paling lambat 12 jam sebelum batas waktu, dengan F1 minimal 0,80." (Bab 1) |  |  |
| N5 | Pertanyaan riset | Terpenuhi | "RQ2. Seberapa akurat model itu dibanding aturan ambang yang kini dipakai?" (Bab 1) |  |  |
| N12 | Judul | Terpenuhi | "Model Prediksi Keterlambatan Pengiriman untuk Menurunkan Keluhan Pelanggan pada Perusahaan Logistik Regional: Pendekatan DSRM" (Judul) |  |  |
| E3 | Masalah -> tujuan | Terpenuhi | "O3. Menurunkan keluhan keterlambatan minimal 15% pada cabang yang memakai sistem." (Bab 1) |  |  |
| E4 | Tujuan <-> RQ <-> tahap DSRM | Terpenuhi | "RQ4. Apakah pemakaian sistem menurunkan keluhan keterlambatan? (O3; tahap evaluasi)" (Bab 1) |  |  |
| E11 | Judul <-> isi | Terpenuhi | "sistem peringatan dini dengan tiga komponen, yaitu pipa data harian, model prediksi (untuk O1), dan daftar paket berisiko di aplikasi operasional" (Bab 4) |  |  |

## K3. State of the art dan research gap

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N3 | SoTA dan gap | Terpenuhi | "Penelusuran dilakukan di Scopus dan Garuda dengan kata kunci ... dari 212 hasil, 14 penelitian lolos kriteria seleksi ... Di praktik, perusahaan memakai aturan ambang ... Gap: belum ada model dengan horizon 12 jam yang dievaluasi dampaknya pada keluhan dengan kelompok pembanding di perusahaan logistik regional." (Bab 2) |  |  |
| E2 | Gap -> tujuan | Terpenuhi | "Tahap 2, tujuan solusi: O1 sampai O3 diturunkan dari masalah dan dari gap di Bab 2." (Bab 3) |  |  |

## K4. Desain artefak

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N6 | Kebutuhan desain | Terpenuhi | "Kebutuhan analitik: prediktif, berupa klasifikasi terlambat atau tidak pada 12 jam sebelum batas waktu." (Bab 4) |  |  |
| N7 | Keputusan desain | Terpenuhi | "gradient boosting dipilih karena datanya tabular dan campuran numerik-kategorikal; regresi logistik dan jaringan LSTM dipertimbangkan" (Bab 4) |  |  |
| N8 | Artefak | Terpenuhi | "Artefak adalah sebuah instansiasi: sistem peringatan dini dengan tiga komponen" (Bab 4) |  |  |
| E5 | RQ -> kebutuhan -> keputusan desain | Terpenuhi | "regresi logistik kalah pada data validasi dan LSTM membutuhkan urutan pemindaian yang sering tidak lengkap" (Bab 4) |  |  |
| E6 | Tujuan -> artefak | Terpenuhi | "model prediksi (untuk O1), dan daftar paket berisiko di aplikasi operasional (untuk O2 dan O3)" (Bab 4) |  |  |

## K5. Implementasi dan demonstrasi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N9 | Demonstrasi | Terpenuhi | "Sistem dijalankan di cabang Semarang pada 3-30 Maret 2026 dengan 12 petugas operasional dan rata-rata 2.400 paket per hari." (Bab 5) |  |  |
| E7 | Artefak -> demonstrasi | Terpenuhi | "Setiap pagi petugas membuka daftar paket berisiko, lalu mengalihkan rute atau mengirim pemberitahuan kepada pelanggan." (Bab 5) |  |  |
| P1 | Kelayakan pelaksanaan | Tidak berlaku | artikel: hanya diperiksa pada proposal |  |  |

## K6. Evaluasi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N10 | Evaluasi | Terpenuhi | "model mencapai F1 0,84, sedangkan aturan ambang yang kini dipakai mencapai F1 0,58 ... Ancaman validitas: aturan ambang pembanding adalah aturan yang sudah dipakai perusahaan, bukan dibangun peneliti" (Bab 6) |  |  |
| E8 | Tujuan dan RQ -> evaluasi | Terpenuhi | "Dampak (RQ4, O3): selama 12 minggu, empat cabang yang memakai sistem dibandingkan dengan empat cabang pembanding yang dipilih acak" (Bab 6) |  |  |
| E9 | Evaluasi -> imperatif bisnis | Terpenuhi | "Tingkat pengiriman tepat waktu di cabang pemakai naik dari 82% menjadi 89%, masih di bawah target 92%." (Bab 6) |  |  |

## K7. Kontribusi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N11 | Kontribusi | Terpenuhi | "Kontribusi keilmuan: bukti bahwa horizon prediksi yang lebih panjang memberi waktu bertindak yang terukur dampaknya pada keluhan." (Bab 7) |  |  |
| E10 | Evaluasi -> klaim | Terpenuhi |  |  |  |

## K8. Struktur IMRAD dan konsistensi DSRM

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| L1 | Struktur pelaporan | Terpenuhi | "Kontribusi artefak: sistem peringatan dini keterlambatan dengan horizon 12 jam." (Bab 7) |  |  |
| L2 | Tahapan DSRM | Terpenuhi | "Tahap 4, demonstrasi: sistem dijalankan di cabang Semarang selama empat minggu." (Bab 3) |  |  |
| E12 | Evaluasi -> perbaikan artefak | Terpenuhi | "ambang risiko dinaikkan dari 0,5 menjadi 0,65 dan evaluasi dampak memakai versi ini" (Bab 6) |  |  |

## Klaim dan buktinya

| Klaim | Lokasi | Jenis | Bukti | Hasil | Dasar penilaian |
|---|---|---|---|---|---|
| "Sistem dapat dibangun dan dijalankan di lingkungan operasional" | Bab 8 | keberadaan | ada | Didukung | Demonstrasi empat minggu di cabang Semarang. |
| "modelnya lebih akurat daripada aturan ambang" | Bab 8 | kinerja | B2 | Didukung | F1 0,84 dibanding F1 0,58 untuk aturan ambang pada data uji yang sama. |
| "pemakaiannya menurunkan keluhan keterlambatan di cabang pemakai" | Bab 8 | dampak | B3 | Didukung | Empat cabang pemakai dibanding empat cabang pembanding yang dipilih acak, 12 minggu, di lingkungan nyata. |

Tingkat bukti: B0: pernyataan tanpa data; B1: terukur, tanpa pembanding; B2: terukur, dengan pembanding atau baseline; B3: terukur di lingkungan nyata, dengan desain yang memisahkan efek artefak (uji A/B, atau sebelum-sesudah dengan kelompok kontrol).

## Ringkasan menurut tujuh pedoman Hevner dkk. (2004)

| Pedoman | Baris | Status |
|---|---|---|
| 1. Desain sebagai artefak | N8 | N8 terpenuhi |
| 2. Relevansi masalah | N1, N2, E1 | N1 terpenuhi, N2 terpenuhi, E1 terpenuhi |
| 3. Evaluasi desain | N9, N10, E8 | N9 terpenuhi, N10 terpenuhi, E8 terpenuhi |
| 4. Kontribusi riset | N11, E10 | N11 terpenuhi, E10 terpenuhi |
| 5. Ketelitian riset (tercakup sebagian) | N3, N7, N10 | N3 terpenuhi, N7 terpenuhi, N10 terpenuhi |
| 6. Desain sebagai proses pencarian | N7, E12 | N7 terpenuhi, E12 terpenuhi |
| 7. Komunikasi riset (tercakup sebagian) | L1, L2, N12 | L1 terpenuhi, L2 terpenuhi, N12 terpenuhi |

## Batasan

- Ini bantuan telaah dari satu kali pemeriksaan, bukan penilaian yang tervalidasi terhadap penelaah manusia.
- Pemeriksa hanya membaca naskah. Kebaruan terhadap literatur di luar naskah dan kebenaran angka tidak diperiksa.
- Bobot bawaan setara. Ambang tingkat bukti per jenis klaim adalah keputusan desain alat ini.

Dibuat dengan thesis-check 0.2.2.
