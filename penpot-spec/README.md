# penpot-spec

Kerjakan desain dan revisi di Penpot. Selama desain masih ditinjau, implementasi memakai snapshot final terakhir. Setelah pengguna menyetujui versi yang sedang dibuka, ekspor satu halaman lengkap. Perbarui snapshot hanya setelah revisi berikutnya final.

## Instalasi

Butuh Node.js 22.13+ untuk CLI. Untuk perbandingan gambar siapkan Python 3 dengan Pillow. Untuk screenshot URL siapkan Chrome atau set CHROME_PATH ke executable Chromium. Perintah berikut dijalankan dari root repo openclaude-plugins. Pilih client yang dipakai.

```sh
codex plugin marketplace add "$PWD"
codex plugin add penpot-spec@mahdyarief

claude plugin marketplace add "$PWD"
claude plugin install penpot-spec@mahdyarief
```

Jika marketplace mahdyarief sudah terdaftar dari repo ini, lewati langkah add marketplace. Mulai sesi baru setelah instalasi. Semua skill manual. Gunakan pemilih skill Codex atau /penpot-spec:spec-review di Claude Code. CLI juga bisa dipakai langsung dari checkout tanpa instalasi.

## Alur kerja

1. Gunakan penpot-ai-kit untuk membuat atau mengubah desain di Penpot dan **spec-review** untuk [review sebelum persetujuan](references/design-review.md). Tidak ada sinkronisasi otomatis.
2. **spec-setup** memeriksa [koneksi resmi](references/mcp-setup.md). CLI mandiri perlu endpoint yang dapat diakses langsung. Pertahankan tab Penpot aktif selama ekspor. Periksa nama dan ID halaman. Jangan mengedit desain saat ekspor.
3. **spec-export** untuk desain pertama yang disetujui. **spec-sync** untuk revisi yang disetujui. Flag --final adalah pernyataan persetujuan pemanggil, bukan status yang dibaca dari Penpot. Satu folder khusus per halaman. Sync mengganti seluruh folder dan menyimpan versi lama di sebelahnya. Jangan taruh kode di folder snapshot.
4. Putuskan MCP. **spec-inspect**, **spec-tokens**, **spec-assets** dan **design-fidelity** bekerja dari [snapshot lokal](references/snapshot.md). Ikuti [aturan implementasi](references/implementation-rules.md) dan [pemetaan CSS](references/penpot-to-css.md).
5. **spec-verify** mengukur perbedaan. **spec-fix** memandu agent memperbaiki sumber aplikasi dan mengulang pengukuran. Tidak ada mutasi otomatis dari CLI. Perubahan desain selalu kembali ke Penpot.

```sh
CLI="$PWD/penpot-spec/scripts/cli.mjs"
SPEC="/path/to/project/design/penpot-spec"
node "$CLI" doctor
node "$CLI" status
# Pilih satu sesuai tahap persetujuan
node "$CLI" export --out "$SPEC" --final --svg --assets
node "$CLI" sync --out "$SPEC" --final

node "$CLI" validate --out "$SPEC"
node "$CLI" list --out "$SPEC"
node "$CLI" inspect 01-login --out "$SPEC"
node "$CLI" search "Server Region" --out "$SPEC"
node "$CLI" tokens --out "$SPEC"
node "$CLI" assets 01-login --out "$SPEC"
node "$CLI" verify 01-login --out "$SPEC" --url "http://localhost:5599/mobile/#/login" --wait "input"
node "$CLI" verify 01-login --out "$SPEC" --actual /path/to/login.png
```

## Batas dan pemeriksaan

- setup dan doctor bersifat diagnostik. sessions bergantung fitur server. Tidak ada hook, polling atau penyalinan kredensial.
- JSON dan PNG 1× per board selalu disertakan. --svg menambah SVG board. --assets merender path dan svg-raw ke SVG serta layer dengan image fill ke PNG. File font dan berkas gambar mentah tidak ikut. Style pada tokens ialah frekuensi hasil pengamatan, bukan daftar token bernama dari library.
- Sync membaca ulang pohon tiap board dan menggunakan ulang gambar bila hash pohon sama. Gunakan --refresh bila font, komponen eksternal atau renderer berubah. Snapshot lama tanpa hash dirender ulang saat sync pertama. rebuild menghitung ulang manifest dari daftar board yang ada tanpa koneksi.
- [Verifikasi](references/visual-fidelity.md) menghasilkan visual-report per board. Gunakan --report dengan folder baru di luar snapshot. Exit 0 berarti lolos, 1 berarti gagal menjalankan, 2 berarti piksel berbeda melebihi --tolerance per kanal (default 0). Mode URL memakai profil Chrome baru, DPR 1. Gunakan --actual untuk sesi login atau state khusus.
- Jalankan `node --test penpot-spec/tests/**/*.test.mjs` dari root repo. Tes menggunakan data sementara dan tidak terhubung ke akun Penpot.

## Struktur

- plugin.json dan .claude-plugin/plugin.json memuat identitas paket.
- skills/ berisi SKILL.md dan agents/openai.yaml untuk setiap alur manual.
- scripts/cli.mjs menangani argumen. Modul connection/, extraction/, analysis/ dan verification/ menangani masing-masing tahap.
- references/ memuat pedoman desain dan kode. tests/ memuat tes lokal.
