# Model Konseptual skill `dsrm` (thesis-check)

Status: disetujui 2026-12-01 dan sudah diterapkan di `skills/dsrm/`. Diperbarui 2026-12-03 (bagian 14).
Tanggal: 2026-12-01.

Dokumen ini menetapkan apa yang diperiksa skill `dsrm` pada sebuah naskah
artikel Sistem Informasi berbasis DSRM, dan bagaimana hasilnya dilaporkan.
Setelah disetujui, isinya menjadi file kriteria dan instruksi skill.

## 1. Ruang lingkup

- **Masukan:** satu naskah artikel atau proposal (md, docx, pdf) yang menyatakan
  memakai DSRM.
- **Keluaran:** laporan keselarasan per kriteria, dengan kutipan dari naskah dan
  saran perbaikan.
- **Bukan tugasnya:** menulis ulang naskah, menilai kebaruan terhadap literatur
  di luar naskah, memeriksa plagiarisme, atau memeriksa kebenaran angka.

## 2. Sumber

Empat berkas materi kuliah dosen adalah sumber utama; berkas itu tidak
disertakan di repo. Isinya tiga daftar yang
menggambarkan hal yang sama dari tiga sisi: 9 kriteria keselarasan, 8 elemen
artikel, dan 8 titik lemah. Model ini menyatukannya (pemetaan di bagian 9).

Literatur tambahan untuk menambal kelemahan referensi (bagian 7). Keberadaan
dan data bibliografi keenamnya sudah dicek ke Crossref. Isinya baru dicek
sebatas abstrak untuk GH13, V16, N15, dan PCA15; teks lengkapnya belum dibaca
ulang (lihat bagian 13).

| Kode | Sumber | Dipakai untuk |
|---|---|---|
| P07 | Peffers, Tuunanen, Rothenberger, Chatterjee (2007). A Design Science Research Methodology for Information Systems Research. *JMIS* 24(3), 45-77. doi:10.2753/MIS0742-1222240302 | Enam tahap, titik masuk riset |
| H04 | Hevner, March, Park, Ram (2004). Design Science in Information Systems Research. *MIS Quarterly* 28(1), 75-105. doi:10.2307/25148625 | Jenis artefak |
| GH13 | Gregor, Hevner (2013). Positioning and Presenting Design Science Research for Maximum Impact. *MIS Quarterly* 37(2), 337-355. doi:10.25300/MISQ/2013/37.2.01 | Jenis dan tingkat kontribusi |
| V16 | Venable, Pries-Heje, Baskerville (2016). FEDS: a Framework for Evaluation in Design Science Research. *EJIS* 25(1), 77-89. doi:10.1057/ejis.2014.36 | Strategi evaluasi |
| N15 | Nunamaker, Briggs, Derrick, Schwabe (2015). The Last Research Mile: Achieving Both Rigor and Relevance in Information Systems Research. *JMIS* 32(3), 10-47. doi:10.1080/07421222.2015.1094961 | Tiga tahap pembuktian: konsep, nilai, penggunaan |
| TDA19 | Thuan, Drechsler, Antunes (2019). Construction of Design Science Research Questions. *Communications of the AIS* 44, 332-363. doi:10.17705/1CAIS.04420 | Rantai masalah, RQ, pendekatan, kegiatan, artefak |
| PCA15 | Prat, Comyn-Wattiau, Akoka (2015). A Taxonomy of Evaluation Methods for Information Systems Artifacts. *JMIS* 32(3), 229-267. doi:10.1080/07421222.2015.1099390 | Pola evaluasi: demonstrasi, evaluasi absolut, pembandingan |

**Label landasan** yang dipakai di tabel-tabel berikut:

- **Kode sumber** (P07, H04, ...): diambil dari literatur itu.
- **R**: diambil dari empat file referensi.
- **D**: keputusan desain alat ini, tanpa sumber terbit. Boleh diubah.
- **U26**: ulasan kritis atas satu proposal tesis, diterima dari pembimbing pada 2026-12-03 dan kemungkinan ditulis dengan bantuan AI. Dipakai sebagai sumber pemeriksaan baru, bukan sebagai validasi (bagian 14).

### Mengapa alat ini dibutuhkan

Literatur berikut mendukung kebutuhannya. Keberadaan dan abstraknya dicek ke
OpenAlex pada 2026-12-01; teks lengkapnya belum dibaca.

