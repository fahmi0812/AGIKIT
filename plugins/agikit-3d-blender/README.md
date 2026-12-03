# AGIKIT 3D & Blender — Panduan Aktivasi MCP Opsional

Plugin `agikit-3d-blender` membawa 5 skill produksi Three.js dan Blender (`3dviz-pro-max`, `scroll-world`, `teardown`, `blender-director`, `blender-modeler`) beserta referensi teknis bersama di `skills/references/`.

Server MCP eksternal **dinonaktifkan secara default** agar plugin tetap berjalan tanpa error meskipun Blender atau CLI eksternal belum terpasang.

## Cara Mengaktifkan MCP Opsional

1. **Blender MCP (`agikit-blender`, via `ahujasid/mcp-for-blender`):**
   - Pastikan Blender (`3.0+`) dengan add-on `blender-mcp` serta `uv` / `uvx` sudah terpasang di mesin Anda.
   - Salin konfigurasi dari [mcp_config.example.json](mcp_config.example.json) ke konfigurasi MCP Antigravity Anda, lalu ubah `"disabled": true` menjadi `"disabled": false` pada entri `agikit-blender`.

2. **gflow-cli (`agikit-gflow`):**
   - Pastikan binary `gflow-cli` tersedia di `PATH` dan variabel lingkungan `GOOGLE_API_KEY` telah disetel di shell Anda (jangan menulis API key langsung di file JSON).
   - Ubah `"disabled": true` menjadi `"disabled": false` pada entri `agikit-gflow`.
