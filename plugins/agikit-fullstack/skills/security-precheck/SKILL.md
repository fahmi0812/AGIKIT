---
name: security-precheck
description: "Deterministic pre-commit security audit for staged changes and edited files: scans hardcoded secrets (Google/OpenAI/GitHub tokens, private keys, staged .env), flags destructive commands, checks common AI-generated code vulnerabilities (SQLi, XSS, path traversal, SSRF, unsafe eval/exec), and outputs PASS|WARN|BLOCK."
license: MIT
---

# Security Precheck (Pra-Commit & Pra-Eksekusi)

Jalankan pemeriksaan ini sebelum melakukan commit, mem-push repositori publik, atau mengesahkan perubahan pada auth, parser input, eksekusi shell, dan file konfigurasi.

## 1. Pemindaian Secret & Kredensial (Status: `BLOCK` jika ditemukan)

Periksa seluruh diff (`git diff --cached` / `git diff`) dan berkas baru terhadap pola berikut:

| Kategori | Pola Regex / Indikator |
|---|---|
| Google / Gemini API Key | `AIza[0-9A-Za-z_-]{35}` |
| OpenAI / Sk-style Key | `sk-[A-Za-z0-9_-]{20,}` |
| GitHub Token | `(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}` |
| AWS Access Key | `AKIA[0-9A-Z]{16}` |
| Private Key Material | `-----BEGIN [A-Z ]*PRIVATE KEY-----` |
| Berkas Environment Ter-stage | `.env`, `.env.local`, `.env.production`, `*.pem`, `*.key`, `credentials.json` di daftar file ter-stage |

Jika ada satu kecocokan nyata (bukan placeholder contoh seperti `<API_KEY>` atau `${ENV_VAR}`): tetapkan **BLOCK**, minta pengguna mencabut/memindahkan secret ke environment variable atau `.gitignore`.

## 2. Daftar Perintah Destruktif (Wajib Konfirmasi Eksplisit → `BLOCK` jika tanpa persetujuan)

Tolak eksekusi otomatis untuk perintah berikut kecuali diminta eksplisit oleh pengguna dengan target yang jelas:
- Penghapusan masif: `rm -rf /`, `rm -rf ~`, `rm -rf *`, `Remove-Item -Recurse -Force` pada direktori induk/root.
- Penulisan ulang sejarah Git berbahaya: `git reset --hard`, `git push --force`, `git push -f` ke branch utama, `git clean -fdx` pada repo aktif.
- Operasi basis data destruktif: `DROP DATABASE`, `DROP TABLE` tanpa migrasi eksplisit, `TRUNCATE` produksi.

## 3. Checklist Kerentanan Kode AI (`PASS | WARN | BLOCK`)

Periksa file yang diubah terhadap 5 cacat klasik kode hasil generasi LLM:
1. **SQL Injection**: Interpolasi string pada query (`"SELECT ... " + userInput` / template literal SQL mentah). Wajib pakai *parameterized queries* / ORM binding → `BLOCK`.
2. **XSS (Cross-Site Scripting)**: `dangerouslySetInnerHTML`, `innerHTML =`, `outerHTML =`, atau `v-html` dengan data tak tersanitasi → `BLOCK`.
3. **Path Traversal**: Penggabungan path input pengguna (`path.join(base, req.query.file)`) tanpa memeriksa `path.resolve(target).startsWith(path.resolve(base) + path.sep)` → `BLOCK`.
4. **SSRF (Server-Side Request Forgery)**: `fetch(userUrl)` / `axios.get(userUrl)` tanpa validasi skema (`https:` saja) dan penolakan IP privat/loopback (`127.0.0.1`, `169.254.x.x`, `10.x.x.x`) → `WARN` atau `BLOCK` pada endpoint publik.
5. **Unsafe Code/Command Execution**: `eval()`, `new Function()`, `child_process.exec()` / `shell=True` dengan argumen dinamis (pakai `execFile`/`spawn` dengan array argumen tanpa shell) → `BLOCK`.

## Format Output Wajib

```text
STATUS: PASS | WARN | BLOCK
SECRETS: <0 atau daftar file:baris>
DESTRUCTIVE_COMMANDS: <none atau daftar perintah>
VULNERABILITIES:
- [BLOCK|WARN] <file>:<line> — <kategori> — <perbaikan ringkas>
NEXT_ACTION: <aman lanjut commit | perbaiki temuan BLOCK dulu>
```