| Sumber | Yang didukung |
|---|---|
| Arnott dan Pervan (2012). Design Science in Decision Support Systems Research: An Assessment using the Hevner, March, Park, and Ram Guidelines. *JAIS*. doi:10.17705/1jais.00315 | Menilai 362 artikel DSR sistem pendukung keputusan di 14 jurnal dengan pedoman H04 dan menemukan masalah utama pada desain riset, evaluasi, relevansi, dan teorisasi. Artinya kelemahan yang diperiksa alat ini memang umum di artikel terbit, dan menilai artikel DSR dengan daftar kriteria adalah cara yang sudah dipakai |
| Peffers, Tuunanen, Niehaves (2018). Design science research genres. *EJIS*. doi:10.1080/0960085X.2018.1458066 | Penelaah dan editor tidak yakin standar mana yang dipakai untuk menilai naskah DSR. Artinya kriteria yang eksplisit punya nilai |
| V16 | Literatur DSR memberi panduan evaluasi yang belum memadai |
| Liang dkk. (2024). Can Large Language Models Provide Useful Feedback on Research Papers? *NEJM AI*. doi:10.1056/AIoa2400196 | Membandingkan umpan balik GPT-4 dengan penelaah manusia pada ribuan artikel. Mendukung kelayakan umpan balik naskah oleh model bahasa; besarnya kesesuaian perlu dibaca dari teks lengkapnya |

Yang belum ditemukan: studi tentang kelemahan naskah DSRM mahasiswa di
Indonesia, dan studi yang menguji pemeriksa keselarasan DSRM otomatis. Untuk
yang pertama, landasannya saat ini hanya materi kuliah (R).

## 3. Gagasan inti

Artikel DSRM yang baik adalah **rantai yang tidak putus**, bukan daftar bagian
yang lengkap. Naskah bisa memuat semua bagian dan tetap gagal, misalnya bila RQ
bertanya tentang tata kelola tetapi evaluasinya hanya mengukur akurasi model.

Karena itu model ini memeriksa dua hal secara terpisah:

- **Simpul:** apakah sebuah unsur ada dan cukup spesifik.
- **Sambungan:** apakah unsur itu benar-benar terhubung ke unsur berikutnya.

```
Imperatif bisnis -> Masalah -> Tujuan solusi -> RQ
                      ^             |
                 SoTA dan gap       v
                              Kebutuhan desain -> Keputusan desain -> Artefak
                                                                         |
   Judul (mencerminkan semuanya)                                         v
   Kontribusi <- Evaluasi <- Demonstrasi <-------------------------------+
                    |
                    +--> kembali ke target KPI di Imperatif bisnis
```

## 4. Simpul

| ID | Simpul | Dianggap ada bila naskah menyebut | Landasan |
|---|---|---|---|
| N1 | Imperatif bisnis | Organisasi atau sektor, KPI, nilai awal, dan target | R |
| N2 | Masalah | Masalah spesifik dengan bukti awal (data, observasi, atau wawancara) | P07 tahap 1; R |
| N3 | SoTA dan gap | Perbandingan kritis penelitian terdahulu dan gap yang dinyatakan eksplisit | R; GH13 |
| N4 | Tujuan solusi | Tujuan bernomor (O1..On) yang masing-masing dapat diukur | P07 tahap 2 |
| N5 | Pertanyaan riset | RQ bernomor yang spesifik | R |
| N6 | Kebutuhan desain | Apa yang dibutuhkan solusi. Untuk artefak analitik: kebutuhan data (sumber, atribut, mutu) dan kebutuhan analitik (deskriptif, diagnostik, prediktif, preskriptif) | R; perluasan ke artefak non-analitik: D |
| N7 | Keputusan desain | Pilihan yang diambil, alternatif yang dipertimbangkan, dan alasannya dengan merujuk teori atau penelitian terdahulu. Untuk artefak analitik: model atau algoritma dan alasan pemilihannya | R; H04 pedoman 5 dan 6 |
| N8 | Artefak | Jenis artefak (konstruk, model, metode, atau instansiasi), komponennya, dan arsitekturnya | H04; P07 tahap 3 |
| N9 | Demonstrasi | Artefak dijalankan pada satu kasus: konteks, data, dan skenario | P07 tahap 4 |
| N10 | Evaluasi | Metrik, cara mengukur, pembanding, dan hasil | P07 tahap 5; V16 |
| N11 | Kontribusi | Kontribusi artefak, keilmuan SI, dan praktis, dinyatakan terpisah | GH13; R |
| N12 | Judul | Masalah, artefak, dan konteks | R |

Titik masuk (P07): riset tidak selalu berawal dari masalah. Bila naskah
menyatakan berawal dari tujuan, dari artefak yang sudah ada, atau dari
permintaan klien, N1 dan N2 tetap harus ada tetapi boleh ditulis sebagai
pembenaran belakangan. Pemeriksa mencatat titik masuknya dan tidak menghukum
urutan.

## 5. Sambungan

