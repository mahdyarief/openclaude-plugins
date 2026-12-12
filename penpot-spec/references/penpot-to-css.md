# Pemetaan awal ke CSS

Baca flex induk bersama layoutChild. Petakan arah, padding, gap dan alignment sesuai sumbu. Bedakan pengisian ruang di sumbu utama dengan stretch di sumbu silang.
Gunakan ukuran dan posisi terhadap induk untuk memeriksa hasil. Hindari absolute positioning untuk isi yang mengalir.
Periksa satuan lineHeight dan letterSpacing sebelum konversi. Perhitungkan posisi stroke saat menghitung box model.

| Field | Pemeriksaan |
|---|---|
| flex.dir, wrap | flex-direction, flex-wrap |
| rowGap, columnGap | row-gap dan column-gap secara terpisah |
| topPadding … leftPadding | padding per sisi sesuai urutan CSS |
| px, py | offset terhadap parent, bukan koordinat kanvas x dan y |
| radius.tl/tr/br/bl | border-radius per sudut dalam urutan tersebut |
| text.characters | pertahankan spasi dan baris sesuai sumber |
| fills, strokes, shadows | urutan lapisan, opacity, alignment dan clipping |

Jika data tidak lengkap, ukur dari PNG dan tandai hasil sebagai estimasi. Jangan memaksa angka yang berbeda menjadi token terdekat.
