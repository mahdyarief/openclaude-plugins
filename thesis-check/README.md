# thesis-check

Satu pintu untuk tesis atau artikel Sistem Informasi, dari topik sampai review. Cukup satu instal dan satu perintah awal:

```
/thesis-check:thesis [path naskah atau tema]
```

Skill `thesis` menentukan Anda sedang di tahap mana, lalu menjalankan alat yang tepat:

| Tahap | Alat | Dari plugin |
|---|---|---|
| 1. Topik | `/thesis-check:topic`: FINER berskor bukti, syarat mutlak, matriks keputusan, RQ PICOC ([dok](docs/topic.md)) | thesis-check |
| 2. Tinjauan pustaka (Bab 2) | `/thesis-check:slr`: Kitchenham untuk proses, PRISMA 2020 untuk pelaporan ([dok](docs/slr.md)); `sr-screener` untuk set besar | thesis-check, academic-research-skills |
| 3. Keselarasan proposal atau artikel (Bab 1 sampai 3) | `/thesis-check:dsrm`: rantai DSRM dengan kutipan yang dicocokkan skrip, klaim dibanding bukti, skor, rubrik R1 sampai R5 ([dok](docs/dsrm.md)) | thesis-check |
| 4. Pemeriksaan formal tesis | `research_os` paper-assist: halaman depan, abstrak, caption, gaya sitasi, tata letak | paper-assist |
| 5. Review sebelum ke pembimbing atau jurnal | `/ars-citation-check`, `/ars-reviewer` | academic-research-skills |

paper-assist dan academic-research-skills dipasang otomatis sebagai dependensi. Setiap plugin tetap dirawat terpisah: thesis-check dan paper-assist di repo ini, academic-research-skills disinkronkan dari upstream-nya.

Skrip thesis-check memakai Python 3.8+ dengan pustaka standar saja. Angka, skor, dan putusan selalu dihitung skrip, bukan model. Skor dari alat yang berbeda tidak pernah digabung menjadi satu nilai.

## Plugin terkait

thesis-check adalah pintu depan sebuah paket tiga plugin. Dua plugin lain ikut terpasang sebagai dependensi dan tetap dirawat terpisah:

| Plugin | Peran | Hubungannya dengan thesis-check |
|---|---|---|
| [paper-assist](../paper-assist) | Menulis di workspace LaTeX, dan cek formal tesis (`research_os`) | thesis-check memeriksa isi (masalah, RQ, artefak, evaluasi); paper-assist memeriksa bentuk (halaman depan, abstrak, caption, gaya sitasi, tata letak) |
| [academic-research-skills](../academic-research-skills) | Cek sitasi dan simulasi review (`/ars-citation-check`, `/ars-reviewer`); `sr-screener` untuk penyaringan SLR berskala besar | Dipakai setelah naskah selaras dan lolos cek formal. Salinan dari upstream, disinkronkan mingguan |

Urutan untuk tesis: thesis-check (topik, Bab 2, Bab 1 sampai 3) → paper-assist (cek formal) → academic-research-skills (review). README kedua plugin itu juga menautkan balik ke sini.

## Pemakaian

```bash
openclaude plugin install thesis-check@mahdyarief
```

Di Claude Code:

```
/plugin install thesis-check --marketplace mahdyarief/openclaude-plugins
```

## Uji

CI menjalankan perintah berikut setiap ada perubahan di `thesis-check/`:

```bash
python skills/topic/scripts/score.py --selftest
python skills/dsrm/scripts/score.py --selftest
python -m unittest discover tests
```

## Data pribadi

Simpan naskah, ulasan, dan hasil pemeriksaan tesis Anda di proyek tesis, bukan di repo plugin. Bila terpaksa di sini, taruh di `thesis-check/private/`: folder itu diabaikan git.

## Asal

Plugin ini menggabungkan tiga plugin yang sebelumnya terpisah. Perintah lamanya tidak berlaku lagi:

| Dulu | Sekarang |
|---|---|
| `topic-check` 0.4.2, `/topic-check:assess` | `/thesis-check:topic` |
| `slr-assist` 1.0.0, `/slr` | `/thesis-check:slr` |
| `dsrm-checker` 0.1.0, `/dsrm-checker:check` | `/thesis-check:dsrm` |

Hasil di proyek pengguna sekarang disimpan di `thesis-check/topic/<slug>/` dan `thesis-check/dsrm/<slug>/`. Folder SLR tetap dipilih peneliti.