| ID | Dari -> ke | Pertanyaan uji | Landasan |
|---|---|---|---|
| E1 | N1 -> N2 | Apakah masalah diturunkan dari KPI di imperatif bisnis? | R |
| E2 | N3 -> N4 | Apakah tujuan solusi menutup gap yang dinyatakan? | R; GH13 |
| E3 | N2 -> N4 | Apakah setiap tujuan menjawab masalah dan dapat diukur? | P07 (tujuan diturunkan dari definisi masalah) |
| E4 | N4 <-> N5 | Apakah setiap RQ terpetakan ke satu tujuan dan satu tahap DSRM? | R (titik lemah 2) |
| E5 | N5 -> N6 -> N7 | Apakah setiap keputusan desain dibenarkan oleh kebutuhan, bukan oleh popularitas metode? | R |
| E6 | N4 -> N8 | Apakah setiap tujuan diwujudkan oleh satu komponen artefak? Adakah komponen tanpa tujuan? | D |
| E7 | N8 -> N9 | Apakah yang didemonstrasikan adalah artefak yang dirancang, dalam konteks masalah di N2? | P07 tahap 4 |
| E8 | N4, N5 -> N10 | Apakah setiap tujuan punya metrik, dan setiap RQ dijawab oleh satu hasil evaluasi? | P07 (evaluasi membandingkan tujuan dengan hasil teramati); R |
| E9 | N10 -> N1 | Apakah hasil evaluasi dikembalikan ke target KPI di awal? | R; N15 (pembuktian nilai) |
| E10 | N10 -> N11 | Apakah setiap klaim di kontribusi dan kesimpulan didukung bukti yang cukup (bagian 6)? | D, bersandar pada N15 |
| E11 | N12 <-> N2, N8, N1 | Apakah judul mencerminkan masalah, artefak, dan konteks? | R |
| E12 | N10 -> N8 | Bila evaluasi menemukan kekurangan, apakah artefak diperbaiki dan iterasinya dicatat? Tidak wajib; ketiadaan iterasi dicatat, bukan dihukum. | P07 (iterasi kembali ke desain); H04 pedoman 6 |

## 6. Mutu bukti dan kekuatan klaim

Referensi hanya menuntut evaluasi "terukur" dan "multi-aspek". Itu belum cukup,
karena angka tanpa pembanding belum membuktikan apa pun. Model ini menambahkan
tangga bukti dan batas klaim.

**Tangga bukti untuk satu hasil evaluasi:**

| Tingkat | Arti | Contoh |
|---|---|---|
| B0 | Pernyataan tanpa data | "Sistem membantu analisis penjualan" |
| B1 | Terukur, tanpa pembanding | "Akurasi 0,93" |
| B2 | Terukur, dengan pembanding atau baseline | "F1 0,92; baseline regresi logistik 0,81" |
| B3 | Terukur di lingkungan nyata, dengan desain yang memisahkan efek artefak | Uji A/B, atau sebelum-sesudah dengan kelompok kontrol |

**Bukti minimum per jenis klaim:**

| Jenis klaim | Contoh kalimat | Bukti minimum |
|---|---|---|
| Keberadaan | "Artefak dapat dibangun dan dijalankan" | Demonstrasi (N9) |
| Kinerja | "Model lebih akurat" | B2 |
| Dampak | "Meningkatkan penjualan 8,7%" | B3 |
| Kepatuhan | "Patuh UU PDP" | Daftar kontrol yang diperiksa, masing-masing merujuk pasal atau klausul standar, dengan hasil per kontrol |
| Generalisasi | "Dapat diadopsi perusahaan ritel skala enterprise" | Lebih dari satu konteks, atau dinyatakan sebagai keterbatasan |

Klaim yang melebihi buktinya adalah temuan, walau angkanya bagus.

**Landasan bagian ini.** Tangga B0 sampai B3 dan tabel bukti minimum adalah
keputusan desain alat ini (D). Keduanya tidak diambil utuh dari satu paper,
tetapi tiap anak tangganya bersandar pada pembedaan yang sudah ada di literatur:

| Pembedaan | Sandaran |
|---|---|
| B0 vs B1: menunjukkan artefak berjalan belum sama dengan mengukurnya | P07 memisahkan tahap demonstrasi dari tahap evaluasi |
| B1 vs B2: angka sendiri vs angka terhadap pembanding | PCA15 memisahkan pola evaluasi absolut dari pola pembandingan (benchmarking) |
| B2 vs B3: lingkungan buatan vs lingkungan nyata | V16 (paradigma evaluasi buatan vs naturalistik) |
| Klaim keberadaan, kinerja dan dampak, adopsi | N15: pembuktian konsep (kelayakan fungsional), pembuktian nilai (menciptakan nilai di berbagai kondisi), pembuktian penggunaan (kelayakan operasional di lapangan) |

Yang murni keputusan desain: ambang "klaim kinerja butuh B2" dan "klaim dampak
butuh B3", serta syarat daftar kontrol untuk klaim kepatuhan. Syarat "desain
yang memisahkan efek artefak" pada B3 mengikuti prinsip umum inferensi kausal
dan belum diberi sumber khusus.

