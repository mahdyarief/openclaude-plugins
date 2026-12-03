# topic (thesis-check)

Plugin Claude untuk menilai dan merekomendasikan tema atau topik penelitian dengan pendekatan akademis yang dapat ditelusuri.

Cakupan saat ini: Sistem Informasi, Informatika, Teknologi, AI, dan bidang digital serumpun. Bidang lain dapat ditambahkan dengan berkas kriteria baru di `skills/topic/criteria/`.

## Cara kerja

1. Parameter (bobot dan ambang) ditetapkan dan dikunci sebelum penilaian.
2. Tiap kandidat topik dinilai pada 30 sub-kriteria FINER dengan skor 0–3 yang mengikuti kekuatan bukti.
3. Empat syarat mutlak menggugurkan kandidat bila berskor 0.
4. Pernyataan pengguna tanpa dokumen pendukung paling tinggi bernilai 2.
5. Skrip menghitung skor per kriteria, skor total berbobot, kekuatan, kelemahan, peringkat, keputusan, dan uji sensitivitas (perubahan peringkat dan perubahan keputusan saat bobot digeser).
6. Kandidat terpilih dipertajam menjadi pertanyaan penelitian dengan PICOC.

Hasil disimpan di proyek pengguna:

```
thesis-check/topic/<slug>/
├── assessment.json      skor, bukti, sumber, parameter, dan narasi (sumber data)
├── kelayakan-topik.md   dokumen untuk dibaca: Penilaian Kelayakan Topik Penelitian
└── report.md            perbandingan semua kandidat

`kelayakan-topik.md` selalu berkerangka sama: ringkasan dan keputusan, latar
belakang, rumusan masalah dan PICOC, kelayakan pelaksanaan (data, rancangan,
evaluasi, jadwal), kebaruan, etika, penilaian kelayakan, syarat dan langkah
berikutnya, referensi, lalu lampiran kertas kerja dan parameter. Kerangka,
angka, dan keputusan berasal dari skrip; narasi ditulis AI dari bukti yang sama.
```

## Pemakaian

```bash
openclaude plugin install thesis-check@mahdyarief
```

Di Claude Code:

```
/plugin install thesis-check --marketplace mahdyarief/openclaude-plugins
```

Lalu di sesi:

```
/thesis-check:topic <tema atau kandidat topik>
```

Skrip skor dapat dijalankan langsung:

```
python skills/topic/scripts/score.py thesis-check/topic/<slug>/assessment.json
python skills/topic/scripts/score.py --selftest
```

## Struktur

```
.claude-plugin/plugin.json
skills/topic/
├── SKILL.md               alur kerja dan aturan penilaian
├── criteria/digital.json  sub-kriteria, parameter bawaan, strategi perbaikan
└── scripts/score.py       perhitungan dan validasi (Python, tanpa dependensi)
```

## Dasar konseptual

| Unsur | Sumber |
|---|---|
| Kriteria FINER | Hulley et al., *Designing Clinical Research*; lembar kerja Fraser Health, SSIH, University of Colorado, University of Saskatchewan |
| PICOC | Kitchenham & Charters (2007) |
| Kelayakan proyek ML pada kriteria Feasible | Panduan kelayakan ML Google |
| Syarat mutlak terpisah dari kriteria berbobot | Kepner-Tregoe |
| Penjumlahan berbobot dan uji sensitivitas | Analisis keputusan multikriteria |
| Bobot bawaan sama rata | Dawes (1979) |

Sub-kriteria berdasar `A` pada `criteria/digital.json`, skala 0-3, ambang, dan aturan parameter adalah rancangan plugin ini.

## Keterbatasan

- Skala 0–3, ambang, batas bobot, dan aturan parameter adalah rancangan kerangka ini dan belum divalidasi secara empiris.
- Sub-kriteria berdasar `A` adalah adaptasi untuk bidang digital, bukan dari sumber FINER.
- Plugin menilai kondisi substansi topik berdasarkan bukti, sebagai satu penilaian. Penggabungan skor beberapa penilai berada di luar cakupan; selisih kecil antarkandidat sebaiknya diselesaikan dengan melengkapi bukti.
