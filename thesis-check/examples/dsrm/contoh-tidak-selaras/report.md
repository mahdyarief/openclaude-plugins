# Pemeriksaan Keselarasan DSRM: Contoh rekaan: deep learning untuk klasifikasi keluhan pelanggan

| | |
|---|---|
| Putusan | **Tidak selaras** |
| Skor | 20 dari 100 |
| Jenis naskah | artikel |
| Simpul terpenuhi | 0 dari 12 |
| Sambungan utuh | 1 dari 11 |
| Klaim didukung bukti | 0 dari 3 |
| Jenis kontribusi | tidak_dinyatakan: Naskah tidak menyatakan apa yang baru |
| Titik masuk riset | berawal dari metode (deep learning) |

Sambungan inti putus (E8), sehingga putusannya "Tidak selaras" berapa pun skornya.

Naskah tidak menyatakan apa yang baru dari solusi atau konteksnya (desain rutin), sehingga kontribusi tidak dapat berstatus 'Terpenuhi'.

## Langkah berikutnya

Jangan lanjut ke penulisan hasil atau pengiriman. Kembali ke tahap 1 (Identifikasi masalah dan motivasi), tahap paling awal yang bermasalah, lalu kerjakan tahap berikutnya secara berurutan karena tiap tahap bergantung pada tahap sebelumnya. Periksa ulang setelah perbaikan.

## Perbaikan yang paling berpengaruh

1. **Tujuan dan RQ -> evaluasi** (E8): Tetapkan tujuan dan RQ, lalu beri tiap tujuan satu metrik dan tiap RQ satu hasil.
2. **Imperatif bisnis** (N1): Sebut organisasi yang diteliti dan KPI-nya, misalnya waktu penyelesaian keluhan saat ini dan targetnya.
3. **Imperatif bisnis -> masalah** (E1): Turunkan masalah dari KPI organisasi.

## Skor per kriteria

| Kriteria | Skor | Bobot | Dasar bobot |
|---|---|---|---|
| K1. Masalah dan konteks | 17 | 1 | bawaan (setara) |
| K2. Keselarasan judul, masalah, tujuan, RQ, dan DSRM | 25 | 1 | bawaan (setara) |
| K3. State of the art dan research gap | 25 | 1 | bawaan (setara) |
| K4. Desain artefak | 30 | 1 | bawaan (setara) |
| K5. Implementasi dan demonstrasi | 0 | 1 | bawaan (setara) |
| K6. Evaluasi | 17 | 1 | bawaan (setara) |
| K7. Kontribusi | 0 | 1 | bawaan (setara) |
| K8. Struktur IMRAD dan konsistensi DSRM | 50 | 1 | bawaan (setara) |

## Perkiraan menurut Rubrik proposal tesis (R1 sampai R5)

Skor rubrik dihitung dari baris yang sama dengan skala alat ini (Terpenuhi 100, Sebagian 50, Tidak ada 0). Skala ini belum dikalibrasi ke skala penilai manusia, jadi jangan dibandingkan dengan batas lulus. Pakai untuk melihat rubrik mana yang paling lemah.

| Rubrik | Skor | Baris |
|---|---|---|
| R1. Memaparkan ide dan masalah | 40 | N1, N2, E1, N12, E11 |
| R2. Memberikan solusi | 21 | N6, N7, N8, E5, E6, N9, E7 |
| R3. Memberikan rekomendasi | 0 | N11, E9, E10 |
| R4. Menilai tujuan | 8 | N4, N5, E3, E4, N10, E8 |
| R5. Gap analysis | 25 | N3, E2 |

Dasar pemetaan: U26: rubrik yang dipakai ulasan pembimbing, 2026-12-03. Aspek formal (tata tulis, referensi, identitas pengusul) tidak dinilai di sini.

## Rencana perbaikan per tahap DSRM

Kerjakan dari atas ke bawah.

### Tahap 1. Identifikasi masalah dan motivasi

- Masalah dan konteks: Kumpulkan KPI, nilai awal, target, dan bukti masalah dari organisasi yang diteliti (data, observasi, atau wawancara).

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N1 | Imperatif bisnis | Tidak ada | Sebut organisasi yang diteliti dan KPI-nya, misalnya waktu penyelesaian keluhan saat ini dan targetnya. |
| N2 | Masalah | Sebagian | Spesifikkan masalahnya dan sertakan data yang menunjukkannya. |
| E1 | Imperatif bisnis -> masalah | Tidak ada | Turunkan masalah dari KPI organisasi. |

