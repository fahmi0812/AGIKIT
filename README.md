<div align="center">
  <img src="assets/logo.png" alt="AGIKIT Logo" width="180" />
  <h1>AGIKIT</h1>
  <p><strong>Antigravity-Native Modular Plugin Kit</strong> — 7 Plugin Independen &bull; 41 Skill Terkurasi</p>
</div>

Kit 7 plugin modular (41 skill kurasi) yang dirancang **khusus untuk Google Antigravity** tanpa bertabrakan dengan 5 plugin resmi Antigravity Marketplace (`egm`, `superpowers`, `modern-web-guidance-plugin`, `chrome-devtools-plugin`, `scientific-literature`), disertai panduan *Copy-Paste Prompt Install* untuk **Antigravity** maupun **harness lain**.

---

## Prompt Install 1 — Google Antigravity (Linux / macOS / Windows)

Salin dan tempel prompt berikut ke agen **Google Antigravity** Anda:

```text
Clone atau buka repositori AGIKIT (https://github.com/fahmi0812/AGIKIT.git), lalu pasang 7 plugin Antigravity:

1. Jika folder `AGIKIT` belum ada di lokal, clone repositorinya dulu lalu jalankan installer sesuai OS:
   git clone https://github.com/fahmi0812/AGIKIT.git && cd AGIKIT
   - Linux / macOS (tanpa wajib Node.js):
     bash scripts/install.sh --scope global --packs all
   - Windows / lintas OS (Node.js 22+):
     node scripts/install.mjs --scope global --packs all
   (Gunakan `--scope workspace` jika hanya ingin memasang ke workspace aktif di `.agents/plugins/`).
2. Pastikan 5 plugin resmi Antigravity Marketplace berikut aktif di Plugins Manager agar melengkapi AGIKIT:
   - `egm` (`antigravity-plugins-official/plugin/egm`)
   - `superpowers` (`antigravity-plugins-partners/plugin/superpowers`)
   - `modern-web-guidance-plugin` (`antigravity-plugins-official/plugin/modern-web-guidance-plugin`)
   - `chrome-devtools-plugin` (`antigravity-plugins-official/plugin/chrome-devtools-plugin`)
   - `scientific-literature` (`antigravity-plugins-official/plugin/scientific-literature`)
3. Jangan menyunting `~/.gemini/config/config.json` secara manual.
4. Verifikasi daftar plugin aktif dan konfirmasikan bahwa 7 plugin `agikit-*` serta 41 skill-nya sudah terdeteksi.
```

---

## Prompt Install 2 — Another Harness (Claude Code / OpenCode / Cursor / Codex)

Salin dan tempel prompt berikut ke agen **Claude Code, OpenCode, Cursor, atau Codex** Anda:

