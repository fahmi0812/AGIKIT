---
name: stitch-ui
description: 'Buat UI dari gambar referensi: audit screenshot jadi design.md + Stitch prompt + index.html, lalu prompting modular di Google Stitch. Use for Stitch UI generation, design.md extraction, UI prototype from a screenshot. Stitch/Gems/Vcraft are external tools — this skill only produces the artifacts.'
license: MIT
---

# Stitch UI: dari gambar referensi ke UI di Google Stitch

Bangun antarmuka dari sebuah gambar referensi (screenshot dashboard, landing
page, aplikasi) lewat alur 6 langkah: fondasi → PRD → audit gambar →
prototipe → prompting modular di Stitch → (opsional) migrasi ke Vcraft.

## Batas yang jujur — baca dulu

**Skill ini tidak menjalankan Google Stitch, Gemini Gems, atau Vcraft secara langsung.**
Tidak ada API Stitch maupun MCP Stitch/Gems/Vcraft bawaan. Skill ini **hanya menghasilkan tiga artefak** di workspace Anda:

1. `design.md` — spesifikasi token dan komponen dari gambar referensi.
2. Stitch prompt — teks prompt siap tempel ke Google Stitch (browser).
3. `index.html` — prototipe statis yang bisa dibuka di browser lokal.

Pengguna membuka Stitch, Gems, atau Vcraft di browsernya sendiri dan menempelkan artefak itu di sana. Jangan mengklaim ada koneksi, API, atau integrasi otomatis ke alat-alat tersebut, dan jangan mengarang URL, harga, atau fitur yang tidak dapat diverifikasi.

## Alur 6 langkah

### Langkah 1 — Fondasi: token + atomic design

Jangan lompat langsung ke tata letak halaman penuh. Susun dulu:

- **Foundation (token desain):** palet warna, skala tipografi, aturan spasi, elevasi/shadow, radius sudut.
- **Atomic design:** Atom (tombol, input, label, ikon) → Molekul (search bar = input + ikon + tombol) → Organism (navbar, header, card produk).
- **Design system:** fondasi + komponen atomic dalam satu pustaka terpusat.

Jika pengguna sudah memiliki PRD dan spesifikasi visual (`DESIGN.md` / `DESIGN_SYSTEM.md`), pakai itu sebagai fondasi dan jangan membuat token baru yang bertabrakan.

### Langkah 2 — PRD sebagai prasyarat

UI tanpa PRD akan melebar tanpa batas. Sebelum audit gambar, pastikan ada PRD: daftar fitur, hierarki kebutuhan pengguna, dan batasan teknis. Jika belum ada, susun ringkasan PRD dari catatan fitur pengguna terlebih dulu (atau gunakan `superpowers` brainstorming/planning sebelum implementasi).

### Langkah 3 — Audit gambar referensi → 3 artefak

Pengguna melampirkan gambar referensi (mis. screenshot dashboard). Audit visualnya dan hasilkan ketiganya:

1. **Stitch prompt** — prompt terstruktur untuk Google Stitch (lihat [stitch-prompt-template.md](references/stitch-prompt-template.md)).
2. **`design.md`** — spesifikasi lengkap: token warna, rasio ukuran, grid, komponen (lihat [design-md-template.md](references/design-md-template.md)).
3. **`index.html`** — prototipe statis yang rapi dan siap dibuka di browser lokal.

Aturan audit:
- Ekstrak hanya yang benar-benar terlihat di gambar; jangan mengarang warna, font, atau komponen yang tidak ada. Bila ragu, tulis `[tidak jelas di gambar — konfirmasi pengguna]`.
- Ganti tipografi bawaan yang generik dengan pasangan font berkarakter (mis. Satoshi, Clash Display, General Sans dari fontshare.com).
- Sebutkan inkonsistensi yang terlihat (mis. dua ukuran tombol berbeda untuk fungsi yang sama) dan usulkan satu token yang seragam.
- Simpan artefak di folder kerja proyek pengguna (mis. `design/design.md`, `design/stitch-prompt.md`, `design/index.html`).

### Konsultasi `modern-web-guidance-plugin` sebelum menulis `index.html`

Pola yang terlihat di gambar referensi belum tentu memakai pola HTML/CSS modern. Sebelum menulis `index.html`, konsultasikan kebutuhan komponen UI (dialog, popover, tabel, form, aksesibilitas, Core Web Vitals) ke plugin Marketplace **`modern-web-guidance-plugin`** terlebih dulu agar tidak mengulang pola legacy.

### Langkah 4 — Motion & Penyempurnaan Visual dari HTML Statis

`index.html` dari langkah 3 dapat disempurnakan dengan animasi dan loop evaluasi visual:
- Untuk evaluasi render, gate deterministik, dan kritik visual anti-AI-slop, delegasikan ke plugin **`agikit-loopdesign`** (skill `loopdesign`, `design-md`, `impeccable`, `emil-design-eng`).
- Untuk animasi scroll/timeline GSAP atau video showcase, delegasikan ke plugin **`agikit-motion-video`**.

### Langkah 5 — Prompting modular di Google Stitch

Dua prasyarat wajib sebelum membuka Stitch: **PRD** (langkah 2) dan **`design.md`** (langkah 3). Masukkan `design.md` ke Stitch sebagai pedoman visual global, lalu **jangan** memasukkan seluruh PRD sekaligus dalam satu prompt panjang. Pecah menjadi prompt modular per bagian:

1. **Navigasi + header** — tempel prompt spesifikasi nav/header ke Stitch.
2. **Konten utama** — prompt main grid / card list.
3. **Pendukung + footer** — prompt elemen pendukung dan footer.

Sediakan tiap prompt sebagai blok kode siap salin.

### Langkah 6 — Migrasi ke Vcraft (opsional)

Jika pengguna membutuhkan alternatif Figma open-source jangka panjang, sarankan Vcraft sebagai rekomendasi eksternal yang dipasang sendiri oleh pengguna. Jika pengguna memilih tetap di Stitch, langkah 5 sudah cukup.

## Delegasi

| Topik | Delegasi ke |
|---|---|
| Standar HTML/CSS/JS modern & aksesibilitas | Marketplace `modern-web-guidance-plugin` |
| Siklus render → gate → kritik visual & kontrak `DESIGN.md` | Plugin `agikit-loopdesign` (`loopdesign`, `design-md`, `design-assets`, `impeccable`) |
| Diagram arsitektur / aliran data aplikasi | [archify](../archify/SKILL.md) atau [stack-diagram](../stack-diagram/SKILL.md) |
| Perencanaan & spesifikasi fitur sebelum coding | Marketplace `superpowers` |

## Guardrails

- Jangan mengklaim Stitch, Gems, atau Vcraft dapat dijalankan atau diotomasi langsung dari agen.
- Jangan menulis secret, API key, atau endpoint privat ke `design.md`, prompt, atau `index.html` (gunakan placeholder seperti `[API_BASE_URL]`).
- Jangan mengarang isi gambar referensi; tandai bagian yang tidak jelas untuk dikonfirmasi pengguna.
- Satu gambar referensi per sesi audit; gunakan `design.md` yang sama agar token tetap konsisten.
