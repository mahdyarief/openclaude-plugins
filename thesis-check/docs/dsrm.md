# dsrm (thesis-check)

Plugin Claude untuk memeriksa keselarasan artikel atau proposal Sistem Informasi yang memakai Design Science Research Methodology (DSRM).

Keluarannya adalah bantuan telaah dari satu kali pemeriksaan. Alat ini belum divalidasi terhadap penilaian dosen atau penelaah; lihat [Batasan](#batasan).

```
/thesis-check:dsrm path/ke/naskah.pdf
```

Butuh Python 3.8 atau lebih baru (hanya pustaka standar). Tanpa server MCP.

## Gagasan inti

Artikel DSRM yang baik adalah rantai yang tidak putus, bukan daftar bagian yang lengkap. Naskah bisa memuat semua bagian dan tetap gagal, misalnya bila RQ bertanya tentang satu hal tetapi evaluasinya mengukur hal lain.

Karena itu plugin ini memeriksa dua hal secara terpisah:

- **Simpul (N)**: apakah sebuah unsur ada dan cukup spesifik.
- **Sambungan (E)**: apakah unsur itu benar-benar terhubung ke unsur berikutnya.

```mermaid
flowchart TD
    N1["N1 Imperatif bisnis<br/>KPI, nilai awal, target"]
    N2["N2 Masalah"]
    N3["N3 SoTA dan gap"]
    N4["N4 Tujuan solusi"]
    N5["N5 Pertanyaan riset"]
    N6["N6 Kebutuhan desain"]
    N7["N7 Keputusan desain"]
    N8["N8 Artefak"]
    N9["N9 Demonstrasi"]
    N10["N10 Evaluasi"]
    N11["N11 Kontribusi"]
    N12["N12 Judul"]

    N1 -->|E1| N2
    N2 -->|E3| N4
    N3 -->|E2| N4
    N4 <-->|E4| N5
    N5 -->|E5| N6
    N6 -->|E5| N7
    N7 --> N8
    N4 -->|E6| N8
    N8 -->|E7| N9
    N9 --> N10
    N4 ==>|"E8 gerbang"| N10
    N5 ==>|"E8 gerbang"| N10
    N10 -->|E10| N11
    N10 -.->|"E9 kembali ke target KPI"| N1
    N10 -.->|"E12 iterasi"| N8
    N12 -.-|E11| N2
    N12 -.-|E11| N8
```

Garis tebal adalah sambungan inti (gerbang): setiap tujuan harus punya metrik dan setiap RQ harus dijawab oleh satu hasil evaluasi. Bila sambungan ini putus, naskah dinyatakan tidak selaras berapa pun skornya.

## Cara kerja

```mermaid
flowchart TD
    A["Naskah<br/>md, docx, atau pdf"] --> B["Ekstrak teks<br/>naskah.txt"]
    B --> C["Claude membaca seluruh naskah<br/>dan menilai tiap baris kriteria"]
    K[("criteria/dsrm.json<br/>12 simpul, 12 sambungan,<br/>2 baris pelaporan")] --> C
    C --> D["check.json<br/>status, kutipan, lokasi,<br/>kelemahan, perbaikan, klaim"]
    D --> S["score.py"]
    B --> S
    S --> Q{"Setiap kutipan<br/>ada di naskah?"}
    Q -->|Tidak| X["Ditolak<br/>perbaiki check.json"]
    X --> C
    Q -->|Ya| H["Hitung skor per kriteria,<br/>skor total, gerbang, putusan"]
    H --> R["report.md<br/>putusan, skor, langkah berikutnya,<br/>rencana perbaikan per tahap DSRM"]
    R --> U["Penulis memperbaiki naskah"]
    U -->|periksa ulang| A
```

Pembagian kerjanya disengaja:

| Bagian | Dikerjakan oleh | Mengapa |
|---|---|---|
| Menilai tiap baris dan memilih kutipan | Claude | Butuh pemahaman isi naskah |
| Mencocokkan kutipan ke teks naskah | `score.py` | Supaya kutipan tidak bisa dikarang |
| Skor, gerbang, dan putusan | `score.py` | Supaya hasilnya sama untuk status yang sama |

Aturan penilaian yang dipegang Claude:

- Status "Terpenuhi" dan "Sebagian" wajib membawa kutipan kata demi kata beserta lokasinya.
- Bila naskah tidak menyatakannya, statusnya "Tidak ada", walau isinya mudah ditebak.
- Sambungan dinilai terpisah dari simpul.

### Klaim dan buktinya

Untuk artikel, setiap klaim di abstrak, hasil, kesimpulan, dan kontribusi dibandingkan dengan buktinya.

| Tingkat | Arti |
|---|---|
| B0 | Pernyataan tanpa data |
| B1 | Terukur, tanpa pembanding |
| B2 | Terukur, dengan pembanding atau baseline |
| B3 | Terukur di lingkungan nyata, dengan desain yang memisahkan efek artefak |

| Jenis klaim | Contoh | Bukti minimum |
|---|---|---|
| Keberadaan | "Artefak dapat dibangun dan dijalankan" | Demonstrasi |
| Kinerja | "Model lebih akurat" | B2 |
| Dampak | "Meningkatkan penjualan 8,7%" | B3; bila hanya B2, klaim perlu dilunakkan |
| Kepatuhan | "Patuh UU PDP" | Daftar kontrol yang diperiksa, dengan hasil per kontrol |
| Generalisasi | "Dapat diadopsi perusahaan lain" | Lebih dari satu konteks, atau dinyatakan sebagai keterbatasan |

### Skor dan putusan

Setiap baris bernilai 1 (Terpenuhi), 0,5 (Sebagian), atau 0 (Tidak ada). Skor kriteria adalah rata-rata barisnya, dan skor total adalah rata-rata delapan kriteria dengan bobot setara. Bobot dapat diganti bila ada dasarnya, misalnya rubrik dosen; dasarnya dicatat di laporan.

| No | Kriteria | Baris |
|---|---|---|
| K1 | Masalah dan konteks | N1, N2, E1 |
| K2 | Keselarasan judul, masalah, tujuan, RQ, dan DSRM | N4, N5, N12, E3, E4, E11 |
| K3 | State of the art dan research gap | N3, E2 |
| K4 | Desain artefak | N6, N7, N8, E5, E6 |
| K5 | Implementasi dan demonstrasi | N9, E7, P1 (hanya proposal) |
| K6 | Evaluasi | N10, E8, E9 |
| K7 | Kontribusi | N11, E10 |
| K8 | Struktur IMRAD dan konsistensi DSRM | L1, L2, E12 (dicatat, tidak masuk skor) |

```mermaid
flowchart TD
    G{"Gerbang E8 putus?<br/>tujuan tanpa metrik dan<br/>RQ tidak dijawab evaluasi"}
    G -->|Ya| T["Tidak selaras<br/>berapa pun skornya"]
    G -->|Tidak| M{"Ada baris 'Tidak ada'<br/>atau klaim melebihi bukti?"}
    M -->|Ya| P["Selaras sebagian"]
    M -->|Tidak| O["Selaras"]
    T --> T2["Kembali ke tahap DSRM<br/>paling awal yang bermasalah"]
    P --> P2["Perbaiki mulai dari tahap itu,<br/>lalu periksa ulang"]
    O --> O2["Proposal: lanjut ke pelaksanaan<br/>Artikel: lanjut ke pengiriman"]
```

Putusan tidak memakai ambang angka. Skor adalah ukuran pendamping.

### Rencana perbaikan

Laporan mengurutkan semua baris yang belum terpenuhi menurut tahap DSRM, dari hulu ke hilir, karena tiap tahap memakai keluaran tahap sebelumnya.

```mermaid
flowchart LR
    T1["Tahap 1<br/>Identifikasi masalah<br/>K1"] --> T2["Tahap 2<br/>Tujuan solusi<br/>K3 lalu K2"]
    T2 --> T3["Tahap 3<br/>Desain dan pengembangan<br/>K4"]
    T3 --> T4["Tahap 4<br/>Demonstrasi<br/>K5"]
    T4 --> T5["Tahap 5<br/>Evaluasi<br/>K6"]
    T5 --> T6["Tahap 6<br/>Komunikasi<br/>K7, K8"]
    T5 -.->|iterasi| T3
```

Urutan ini adalah urutan ketergantungan isi, bukan kewajiban urutan kerja: Peffers dkk. (2007) menyatakan peneliti boleh mulai dari tahap mana pun.

### Proposal

Proposal (Bab 1 sampai 3) diperiksa dengan aturan yang sama. Demonstrasi dan evaluasi dinilai sebagai rencana di Bab 3, kontribusi dinilai sebagai kontribusi yang diharapkan, dan pemeriksaan klaim tidak dijalankan karena belum ada hasil. Dua baris khusus proposal:

- **E9**: manfaat yang dijanjikan (misalnya menurunkan waktu proses atau jumlah kesalahan) harus diukur oleh rencana evaluasi, atau klaimnya dibatasi.
- **P1 Kelayakan pelaksanaan**: akses data, izin atau etik, jadwal, risiko dan cadangannya, serta keputusan kunci seperti model yang dipakai. Pada artikel baris ini tidak berlaku.

### Rubrik proposal tesis

Laporan juga mengelompokkan ulang baris yang sama ke rubrik R1 sampai R5 (ide dan masalah, solusi, rekomendasi, tujuan, gap analysis). Rubrik ini diambil dari sebuah ulasan proposal tesis. Skornya memakai skala alat ini dan belum dikalibrasi ke skala penilai, jadi gunanya untuk menunjukkan rubrik yang paling lemah, bukan untuk menebak nilai seminar. Aspek formal (tata tulis, referensi, identitas) tidak dinilai; untuk itu pakai pemeriksaan tesis paper-assist (`research_os`), atau `/thesis-check:thesis` yang menjalankan keduanya berurutan. Asal perubahan ini dicatat di bagian 14 [model konseptual](dsrm-model-konseptual.md).

## Berkas

Hasil disimpan di proyek pengguna:

```
thesis-check/dsrm/<slug>/
├── naskah.txt    teks naskah hasil ekstraksi
├── check.json    status, kutipan, kelemahan, perbaikan, dan klaim (sumber data)
└── report.md     laporan untuk dibaca; dibuat ulang setiap skrip dijalankan
```

Isi plugin:

```
thesis-check/
├── skills/dsrm/SKILL.md            instruksi pemeriksaan
├── skills/dsrm/criteria/dsrm.json  baris, kriteria, rubrik, jenis klaim, tingkat bukti
├── skills/dsrm/scripts/score.py    pencocokan kutipan, skor, putusan, laporan
├── docs/dsrm-model-konseptual.md   model, keputusan, dan landasannya
└── examples/dsrm/                  dua pemeriksaan contoh
```

Uji skrip: `python skills/dsrm/scripts/score.py --selftest`.

## Contoh

`examples/dsrm/` berisi dua naskah rekaan beserta hasil pemeriksaannya:

| Contoh | Putusan | Skor | Isi |
|---|---|---|---|
| `contoh-selaras` | Selaras | 100 | Naskah yang sengaja ditulis memenuhi semua baris: tujuan terukur, RQ terpetakan, pembanding pada evaluasi, klaim sebatas bukti |
| `contoh-tidak-selaras` | Tidak selaras | 20 | Naskah yang menyebut DSRM tetapi hanya melatih satu model dan melaporkan satu angka akurasi |

Kedua naskah ditulis dan dinilai oleh model yang sama yang menulis kriterianya. Ini menunjukkan cara kerja alat, bukan bukti bahwa penilaiannya benar.

## Landasan akademis

Setiap unsur model berlabel salah satu dari tiga landasan: literatur terbit, materi kuliah, atau keputusan desain alat ini.

### Yang bersandar pada literatur

| Unsur | Sumber | Yang diambil |
|---|---|---|
| Enam tahap DSRM dan isi tiap tahap | Peffers dkk. (2007) | Tujuan diturunkan dari definisi masalah; evaluasi membandingkan tujuan dengan hasil teramati; peneliti dapat kembali ke tahap desain |
| Urutan perbaikan per tahap | Peffers dkk. (2007) | Pemetaan K1 sampai K8 ke tahap 1 sampai 6, termasuk SoTA sebagai bahan tahap 2 |
| Struktur naskah mengikuti proses DSRM | Peffers dkk. (2007); Gregor dan Hevner (2013), Tabel 3 | Skema tujuh bagian artikel DSR; pembahasan mengembalikan hasil ke tujuan di pendahuluan |
| Jenis artefak dan tujuh pedoman | Hevner dkk. (2004) | Konstruk, model, metode, instansiasi; laporan memuat ringkasan per pedoman |
| Jenis kontribusi | Gregor dan Hevner (2013) | Perbaikan, invensi, eksaptasi, desain rutin; desain rutin bukan kontribusi riset |
| Rantai masalah, RQ, pendekatan, artefak | Thuan dkk. (2019) | Rumusan masalah memunculkan RQ, RQ mengarahkan pendekatan dan kegiatan riset |
| Dimensi evaluasi | Venable dkk. (2016) | Lingkungan buatan atau nyata; formatif atau sumatif |
| Pemisahan jenis klaim | Nunamaker dkk. (2015) | Pembuktian konsep, pembuktian nilai, pembuktian penggunaan |
| Evaluasi absolut dan pembandingan | Prat dkk. (2015) | Dasar pembedaan tingkat bukti B1 dan B2 |

### Yang mendukung kebutuhan alat ini

| Sumber | Temuan |
|---|---|
| Arnott dan Pervan (2012) | Menilai 362 artikel DSR di 14 jurnal dengan pedoman Hevner; masalah utama ada pada desain riset, evaluasi, relevansi, dan teorisasi |
| Peffers dkk. (2018) | Penelaah dan editor tidak yakin standar mana yang dipakai untuk menilai naskah DSR |
| Liang dkk. (2024) | Membandingkan umpan balik model bahasa dengan penelaah manusia pada ribuan artikel |

### Yang bersandar pada materi kuliah

Delapan kriteria keselarasan, simpul imperatif bisnis (N1), pertanyaan riset (N5), judul (N12), dan sambungan yang menyertainya berasal dari materi kuliah dosen tentang keselarasan artikel DSRM. Materi itu tidak disertakan di repo ini dan bukan publikasi telaah sejawat.

Enam pilar enterprise di materi itu (AI, analitik, BI, tata kelola data, keamanan data, PDP) tidak dipakai sebagai kriteria, karena tidak punya sandaran di literatur DSR.

### Yang merupakan keputusan desain alat ini

- Ambang bukti per jenis klaim: kinerja butuh B2, dampak butuh B3.
- Bobot setara antarkriteria, dan nilai 1, 0,5, 0 per status.
- Aturan putusan tanpa ambang angka, dengan satu gerbang.
- Sambungan tujuan ke komponen artefak (E6) dan evaluasi ke klaim (E10).

### Seberapa jauh sumbernya sudah dibaca

| Sumber | Yang dibaca |
|---|---|
| Peffers dkk. (2007); Gregor dan Hevner (2013); Thuan dkk. (2019) | Teks lengkap, pada bagian yang dikutip |
| Venable dkk. (2016); Nunamaker dkk. (2015); Prat dkk. (2015); Arnott dan Pervan (2012); Peffers dkk. (2018); Liang dkk. (2024) | Abstrak saja |
| Hevner dkk. (2004) | Data bibliografi saja; tujuh pedomannya ditulis dari pengetahuan umum |

### Daftar pustaka

- Arnott, D., dan Pervan, G. (2012). Design Science in Decision Support Systems Research: An Assessment using the Hevner, March, Park, and Ram Guidelines. *Journal of the Association for Information Systems*. doi:10.17705/1jais.00315
- Gregor, S., dan Hevner, A. R. (2013). Positioning and Presenting Design Science Research for Maximum Impact. *MIS Quarterly*, 37(2), 337-355. doi:10.25300/MISQ/2013/37.2.01
- Hevner, A. R., March, S. T., Park, J., dan Ram, S. (2004). Design Science in Information Systems Research. *MIS Quarterly*, 28(1), 75-105. doi:10.2307/25148625
- Liang, W., Zhang, Y., Cao, H., dkk. (2024). Can Large Language Models Provide Useful Feedback on Research Papers? A Large-Scale Empirical Analysis. *NEJM AI*. doi:10.1056/AIoa2400196
- Nunamaker, J. F., Briggs, R. O., Derrick, D. C., dan Schwabe, G. (2015). The Last Research Mile: Achieving Both Rigor and Relevance in Information Systems Research. *Journal of Management Information Systems*, 32(3), 10-47. doi:10.1080/07421222.2015.1094961
- Peffers, K., Tuunanen, T., dan Niehaves, B. (2018). Design science research genres: introduction to the special issue on exemplars and criteria for applicable design science research. *European Journal of Information Systems*. doi:10.1080/0960085X.2018.1458066
- Peffers, K., Tuunanen, T., Rothenberger, M. A., dan Chatterjee, S. (2007). A Design Science Research Methodology for Information Systems Research. *Journal of Management Information Systems*, 24(3), 45-77. doi:10.2753/MIS0742-1222240302
- Prat, N., Comyn-Wattiau, I., dan Akoka, J. (2015). A Taxonomy of Evaluation Methods for Information Systems Artifacts. *Journal of Management Information Systems*, 32(3), 229-267. doi:10.1080/07421222.2015.1099390
- Thuan, N. H., Drechsler, A., dan Antunes, P. (2019). Construction of Design Science Research Questions. *Communications of the Association for Information Systems*, 44, 332-363. doi:10.17705/1CAIS.04420
- Venable, J., Pries-Heje, J., dan Baskerville, R. (2016). FEDS: a Framework for Evaluation in Design Science Research. *European Journal of Information Systems*, 25(1), 77-89. doi:10.1057/ejis.2014.36

Rincian per baris dan catatan keputusan ada di [`docs/dsrm-model-konseptual.md`](dsrm-model-konseptual.md).

## Batasan

- Belum divalidasi terhadap penelaah manusia. Selisih antara laporan dan penilaian dosen dicatat di `docs/validasi.md` saat tersedia, dan kriteria diperbaiki dari catatan itu.
- Hanya naskah yang dibaca: kebaruan terhadap literatur di luar naskah dan kebenaran angka tidak diperiksa.
- Status tiap baris dinilai model bahasa, sehingga dua kali pemeriksaan atas naskah yang sama dapat berbeda. Skrip hanya menjamin kutipannya ada di naskah dan hitungannya konsisten.
- Tidak ditemukan studi yang menguji pemeriksa keselarasan DSRM otomatis, dan tidak ditemukan studi tentang kelemahan naskah DSRM mahasiswa di Indonesia.