Strategi evaluasi (V16): pemeriksa mencatat apakah evaluasi berlangsung di
lingkungan buatan atau nyata, dan apakah ada evaluasi formatif selama desain
selain evaluasi sumatif di akhir. Ini dicatat sebagai keterangan, dan menjadi
temuan hanya bila klaim dampak bertumpu pada evaluasi di lingkungan buatan.

## 7. Kelemahan referensi dan tambalannya

| Kelemahan di referensi | Tambalan di model ini |
|---|---|
| Enam pilar enterprise diwajibkan untuk semua artefak, sehingga framework tata kelola dihukum karena tanpa model ML | Pilar dikeluarkan dari pemeriksa (bagian 8) |
| "Kepatuhan PDP 100%" di contoh baik tidak punya definisi ukur | Klaim kepatuhan wajib berupa daftar kontrol (bagian 6) |
| Akurasi 0,93 di contoh baik tanpa baseline | Klaim kinerja butuh B2 |
| Uplift +8,7% di contoh baik tanpa desain pembanding | Klaim dampak butuh B3 |
| Rantai data -> analitik -> model hanya cocok untuk artefak analitik | N6 dan N7 digeneralkan menjadi kebutuhan desain dan keputusan desain |
| Riset diasumsikan selalu berawal dari masalah | Titik masuk dicatat (bagian 4) |
| Kontribusi hanya dibagi "teoritis" dan "praktis" | Jenis dan tingkat kontribusi GH13 (di bawah) |
| Iterasi disebut tetapi tidak diperiksa | E12 |
| Tidak ada cara membedakan naskah yang hanya menyebut "menggunakan DSRM" | E4 dan E8 menuntut pemetaan RQ ke tahap dan ke hasil |

**Kontribusi (GH13).** Pemeriksa meminta naskah menempatkan dirinya di salah
satu dari empat jenis:

| Jenis | Solusi | Masalah | Catatan |
|---|---|---|---|
| Perbaikan | Baru | Sudah dikenal | |
| Invensi | Baru | Baru | Jarang |
| Eksaptasi | Sudah dikenal | Baru | Solusi dari bidang lain dipakai di konteks baru |
| Desain rutin | Sudah dikenal | Sudah dikenal | Bukan kontribusi riset |

Naskah yang jatuh ke "desain rutin" (misalnya Random Forest pada data penjualan
tanpa hal baru) dilaporkan sebagai temuan pada N11. Tingkat kontribusi juga
dicatat: instansiasi di satu konteks, prinsip desain yang dapat dipakai ulang,
atau teori desain.

## 8. Yang dikeluarkan: pilar enterprise

Diputuskan 2026-12-01. Materi kuliah memuat enam pilar (AI, data sains dan
analitik, business intelligence, tata kelola data, keamanan data, dan
perlindungan data pribadi) dan menjadikan tiga yang terakhir kriteria ketujuh.
Keenamnya dikeluarkan dari pemeriksa, karena tidak ada literatur DSR yang
menyandarkannya sebagai kriteria keselarasan: pilar mana yang dicakup adalah
pilihan cakupan tiap naskah, bukan syarat DSRM.

Akibatnya:

- Tidak ada baris, skor, atau profil untuk pilar. Pemeriksa berlaku untuk
  artikel DSRM apa pun.
- Yang dijanjikan naskah tetap diperiksa lewat baris biasa: judul terhadap isi
  (E11), tujuan terhadap artefak (E6), dan tujuan terhadap evaluasi (E8).
  Naskah yang menjanjikan BI di judul tetapi tidak membangunnya tetap kena.
- Klaim kepatuhan tetap diperiksa sebagai klaim (bagian 6).
- Kriteria dinomori ulang K1 sampai K8. K7 dan K8 di sini adalah kriteria
  kedelapan dan kesembilan di materi kuliah.

Kalau kelak dibutuhkan, pilar dapat dikembalikan sebagai berkas kriteria
tambahan, dengan catatan bahwa landasannya materi kuliah (R).

## 9. Pemetaan ke referensi

Supaya tidak ada butir referensi yang hilang:

| Kriteria referensi (9) | Titik lemah (8) | Diperiksa oleh |
|---|---|---|
| K1. Masalah dan konteks | 1 | N1, N2, E1 |
| K2. Judul, RM, tujuan, RQ, DSRM | 2 | N4, N5, N12, E3, E4, E11 |
| K3. SoTA dan gap | 3 | N3, E2 |
| K4. Desain artefak | 4 | N6, N7, N8, E5, E6 |
| K5. Implementasi dan demonstrasi | 5 | N9, E7 |
| K6. Evaluasi | 5 | N10, E8, E9 |
| Tidak dipakai: tata kelola, keamanan, PDP (kriteria 7 materi kuliah) | 6 | Tidak diperiksa (bagian 8) |
| K7. Kontribusi (kriteria 8 materi kuliah) | 7 | N11, E10 (dihitung dari daftar klaim, bagian 6), jenis kontribusi GH13 |
| K8. IMRAD dan konsistensi (kriteria 9 materi kuliah) | 8 | L1 (struktur pelaporan), L2 (enam tahap DSRM dijelaskan), E12 (dicatat, tidak masuk skor) |

