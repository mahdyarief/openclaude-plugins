# Catatan Kuliah: Statistika Inferensial

Pertemuan 9 · Selasa, 24 November 2026 · Dr. Arif Nugroho

## Interval kepercayaan

Rata-rata sampel selalu berbeda dari rata-rata populasi. Interval kepercayaan memberi rentang yang masuk akal untuk populasi, bukan satu angka yang pasti.

> **Definisi.** Interval kepercayaan 95% adalah rentang yang, bila prosedur yang sama diulang pada banyak sampel, memuat parameter populasi pada 95% pengulangan.

Untuk rata-rata dengan simpangan baku populasi diketahui, batas interval adalah $\bar{x} \pm z_{\alpha/2}\,\frac{\sigma}{\sqrt{n}}$. Perhatikan bahwa lebar interval mengecil sebanding akar ukuran sampel, bukan sebanding $n$.

## Uji hipotesis

Uji hipotesis menjawab pertanyaan yang lebih sempit: seberapa mengejutkan data ini bila hipotesis nol benar?

> **Kesalahpahaman umum.** Nilai-p bukan peluang hipotesis nol benar. Ia peluang data seenjut ini bila hipotesis nol benar.

Langkah uji: nyatakan hipotesis, pilih taraf signifikansi, hitung statistik uji, lalu bandingkan nilai-p dengan taraf tersebut. Taraf signifikansi ditentukan sebelum data dilihat, bukan sesudah.

## Kekuatan uji

Kekuatan uji adalah peluang menolak hipotesis nol ketika hipotesis itu memang salah. Kekuatan dipengaruhi ukuran efek, ukuran sampel, dan taraf signifikansi. Studi dengan sampel kecil sering gagal menemukan efek yang nyata, bukan karena efeknya tidak ada, tetapi karena ujinya tidak cukup kuat.

| Ukuran efek | Sampel 30 | Sampel 100 |
|---|---:|---:|
| Kecil | 0,09 | 0,26 |
| Sedang | 0,35 | 0,84 |
| Besar | 0,78 | 0,99 |

## Tugas

Baca kembali studi yang kamu pilih untuk tugas besar. Hitung kekuatan ujinya dengan asumsi efek sedang, lalu tuliskan apakah kesimpulan studi itu masih dapat dipercaya bila sampelnya lebih kecil.
