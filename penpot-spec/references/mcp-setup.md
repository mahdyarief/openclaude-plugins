# Koneksi Penpot

Gunakan [MCP resmi](https://help.penpot.app/mcp/) milik client. Pertahankan konfigurasi self-hosted yang sudah ada. Jangan mencetak URL bertoken atau menyalin kredensial antar-client.
Untuk ekspor, pilih sesi yang benar, cek file dan halaman secara baca-saja, lalu pertahankan tab aktif sampai ekspor selesai. Snapshot lokal tidak memerlukan koneksi.

Urutan deteksi CLI ialah PENPOT_MCP_URL, ~/.agents/mcp.json, ~/.claude.json lalu URL literal pada bagian mcp_servers.penpot di ~/.codex/config.toml. CLI mendukung endpoint HTTP lokal atau HTTPS yang menerima request langsung. Untuk client OAuth tanpa URL mandiri, gunakan URL berkunci dari Integrations melalui variabel lingkungan privat. Jangan tempel kunci di chat, log atau argumen perintah. setup dan doctor hanya membaca konfigurasi.