Di berkas kriteria, simpul N3 (SoTA dan gap) tetap bernomor N3; sambungan dan
simpul lain memakai nomor yang sama dengan bagian 4 dan 5.

**Pemeriksaan pelaporan:** Pendahuluan memuat N1 sampai N5; Metode memuat enam
tahap DSRM dan N6 sampai N8; Hasil memuat N9 dan N10; Pembahasan memuat N11.
Unsur yang muncul di bagian yang salah atau tercampur dilaporkan. Landasan: R
(titik lemah 8); GH13 juga membahas cara menyusun struktur artikel DSR.

### Pemetaan ke tujuh pedoman Hevner (H04)

Tujuh pedoman ini adalah daftar periksa DSR yang paling sering dipakai penelaah.
Setiap pedoman harus tercakup oleh model:

| Pedoman H04 | Diperiksa oleh | Cakupan |
|---|---|---|
| 1. Desain sebagai artefak | N8 | Penuh |
| 2. Relevansi masalah | N1, N2, E1 | Penuh |
| 3. Evaluasi desain | N9, N10, E8, bagian 6 | Penuh |
| 4. Kontribusi riset | N11, E10, jenis kontribusi GH13 | Penuh |
| 5. Ketelitian riset (rigor) | N3, N7 (alasan merujuk basis pengetahuan), N10 (metode evaluasi) | Sebagian: ketelitian saat membangun artefak hanya diperiksa lewat alasan di N7 |
| 6. Desain sebagai proses pencarian | N7 (alternatif yang dipertimbangkan), E12 | Penuh |
| 7. Komunikasi riset | Pemeriksaan pelaporan, N12 | Sebagian: H04 meminta naskah dapat dibaca pembaca teknis dan pembaca manajerial; model ini hanya memeriksa struktur |

Laporan menampilkan ringkasan per pedoman ini di samping baris simpul dan
sambungan, supaya hasilnya dapat dibaca penelaah yang terbiasa dengan H04.

## 10. Bentuk laporan

Setiap simpul dan sambungan mendapat satu baris:

| Kolom | Isi |
|---|---|
| ID | N1..N12, E1..E12, L1, atau L2 |
| Status | Terpenuhi, Sebagian, Tidak ada, atau Tidak berlaku |
| Kutipan | Kalimat dari naskah dan lokasinya (bagian atau halaman). Wajib untuk status Terpenuhi dan Sebagian |
| Kelemahan | Apa yang kurang |
| Perbaikan | Saran konkret, dengan contoh kalimat bila membantu |

Aturan:

- Tanpa kutipan, status tertinggi adalah "Tidak ada". Pemeriksa tidak boleh
  mengisi kekosongan naskah dengan dugaan.
- Laporan dibuka dengan putusan, skor, sambungan mana yang putus, dan tiga
  perbaikan yang paling berpengaruh.
- Skrip mencocokkan setiap kutipan ke teks naskah. Kutipan yang tidak ditemukan
  membuat pemeriksaan ditolak.

**Skor dan putusan** (diputuskan 2026-12-01):

- Skor per kriteria adalah rata-rata baris di bawahnya: Terpenuhi 1, Sebagian
  0,5, Tidak ada 0. Baris "Tidak berlaku" tidak dihitung.
- Skor total adalah rata-rata delapan kriteria dengan bobot setara. Dasarnya:
  tidak ada bukti bahwa satu kriteria lebih penting dari yang lain. Bobot boleh
  diganti bila ada dasarnya (rubrik dosen atau jurnal sasaran), dan dasarnya
  dicatat di laporan.
- Gerbang: bila E8 berstatus "Tidak ada" (tujuan tanpa metrik dan RQ tidak
  dijawab evaluasi), putusannya "Tidak selaras" berapa pun skornya.
- Putusan tidak memakai ambang angka. "Selaras" bila tidak ada baris berstatus
  "Tidak ada" dan tidak ada klaim yang melebihi bukti; "Selaras sebagian" bila
  ada; "Tidak selaras" bila gerbang putus. Ini mengikuti kesimpulan materi
  kuliah: artikel selaras bila seluruh elemennya terhubung.
- Hitungan dilakukan skrip `scripts/score.py`, bukan oleh model.

**Rekomendasi** (ditambahkan 2026-12-01). Laporan tidak berhenti di putusan:

- *Langkah berikutnya*: untuk "Tidak selaras", jangan lanjut menulis hasil;
  kembali ke tahap DSRM paling awal yang bermasalah. Untuk "Selaras sebagian",
  perbaiki mulai dari tahap itu lalu periksa ulang. Untuk "Selaras", lanjut ke
  pelaksanaan (proposal) atau pengiriman (artikel).