### Tahap 2. Tujuan solusi

- State of the art dan research gap: Lakukan telaah literatur sistematis, susun tabel perbandingan penelitian terdahulu, lalu rumuskan gap. Skill slr di plugin ini memandu protokol, log pencarian, dan diagram PRISMA.
- Keselarasan judul, masalah, tujuan, RQ, dan DSRM: Tulis ulang tujuan dan RQ dari masalah dan gap, lalu buat tabel RQ, tujuan, dan tahap DSRM yang menjawabnya.

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N3 | SoTA dan gap | Sebagian | Bandingkan penelitian terdahulu dan nyatakan gap yang ditutup. |
| E2 | Gap -> tujuan | Tidak ada | Nyatakan gap, lalu tujuan yang menutupnya. |
| N4 | Tujuan solusi | Tidak ada | Tulis tujuan bernomor yang terukur. |
| N5 | Pertanyaan riset | Tidak ada | Tulis RQ bernomor yang spesifik. |
| N12 | Judul | Sebagian | Sebut masalah yang diselesaikan, artefak yang dihasilkan, dan organisasi atau sektornya. |
| E3 | Masalah -> tujuan | Tidak ada | Turunkan tujuan dari masalah. |
| E4 | Tujuan <-> RQ <-> tahap DSRM | Tidak ada | Buat tabel RQ, tujuan, dan tahap DSRM. |

### Tahap 3. Desain dan pengembangan

- Desain artefak: Turunkan kebutuhan dari RQ, catat alasan tiap keputusan desain, dan lengkapi arsitektur artefak.

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N6 | Kebutuhan desain | Sebagian | Sebut sumber, jumlah, dan mutu data, serta pertanyaan analitik yang ingin dijawab. |
| N7 | Keputusan desain | Sebagian | Jelaskan mengapa BERT dipilih dibanding CNN dan LSTM yang disebut di Bab 2. |
| N8 | Artefak | Sebagian | Jelaskan artefak sebagai sistem: dari masuknya keluhan sampai hasil klasifikasi dipakai. |
| E5 | RQ -> kebutuhan -> keputusan desain | Tidak ada | Tunjukkan kebutuhan yang dijawab pilihan model. |
| E6 | Tujuan -> artefak | Tidak ada | Petakan tiap tujuan ke komponen artefak. |

### Tahap 4. Demonstrasi

- Implementasi dan demonstrasi: Jalankan artefak pada satu kasus nyata dan dokumentasikan konteks, data, dan skenarionya. Untuk proposal: pastikan akses data, izin atau etik, dan jadwal sebelum pilot.

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N9 | Demonstrasi | Tidak ada | Jalankan artefak pada satu kasus nyata dan jelaskan skenarionya. |
| E7 | Artefak -> demonstrasi | Tidak ada | Demonstrasikan artefak dalam konteks masalah. |

### Tahap 5. Evaluasi

- Evaluasi: Beri tiap tujuan satu metrik dengan pembanding, dan pastikan tiap RQ dijawab oleh satu hasil.

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N10 | Evaluasi | Sebagian | Tambahkan baseline, metrik lain, dan penjelasan data uji. |
| E8 | Tujuan dan RQ -> evaluasi | Tidak ada | Tetapkan tujuan dan RQ, lalu beri tiap tujuan satu metrik dan tiap RQ satu hasil. |
| E9 | Evaluasi -> imperatif bisnis | Tidak ada | Ukur dampak pada KPI yang ditetapkan di awal. |

### Tahap 6. Komunikasi

- Kontribusi: Lunakkan klaim yang melebihi bukti atau tambah buktinya, lalu nyatakan kontribusi artefak, keilmuan, dan praktik secara terpisah.
- Struktur IMRAD dan konsistensi DSRM: Susun ulang naskah mengikuti pemetaan IMRAD ke DSRM dan jelaskan apa yang dikerjakan di tiap tahap.

| ID | Yang diperbaiki | Status | Perbaikan |
|---|---|---|---|
| N11 | Kontribusi | Tidak ada | Nyatakan kontribusi artefak, keilmuan SI, dan praktik. |
| E10 | Evaluasi -> klaim | Tidak ada | Lihat tabel klaim |
| L1 | Struktur pelaporan | Sebagian | Isi tiap bagian sesuai pemetaan IMRAD ke DSRM dan tambahkan pembahasan. |
| L2 | Tahapan DSRM | Sebagian | Jelaskan keenam tahap dan apa yang dikerjakan di tiap tahap. |