```text
Clone repositori AGIKIT (https://github.com/fahmi0812/AGIKIT.git), pasang skill pilihan ke direktori standar harness saya, lalu arahkan komponen inti yang di Antigravity berasal dari Marketplace ke repo upstream resminya:

1. Jika folder `AGIKIT` belum ada di lokal, clone dulu:
   git clone https://github.com/fahmi0812/AGIKIT.git

2. Salin folder `skills/<nama-skill>/` dari paket yang saya pilih di `AGIKIT/plugins/<plugin>/skills/` ke direktori skill harness target:
   - Claude Code: `~/.claude/skills/`
   - OpenCode: `~/.opencode/skills/`
   - Cursor: `.cursor/skills/`
   - Codex: `~/.codex/skills/`
   Catatan: untuk `agikit-3d-blender` (`blender-director` / `blender-modeler`), salin juga folder `AGIKIT/plugins/agikit-3d-blender/skills/references/` ke `references/` sejajar di direktori tujuan agar tautan `../references/*.md` tetap valid.

3. Pasang atau adaptasikan pengganti plugin Antigravity Marketplace dari repositori upstream resmi berikut:
   - Superpowers (planning/TDD/debugging): https://github.com/obra/superpowers
   - EGM (design/document review loop): https://github.com/google/elephant-goldfish-model
   - Modern Web Guidance: https://github.com/GoogleChrome/modern-web-guidance
   - Chrome DevTools MCP: https://github.com/ChromeDevTools/chrome-devtools-mcp

4. Catatan adaptasi manual untuk non-Antigravity:
   - Sub-agen `AGIKIT/plugins/agikit-loopdesign/agents/agikit-design-critic.md` memakai format frontmatter Antigravity; sesuaikan frontmatter-nya jika harness tujuan memakai format sub-agen berbeda.
   - Plugin akademik `scientific-literature` berasal dari Antigravity Marketplace dan tidak memiliki paket skill lintas-harness mandiri; gunakan skrip lokal `AGIKIT/plugins/agikit-kuliah/skills/naskah-id/scripts/openalex.py` (OpenAlex/Crossref) atau hubungkan MCP riset secara manual.
```

---

## Daftar 7 Plugin Independen (41 Skill)

Setiap plugin berdiri sendiri tanpa ketergantungan lintas-plugin dan memuat maksimal 7 skill agar konteks awal agen tetap ramping:

| Plugin | Deskripsi | Isi Skill & Komponen |
|---|---|---|
| `agikit-loopdesign` | Siklus review UI & Three.js berbasis render, gate deterministik, kritik red-team, dan anti-AI-slop | `loopdesign`, `loopdesign-3d`, `design-md`, `design-assets`, `impeccable`, `emil-design-eng`, `figcraft-snapshot` + sub-agen `agikit-design-critic` + skrip CDP/Gate Node.js 22+ |
| `agikit-fullstack` | Diagram arsitektur, OWASP/pre-commit check, Gemini API, & adaptive docs pack (Lite/Standard/Full) | `archify`, `stack-diagram`, `owasp-security`, `gemini-api`, `security-precheck`, `docs-pack` + `rules/AGENTS.md` |
| `agikit-stitch` | Integrasi resmi Google Labs Stitch MCP & SDK (`DESIGN.md`, generasi UI, migrasi kode, & React AST) | `generate-design`, `manage-design-system`, `extract-design-md`, `code-to-design`, `extract-static-html`, `upload-to-stitch`, `react-components` + `mcp_config.example.json` |
| `agikit-motion-video` | Animasi GSAP React/timeline, scrollytelling, Remotion video, & motion graphics | `gsap-react`, `gsap-timeline`, `scroll-craft`, `remotion-best-practices`, `motionmaxxing`, `video-shotcraft` |
| `agikit-3d-blender` | Visualisasi Three.js, 3D teardown simulator, vendor-agnostic scroll-world, & alur produksi Blender | `3dviz-pro-max`, `scroll-world`, `teardown`, `blender-director`, `blender-modeler` + `skills/references/` + `mcp_config.example.json` |
| `agikit-kuliah` | Penulisan ilmiah Indonesia (EYD V/KBBI), bimbingan tesis, laporan, & slide kuliah | `naskah-id`, `humanizer-indonesia`, `thesis-advisor`, `laporan-generator`, `course-slides` + `rules/AGENTS.md` |
| `agikit-codebase` | Audit arsitektur *deep modules*, simplifikasi berbasis bukti, *blast radius*, pengunci bug struktural, & review adversarial | `improve-codebase-architecture`, `simplify-codebase`, `blast-radius`, `correct`, `interrogate` |

## Instalasi di Linux / macOS & Windows

### 1. Linux / macOS (`scripts/install.sh` — Zero Dependency)

Tidak perlu Node.js untuk memasang atau mencopot plugin di Linux/macOS:

```bash
# Pratinjau instalasi global tanpa menulis file
bash scripts/install.sh --scope global --packs all --dry-run

# Pasang seluruh 7 plugin ke ~/.gemini/config/plugins/
bash scripts/install.sh --scope global --packs all

# Pasang paket tertentu saja ke workspace aktif (.agents/plugins/)
bash scripts/install.sh --scope workspace --packs loopdesign,fullstack

# Hapus paket tertentu atau seluruh plugin agikit-*
bash scripts/install.sh --scope global --uninstall --packs kuliah
bash scripts/install.sh --scope global --uninstall
```

### 2. Windows & Lintas OS (`scripts/install.mjs` — Node.js `>= 22.0.0`)

```bash
# Pratinjau instalasi global tanpa menulis file
node scripts/install.mjs --scope global --packs all --dry-run

# Pasang seluruh 7 plugin ke ~/.gemini/config/plugins/
node scripts/install.mjs --scope global --packs all

# Pasang paket tertentu saja ke workspace aktif (.agents/plugins/)
node scripts/install.mjs --scope workspace --packs loopdesign,fullstack

# Hapus paket tertentu atau seluruh plugin agikit-*
node scripts/install.mjs --scope global --uninstall --packs kuliah
node scripts/install.mjs --scope global --uninstall
```

### Opsi CLI (berlaku untuk `install.sh` & `install.mjs`)
- `--scope global|workspace` (default: `global`)
- `--target-dir <path>` (mengesampingkan `--scope` untuk direktori tujuan kustom)
- `--packs all|<csv>` (menerima nama pendek `loopdesign,fullstack,stitch,codebase,motion-video,3d-blender,kuliah` maupun nama penuh `agikit-*`)
- `--dry-run` (simulasi tanpa menyentuh disk)
- `--uninstall` (menghapus hanya direktori ber-prefix `agikit-*`)

### Catatan Khusus Linux
- **Direktori Antigravity:** plugin global berada di `~/.gemini/config/plugins/` dan konfigurasi MCP di `~/.gemini/config/mcp_config.json` (disarankan `chmod 600 ~/.gemini/config/mcp_config.json` bila menyimpan API key Stitch).
- **Node.js 22+ (opsional untuk menjalankan skrip `loopdesign`, `validate.mjs`, & `test.mjs`):** pasang cepat via `nvm install 22` atau package manager distro Anda.
- **Browser headless `loopdesign` (CDP):** jika Chrome/Chromium tidak terdeteksi otomatis di Linux, set variabel lingkungan `CHROME_PATH=/usr/bin/google-chrome` atau `/usr/bin/chromium`.

## Aktivasi Google Stitch MCP (Opsional untuk `agikit-stitch`)

Tambahkan blok berikut ke `~/.gemini/config/mcp_config.json` (API key diambil dari `https://stitch.withgoogle.com` → **Settings → API Keys**, jangan simpan key di repositori Git):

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

## Alur `loopdesign` & `.agikit/library/`

1. Periksa `.agikit/library/` terlebih dulu pada proyek aktif sebelum memasang komponen luar.
2. Pilih komponen nyata lewat `design-assets` dan kunci kontrak visual di `DESIGN.md` via `design-md`.
3. Jalankan gate deterministik via `plugins/agikit-loopdesign/skills/loopdesign/scripts/design-loop.mjs` (`--target`, `--design DESIGN.md`, `--workspace .`), lalu panggil sub-agen `agikit-design-critic`.
4. Hanya jika gate mengembalikan `state: "DONE"` **dan** semua skor kritik `>= 8` (0 pola AI-slop, maks 8 ronde), simpan section ke `.agikit/library/<section>/` (`code/`, `style.md`, `screenshot.jpg`, `meta.json`).

## Validasi & Pengujian

```bash
node scripts/validate.mjs
node scripts/test.mjs --suite all
```