- *Rencana perbaikan per tahap DSRM*: semua baris yang belum terpenuhi,
  diurutkan dari tahap 1 sampai 6, dengan arah kerja per kriteria. Urutan ini
  mengikuti P07: tiap tahap memakai keluaran tahap sebelumnya, sehingga
  memperbaiki evaluasi sebelum tujuan dan RQ jelas akan sia-sia.
- Pemetaan kriteria ke tahap dan sumbernya ada di tabel berikut.

**Pemetaan kriteria ke tahap DSRM.** Teks P07 (hlm. 52-56), Tabel 3 GH13, dan
TDA19 dibaca langsung pada 2026-12-01. P07 merinci isi tiap kegiatan, sehingga
sebagian besar pemetaan dapat disandarkan padanya:

| Kriteria | Tahap | Sandaran | Kekuatan |
|---|---|---|---|
| K1. Masalah dan konteks | 1 | P07 kegiatan 1: "Define the specific research problem and justify the value of a solution" | Langsung |
| K3. SoTA dan gap | 2, dikerjakan sebelum K2 | P07 kegiatan 2: sumber daya yang dibutuhkan mencakup "knowledge of the state of problems and current solutions, if any, and their efficacy" | Langsung. Draf awal menaruhnya di tahap 1; itu dikoreksi |
| K2. Tujuan dan RQ | 2 | P07 kegiatan 2: "Infer the objectives of a solution from the problem definition". RQ tidak disebut P07; TDA19 menaruhnya di antara rumusan masalah dan pendekatan riset | Tujuan: langsung. RQ: lewat TDA19 |
| K4. Desain artefak | 3 | P07 kegiatan 3: "determining the artifact's desired functionality and its architecture and then creating the actual artifact", dengan sumber daya "knowledge of theory" | Langsung |
| K5. Demonstrasi | 4 | P07 kegiatan 4: "Demonstrate the use of the artifact to solve one or more instances of the problem" | Langsung |
| K6. Evaluasi | 5 | P07 kegiatan 5: "comparing the objectives of a solution to actual observed results from use of the artifact in the demonstration" | Langsung; kalimat ini juga dasar gerbang E8 |
| K7. Kontribusi | 6 | P07 kegiatan 6: mengomunikasikan "the artifact, its utility and novelty, the rigor of its design, and its effectiveness" | Langsung |
| K8. Struktur pelaporan | 6 | P07 kegiatan 6: "researchers might use the structure of this process to structure the paper". GH13 Tabel 3 memberi tujuh bagian artikel DSR beserta isinya | Langsung |

Yang juga didapat dari pembacaan ini:

- P07 menyatakan urutan itu nominal: peneliti boleh mulai dari tahap mana pun.
  Jadi urutan perbaikan di laporan adalah urutan ketergantungan isi, bukan
  kewajiban urutan kerja.
- P07 kegiatan 5 menyebut peneliti dapat kembali ke kegiatan 3 untuk
  memperbaiki artefak. Itu dasar E12.
- GH13 Tabel 3 meminta bagian Pembahasan menjelaskan bagaimana hasil
  "relate back to the objectives stated in the Introduction". Itu memperkuat
  E9 dan L1.
- TDA19 memberi rantai: motivasi riset, rumusan masalah, pertanyaan riset,
  pendekatan riset, kegiatan riset, artefak. Ini sandaran terbitan untuk
  gagasan rantai di bagian 3, dan TDA19 juga mencatat bahwa hampir tidak ada
  panduan untuk menyusun RQ dalam DSR.
- Tidak ditemukan literatur yang memetakan sembilan kriteria materi kuliah itu
  sendiri ke tahap DSRM. Tabel di atas memetakan lewat isi tiap kriteria.
- Johannesson dan Perjons (2014; edisi 2, 2021), *An Introduction to Design
  Science*, bab 10, membahas penyesuaian IMRAD untuk karya DSR menurut
  abstraknya. Berkas yang terunduh rusak, jadi isinya belum dibaca.
- Bahasa laporan mengikuti bahasa pengguna.

## 11. Uji penerimaan

Materi kuliah menyediakan dua naskah uji, contoh baik dan contoh buruk:

- **Contoh buruk:** harus menghasilkan temuan pada N1, N3, N8, N10, N11, E4,
  E8, dan keenam pilar.
- **Contoh baik:** harus lolos pada simpul dan sambungan, tetapi tetap
  menghasilkan tiga temuan klaim: akurasi tanpa baseline, uplift tanpa
  pembanding, dan kepatuhan 100% tanpa daftar kontrol.

Bila pemeriksa meloloskan contoh baik tanpa tiga temuan itu, modelnya belum
bekerja.

**Hasil 2026-12-01** (dinilai oleh model yang sama yang menulis kriteria, jadi
ini pembuktian konsep, bukan validasi; berkasnya tidak disertakan di repo
karena memuat materi kuliah):