## K1. Masalah dan konteks

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N1 | Imperatif bisnis | Tidak ada |  | Tidak ada organisasi, KPI, nilai awal, atau target. | Sebut organisasi yang diteliti dan KPI-nya, misalnya waktu penyelesaian keluhan saat ini dan targetnya. |
| N2 | Masalah | Sebagian | "Keluhan pelanggan semakin banyak dan perlu ditangani dengan lebih baik." (Bab 1) | Masalah umum, tanpa bukti awal. | Spesifikkan masalahnya dan sertakan data yang menunjukkannya. |
| E1 | Imperatif bisnis -> masalah | Tidak ada |  | Tidak ada KPI untuk menurunkan masalah. | Turunkan masalah dari KPI organisasi. |

## K2. Keselarasan judul, masalah, tujuan, RQ, dan DSRM

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N4 | Tujuan solusi | Tidak ada |  | Tidak ada tujuan solusi. | Tulis tujuan bernomor yang terukur. |
| N5 | Pertanyaan riset | Tidak ada |  | Tidak ada pertanyaan riset. | Tulis RQ bernomor yang spesifik. |
| N12 | Judul | Sebagian | "Penerapan Deep Learning untuk Klasifikasi Keluhan Pelanggan" (Judul) | Judul menyebut metode dan tugasnya, tetapi tidak menyebut masalah, artefak, dan konteks. | Sebut masalah yang diselesaikan, artefak yang dihasilkan, dan organisasi atau sektornya. |
| E3 | Masalah -> tujuan | Tidak ada |  | Tanpa tujuan, tidak ada yang menjawab masalah. | Turunkan tujuan dari masalah. |
| E4 | Tujuan <-> RQ <-> tahap DSRM | Tidak ada |  | Tanpa RQ dan tujuan, tidak ada pemetaan ke tahap DSRM. | Buat tabel RQ, tujuan, dan tahap DSRM. |
| E11 | Judul <-> isi | Terpenuhi | "Model BERT dilatih selama lima epoch." (Bab 3) |  |  |

## K3. State of the art dan research gap

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N3 | SoTA dan gap | Sebagian | "Penelitian A (2021) menggunakan CNN untuk klasifikasi teks." (Bab 2) | Hanya mendaftar penelitian, tanpa perbandingan dan tanpa gap. | Bandingkan penelitian terdahulu dan nyatakan gap yang ditutup. |
| E2 | Gap -> tujuan | Tidak ada |  | Tanpa gap dan tujuan, tidak ada sambungan. | Nyatakan gap, lalu tujuan yang menutupnya. |

## K4. Desain artefak

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N6 | Kebutuhan desain | Sebagian | "Data keluhan diunduh dari sebuah situs dan dibagi menjadi data latih dan data uji." (Bab 3) | Sumber data tidak jelas dan kebutuhan analitik tidak dinyatakan. | Sebut sumber, jumlah, dan mutu data, serta pertanyaan analitik yang ingin dijawab. |
| N7 | Keputusan desain | Sebagian | "Model BERT dilatih selama lima epoch." (Bab 3) | Model dipilih tanpa alasan dan tanpa alternatif. | Jelaskan mengapa BERT dipilih dibanding CNN dan LSTM yang disebut di Bab 2. |
| N8 | Artefak | Sebagian | "Model BERT dilatih selama lima epoch." (Bab 3) | Hanya model, tanpa komponen lain dan tanpa arsitektur. | Jelaskan artefak sebagai sistem: dari masuknya keluhan sampai hasil klasifikasi dipakai. |
| E5 | RQ -> kebutuhan -> keputusan desain | Tidak ada |  | Pilihan model tidak dihubungkan ke kebutuhan. | Tunjukkan kebutuhan yang dijawab pilihan model. |
| E6 | Tujuan -> artefak | Tidak ada |  | Tanpa tujuan, komponen artefak tidak dapat ditelusuri. | Petakan tiap tujuan ke komponen artefak. |

## K5. Implementasi dan demonstrasi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N9 | Demonstrasi | Tidak ada |  | Tidak ada demonstrasi. | Jalankan artefak pada satu kasus nyata dan jelaskan skenarionya. |
| E7 | Artefak -> demonstrasi | Tidak ada |  | Tanpa demonstrasi, tidak ada sambungan. | Demonstrasikan artefak dalam konteks masalah. |
| P1 | Kelayakan pelaksanaan | Tidak berlaku | artikel: hanya diperiksa pada proposal |  |  |

