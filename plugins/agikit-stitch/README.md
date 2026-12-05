# AGIKIT Google Stitch — Panduan Aktivasi Stitch MCP & SDK

Plugin `agikit-stitch` membungkus **7 skill resmi** dari [`google-labs-code/stitch-skills`](https://github.com/google-labs-code/stitch-skills) (`Apache-2.0`) untuk menghubungkan Google Stitch (`https://stitch.withgoogle.com`) langsung ke **Google Antigravity**.

## 1. Aktivasi Stitch MCP di Antigravity

Tambahkan konfigurasi server MCP resmi (`https://stitch.googleapis.com/mcp`) ke berkas global **`C:\Users\Singularity\.gemini\config\mcp_config.json`** (atau `~/.gemini/config/mcp_config.json` di macOS/Linux):

### Opsi A — Menggunakan Stitch API Key (Paling Praktis)
1. Buka **[stitch.withgoogle.com](https://stitch.withgoogle.com)** → **Settings → API Keys** untuk membuat API key.
2. Tempelkan blok berikut ke `~/.gemini/config/mcp_config.json` (Anda bisa menamai server `"stitch"` atau `"agikit-stitch"`, keduanya didukung oleh `allowed-tools` skill):
   ```json
   {
     "mcpServers": {
       "agikit-stitch": {
         "serverUrl": "https://stitch.googleapis.com/mcp",
         "headers": {
           "X-Goog-Api-Key": "YOUR_STITCH_API_KEY"
         }
       }
     }
   }
   ```
   *(Jangan pernah menaruh API key asli ke repositori Git — lihat contoh di [mcp_config.example.json](mcp_config.example.json).)*

### Opsi B — Menggunakan Google Cloud OAuth
```bash
gcloud auth login
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
gcloud beta services mcp enable stitch.googleapis.com
```

Setelah konfigurasi tersimpan, restart Antigravity atau cek menu **Customizations → Installed → MCP Servers**, lalu uji dengan prompt:
> *"List all my Google Stitch projects"*

## 2. CLI & SDK Resmi Pendamping (Opsional)

- **CLI resmi (`@google/stitch`)**:
  ```bash
  npm install -g @google/stitch
  stitch login
  ```
- **SDK Node.js / TypeScript (`@google/stitch-sdk`)**:
  ```bash
  npm install @google/stitch-sdk
  ```
  Gunakan variabel lingkungan `STITCH_API_KEY` untuk men-generate layar, membuat varian, atau mengunduh HTML/screenshot secara terprogram.