| Contoh | Putusan | Skor | Catatan |
|---|---|---|---|
| Buruk | Tidak selaras | 19 | Gerbang E8 putus; 0 dari 12 simpul terpenuhi; kedua klaim melebihi bukti |
| Baik | Selaras sebagian | 60 | Tiga temuan klaim muncul sesuai harapan |

Dua hal tidak sesuai perkiraan awal di atas:

- Contoh baik tidak lolos pada semua simpul dan sambungan. Ia berupa kerangka,
  bukan naskah utuh: tidak memuat RQ, tidak memuat alasan pemilihan model, dan
  hanya mendaftar enam tahap DSRM. Skor 60 mencerminkan itu.
- Contoh buruk tidak diperiksa pada pilar, karena pilar dikeluarkan (bagian 8).

`examples/` di repo berisi dua naskah rekaan pengganti: `contoh-selaras`
(Selaras, skor 100) dan `contoh-tidak-selaras` (Tidak selaras, skor 20).

## 12. Keputusan yang perlu difinalkan

| No | Pertanyaan | Usulan di draf ini |
|---|---|---|
| 1 | Pilar boleh dikecualikan dengan alasan? | **Diganti 2026-12-01:** keenam pilar dikeluarkan seluruhnya karena tidak punya sandaran literatur DSR (bagian 8) |
| 2 | Perlu skor total berbobot? | **Disetujui 2026-12-01:** ya, bobot setara atas delapan kriteria K1 sampai K8 (sembilan kriteria materi kuliah tanpa kriteria ketujuh), dengan gerbang, dihitung skrip (bagian 10) |
| 3 | Tangga bukti B0 sampai B3 terlalu ketat untuk jurnal nasional? | **Disetujui 2026-12-01:** tetap dipakai; klaim dampak dengan B2 dilaporkan sebagai "klaim perlu dilunakkan", bukan sebagai gagal |
| 4 | "Desain rutin" dilaporkan sebagai temuan? | **Disetujui 2026-12-01:** ya, dengan bunyi "naskah tidak menyatakan apa yang baru dari solusi atau konteksnya". Pemeriksa tidak menilai kebaruan terhadap literatur di luar naskah |
| 5 | Proposal (belum ada hasil) ikut diperiksa? | **Disetujui 2026-12-01:** ya. Proposal berisi Bab 1 (pendahuluan), Bab 2 (tinjauan pustaka), dan Bab 3 (metodologi). N1 sampai N8 diperiksa penuh. N9 dan N10 diperiksa sebagai rencana di Bab 3: kasus, data, metrik, dan pembanding yang direncanakan. N11 diperiksa sebagai kontribusi yang diharapkan. E9 dan E10 berstatus "Tidak berlaku" karena belum ada hasil |
| 6 | Bentuk plugin | **Disetujui 2026-12-01:** plugin berisi skill saja (`dsrm-checker:check`), tanpa server MCP. **2026-12-03:** digabung dengan topic-check dan slr-assist menjadi plugin `thesis-check`; skill ini menjadi `thesis-check:dsrm` |
| 7 | Siapa penyusun empat infografis referensi, dan apakah boleh dikutip? | **Diputuskan 2026-12-01:** materi kuliah dari dosen, boleh dikutip. Label R berarti "materi kuliah", bukan publikasi telaah sejawat. Nama dosen, mata kuliah, dan tahun masih perlu diisi untuk sitasinya |
| 8 | Kapan alat divalidasi? | **Diputuskan 2026-12-01:** sambil jalan, tidak menunggu sebelum plugin dibuat (bagian 13) |

## 13. Status landasan ilmiah dan validasi

**Yang sudah berlandasan:** tahap dan titik masuk (P07), jenis artefak dan
tujuh pedoman (H04), jenis kontribusi (GH13), dimensi evaluasi (V16), tahap
pembuktian (N15).

**Yang berupa keputusan desain (D):** sambungan E6 dan E10, ambang pada tangga
bukti, aturan putusan, dan bobot setara.

**Yang belum dikerjakan:**

1. Membaca teks lengkap GH13, V16, N15, dan PCA15 untuk memastikan rincian di
   bagian 6 dan 7 sesuai sumbernya. Sejauh ini hanya abstraknya yang dicek.
2. Membaca dua sumber yang mungkin memperkuat rantai simpul dan sambungan:
   vom Brocke dan Maedche (2019), The DSR grid, *Electronic Markets* 29(3),
   379-385, doi:10.1007/s12525-019-00358-7; dan Sonnenberg dan vom Brocke
   (2012), Evaluations in the Science of the Artificial, DESRIST, LNCS,
   381-397, doi:10.1007/978-3-642-29863-9_28. Keduanya ada di Crossref; isinya
   belum dibaca.
3. Memberi sumber untuk syarat inferensi kausal pada B3.

**Validasi alat.** Model ini belum pernah dijalankan pada naskah. Plugin ini
sendiri adalah artefak DSR, jadi dievaluasi dengan cara yang sama:

| Tahap | Cara | Bukti yang dihasilkan |
|---|---|---|
| Pembuktian konsep | Uji penerimaan di bagian 11 pada dua contoh dari referensi | Alat dapat membedakan contoh baik dan buruk |
| Pembuktian nilai | 5 sampai 10 naskah nyata yang sudah dinilai dosen atau penelaah; bandingkan temuan alat dengan temuan manusia per kriteria | Tingkat kesepakatan, temuan yang terlewat, dan temuan yang keliru |
| Konsistensi | Naskah yang sama diperiksa tiga kali | Seberapa stabil status per baris |

Validasi berjalan sambil alat dipakai, tidak menjadi syarat rilis. Setiap kali
sebuah naskah diperiksa dan kemudian dinilai dosen atau penelaah, selisihnya
dicatat di `docs/validasi.md`: baris mana yang disepakati, temuan yang terlewat,
dan temuan yang keliru. Kriteria diubah berdasarkan catatan itu.

Sampai catatan itu memuat setidaknya 5 naskah, keluaran alat ini adalah bantuan
telaah, bukan penilaian yang tervalidasi, dan README plugin harus menyatakannya.

## 14. Pelajaran dari ulasan proposal tesis (2026-12-03)

Sumbernya ulasan U26 atas satu proposal tesis DSR yang membangun artefak
berbasis LLM. Ulasan itu memakai rubrik lima butir (R1 sampai R5) dan tiga aspek
formal (A1 sampai A3), lalu memberi delapan perbaikan wajib. Penulisnya tidak
pasti dan kemungkinan memakai AI, sehingga ulasan ini **tidak** dicatat sebagai
validasi di `validasi.md`. Yang diambil hanya temuan yang berlaku umum untuk
naskah DSR dan dapat diuji dari teks naskah.

Alat ini belum dijalankan pada proposal tersebut. Jadi belum diketahui berapa
banyak temuan ulasan yang sudah tertangkap kriteria lama.

**Yang diterapkan:**

| Temuan ulasan | Perubahan | Baris |
|---|---|---|
| Masalah berbentuk sesuai solusi ("belum ada alat dengan ciri X") | Masalah harus dinyatakan tanpa memuat solusinya | N2 |
| Bukti masalah sekunder dan dari rumah sakit lain | Bukti dari konteks yang diteliti; bukti sekunder paling tinggi Sebagian | N2 |
| RQ3 menggabungkan dua pertanyaan | Satu RQ menanyakan satu hal | N5 |
| Kriteria pembanding diturunkan dari kebutuhan sendiri; protokol penelusuran tidak dapat dilacak; produk praktik tidak dibandingkan | Ketiganya masuk tes N3 | N3 |
| Persyaratan desain belum dirumuskan eksplisit | Persyaratan desain berupa daftar | N6 |
| Batas kontribusi: fondasi runtime termasuk artefak atau hanya alat | Batas artefak harus jelas | N8 |
| Komponen inti artefak menangani penyebab yang mudah, padahal penyebab utama di Bab 1 lain | Komponen artefak menangani penyebab utama masalah | E6 |
| Bias peneliti yang juga membangun pembanding; jumlah sampel dan ambang belum dikunci | Ancaman validitas, ukuran sampel, dan ambang keberhasilan | N10 |
| RQ1 "bagaimana merancang" dijawab demonstrasi, bukan ukuran | Kriteria keberhasilan terukur untuk RQ desain | E8 |
| Manfaat yang dijanjikan di Bab 1 tidak diukur desain evaluasi retrospektif | E9 kini dinilai juga pada proposal | E9 |
| Akses data, izin, etik, jadwal, dan model yang belum ditetapkan | Baris baru khusus proposal | P1 (K5) |
| Rubrik R1 sampai R5 | Laporan menampilkan baris yang dikelompokkan ulang per rubrik, berlabel perkiraan yang belum dikalibrasi | `rubric` |

**Yang tidak diterapkan, dan alasannya:**

- A1 sampai A3 (tata tulis, kelengkapan metadata referensi, identitas
  pengusul, halaman depan): di luar keselarasan DSRM. Pemeriksaan tesis
  paper-assist sudah mencakup halaman depan dan abstrak, jadi skill ini
  merujuk ke sana.
- Temuan khusus kasus (produk, regulasi, dan alat tertentu di topik itu):
  hanya berlaku untuk topik itu, dan ulasan sendiri menandai sebagian sebagai
  "perlu dicek".
- Rumusan masalah harus berbentuk pertanyaan: konvensi prodi, bukan syarat
  DSR.
- Batas lulus 70 dan putusan "lulus dengan revisi": skala skor alat ini belum
  dikalibrasi ke skala penilai. Ulasan memberi 70 sampai 80 pada butir yang di
  alat ini kemungkinan berstatus Sebagian. Karena itu laporan tidak memakai
  ambang tersebut.