## K6. Evaluasi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N10 | Evaluasi | Sebagian | "Model mencapai akurasi 91%." (Bab 4) | Satu metrik, tanpa pembanding dan tanpa cara mengukur. | Tambahkan baseline, metrik lain, dan penjelasan data uji. |
| E8 | Tujuan dan RQ -> evaluasi | Tidak ada |  | Tidak ada tujuan dan RQ, jadi evaluasi tidak menjawab apa pun. | Tetapkan tujuan dan RQ, lalu beri tiap tujuan satu metrik dan tiap RQ satu hasil. |
| E9 | Evaluasi -> imperatif bisnis | Tidak ada |  | Hasil tidak dihubungkan ke KPI. | Ukur dampak pada KPI yang ditetapkan di awal. |

## K7. Kontribusi

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| N11 | Kontribusi | Tidak ada |  | Kontribusi tidak dinyatakan. | Nyatakan kontribusi artefak, keilmuan SI, dan praktik. |
| E10 | Evaluasi -> klaim | Tidak ada |  | 3 dari 3 klaim tidak didukung bukti yang cukup | Lihat tabel klaim |

## K8. Struktur IMRAD dan konsistensi DSRM

| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |
|---|---|---|---|---|---|
| L1 | Struktur pelaporan | Sebagian | "Model mencapai akurasi 91%." (Bab 4) | Bagian-bagiannya ada, tetapi tidak ada pembahasan dan isinya sangat tipis. | Isi tiap bagian sesuai pemetaan IMRAD ke DSRM dan tambahkan pembahasan. |
| L2 | Tahapan DSRM | Sebagian | "Penelitian ini menggunakan metode DSRM." (Bab 1) | DSRM disebut, tetapi tidak satu pun tahapnya dijelaskan. | Jelaskan keenam tahap dan apa yang dikerjakan di tiap tahap. |
| E12 | Evaluasi -> perbaikan artefak | Tidak ada |  | Tidak ada iterasi. | Catat perbaikan artefak setelah evaluasi. |

## Klaim dan buktinya

| Klaim | Lokasi | Jenis | Bukti | Hasil | Dasar penilaian |
|---|---|---|---|---|---|
| "Model mencapai akurasi 91%." | Bab 4 | kinerja | B1 | Melebihi bukti | Satu angka tanpa pembanding. |
| "terbukti efektif meningkatkan kualitas layanan pelanggan" | Bab 5 | dampak | B0 | Melebihi bukti | Tidak ada pengukuran dampak pada layanan. |
| "dapat diterapkan di semua perusahaan" | Bab 5 | generalisasi | tidak ada | Melebihi bukti | Satu kumpulan data, tanpa konteks kedua, dan tidak dinyatakan sebagai keterbatasan. |

Tingkat bukti: B0: pernyataan tanpa data; B1: terukur, tanpa pembanding; B2: terukur, dengan pembanding atau baseline; B3: terukur di lingkungan nyata, dengan desain yang memisahkan efek artefak (uji A/B, atau sebelum-sesudah dengan kelompok kontrol).

## Ringkasan menurut tujuh pedoman Hevner dkk. (2004)

| Pedoman | Baris | Status |
|---|---|---|
| 1. Desain sebagai artefak | N8 | N8 sebagian |
| 2. Relevansi masalah | N1, N2, E1 | N1 tidak ada, N2 sebagian, E1 tidak ada |
| 3. Evaluasi desain | N9, N10, E8 | N9 tidak ada, N10 sebagian, E8 tidak ada |
| 4. Kontribusi riset | N11, E10 | N11 tidak ada, E10 tidak ada |
| 5. Ketelitian riset (tercakup sebagian) | N3, N7, N10 | N3 sebagian, N7 sebagian, N10 sebagian |
| 6. Desain sebagai proses pencarian | N7, E12 | N7 sebagian, E12 tidak ada |
| 7. Komunikasi riset (tercakup sebagian) | L1, L2, N12 | L1 sebagian, L2 sebagian, N12 sebagian |

## Batasan

- Ini bantuan telaah dari satu kali pemeriksaan, bukan penilaian yang tervalidasi terhadap penelaah manusia.
- Pemeriksa hanya membaca naskah. Kebaruan terhadap literatur di luar naskah dan kebenaran angka tidak diperiksa.
- Bobot bawaan setara. Ambang tingkat bukti per jenis klaim adalah keputusan desain alat ini.

Dibuat dengan thesis-check 0.2.1.
