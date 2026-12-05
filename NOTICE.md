# NOTICE — Atribusi Lisensi & Sumber Hulu AGIKIT

`AGIKIT` mengemas 41 skill ke dalam 7 plugin modular untuk Google Antigravity: **37 skill hasil porting** (dari repositori lokal `Lumitome` dan `google-labs-code/stitch-skills`) serta **4 skill native baru** berlisensi `MIT`.

## Skill Native Baru (MIT)

| Plugin | Skill / Agen | Lisensi | Keterangan |
|---|---|---|---|
| `agikit-loopdesign` | `skills/loopdesign-3d` | MIT | Workflow review side-by-side scene Three.js / R3F / drei |
| `agikit-loopdesign` | `skills/design-md` | MIT | Penulis kontrak `DESIGN.md` kompatibel `parseDesignFile()` |
| `agikit-loopdesign` | `agents/agikit-design-critic.md` | MIT | Adaptasi sub-agen kritikus visual read-only untuk Antigravity |
| `agikit-fullstack` | `skills/gemini-api` | MIT | Panduan resmi `@google/genai` & `google-genai` |
| `agikit-fullstack` | `skills/security-precheck` | MIT | Checklist audit secret, perintah destruktif, & kerentanan kode AI |

## Skill Hasil Porting (37 Skill)

Seluruh pin commit dan lisensi di bawah diverifikasi dari `Lumitome/NOTICE.md` serta metadata `SKILL.md` sumber sebelum sanitasi:

| Plugin Tujuan | Skill | Sumber Hulu | Commit SHA | Lisensi |
|---|---|---|---|---|
| `agikit-loopdesign` | `loopdesign` | `fahmi0812/Lumitome` (mengadaptasi pola `heydamir/unslop` CC BY 4.0) | `bcfe239b105e5ddf82e81eff7cf44128a9723cf1` | MIT (+ CC BY 4.0 unslop) |
| `agikit-loopdesign` | `design-assets` | `fahmi0812/Lumitome` | `bcfe239b105e5ddf82e81eff7cf44128a9723cf1` | MIT |
| `agikit-loopdesign` | `impeccable` | `pbakaus/impeccable` | `1b2aa57ca0f1cd6e393689bba70a780cb701aacd` | Apache-2.0 |
| `agikit-loopdesign` | `emil-design-eng` | `emilkowalski/skills` | `0f2e23b32bb1265e84cff8d3e75785fec953fb1b` | MIT |
| `agikit-loopdesign` | `figcraft-snapshot` | `joaosantos99/figcraft-snapshot` | `3bdba10a7044697d324267e741071b24ce7bc8c5` | MIT |
| `agikit-fullstack` | `archify` | `tt-a1i/archify` | `7e45f36c66de1254d5ad6ba1d878f6499ea269fd` | Apache-2.0 |
| `agikit-fullstack` | `stack-diagram` | `caru-ini/stack-diagram` | `9175bde8449cc8f5390d6eb72ecc2e1f5bfe21f3` | MIT (font bundel SIL OFL 1.1) |
| `agikit-fullstack` | `owasp-security` | `agamm/claude-code-owasp` | `1ae29cb22518560e3625d77f2ae64f61647d9201` | MIT |
| `agikit-fullstack` | `docs-pack` | `fahmi0812/Lumitome` (diadaptasi dari "The Claude Code Docs Pack", Sam Butler `@SAMBUTLERAI`) | `c544afabb5eb88a0e9b5e050353a06bbb0ccc769` | MIT |
| `agikit-kuliah` | `naskah-id` | `nothinx/naskah-id` | `e18d574c6b93f407c5339abe03d52d2cfac75992` | MIT |
| `agikit-kuliah` | `humanizer-indonesia` | `adhiprib/humanizer-indonesia` | `62fe1aed5932c26cfcfc7ed096415e59aae5b0db` | MIT |
| `agikit-kuliah` | `thesis-advisor` | `genspark-ai/genoffice` | `d751696166e1d93ab4b9e7319d3b0233a70bf984` | Apache-2.0 |
| `agikit-kuliah` | `laporan-generator` | `FRCHN-GSTN/MenulisCep4t` | `ba5389fc518668f79e1b358b742786607df80cd1` | MIT |
| `agikit-kuliah` | `course-slides` | `genspark-ai/genoffice` | `d751696166e1d93ab4b9e7319d3b0233a70bf984` | Apache-2.0 |
| `agikit-motion-video` | `gsap-react` | `greensock/gsap-skills` | `aed9cfd3277740755f6bfc1155c7aa645403b760` | MIT |
| `agikit-motion-video` | `gsap-timeline` | `greensock/gsap-skills` | `aed9cfd3277740755f6bfc1155c7aa645403b760` | MIT |
| `agikit-motion-video` | `scroll-craft` | `nateherkai/scroll-craft` | `75d81f74e83692add18cd7a8a8e078b8a887a579` | MIT |
| `agikit-motion-video` | `remotion-best-practices` | `vercel-labs/json-render` | `18194121c8f087afacd9a8ef65fbda18374ee039` | Apache-2.0 |
| `agikit-motion-video` | `motionmaxxing` | `Tejashmakwana/motionmaxxing` | `8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c` | Apache-2.0 |
| `agikit-motion-video` | `video-shotcraft` | `Vincentwei1021/video-shotcraft` | `1266a3ec4831289c4d893d42dd5102723658039a` | Apache-2.0 |
| `agikit-3d-blender` | `3dviz-pro-max` | `viettranx/3dviz-pro-max` | `d077e0e68915c25be8e71d74684d3144fd1c2aca` | MIT |
| `agikit-3d-blender` | `scroll-world` | `oso95/scroll-world` | `71cc36d3bb150248ae36a2c552f9cbf88802a79c` | MIT |
| `agikit-3d-blender` | `teardown` | `elvarofficial/teardown` | `a91262ac1109051e014662d42ecb0b7bc1f113b1` | MIT |
| `agikit-3d-blender` | `blender-director` | `arjun988/blender-skills` | `904f095d8f36a6e72adaebb08d07f884a074743d` | MIT |
| `agikit-3d-blender` | `blender-modeler` | `arjun988/blender-skills` | `904f095d8f36a6e72adaebb08d07f884a074743d` | MIT |
| `agikit-codebase` | `improve-codebase-architecture` (+ `codebase-design` refs) | `mattpocock/skills` | `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` | MIT |
| `agikit-codebase` | `simplify-codebase` | `tt-a1i/archify` | `7e45f36c66de1254d5ad6ba1d878f6499ea269fd` | MIT |
| `agikit-codebase` | `blast-radius` | `cursor/plugins` (`pstack` oleh `@poteto`) | `236e5481d05cbadc315b374a5de54971858c27bb` | MIT |
| `agikit-codebase` | `correct` | `cursor/plugins` (`pstack` oleh `@poteto`) | `236e5481d05cbadc315b374a5de54971858c27bb` | MIT |
| `agikit-codebase` | `interrogate` | `cursor/plugins` (`pstack` oleh `@poteto`) | `236e5481d05cbadc315b374a5de54971858c27bb` | MIT |
| `agikit-stitch` | `generate-design` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `manage-design-system` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `extract-design-md` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `code-to-design` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `extract-static-html` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `upload-to-stitch` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |
| `agikit-stitch` | `react-components` | `google-labs-code/stitch-skills` | `15545974e710467808243266def9f8e6184a3678` | Apache-2.0 |

## Pustaka & Referensi Pendukung

- **Aturan Ringkas *Simplicity First* & *Surgical Changes*** (`plugins/agikit-fullstack/rules/AGENTS.md`): Diadaptasi dari `multica-ai/andrej-karpathy-skills` (`2c606141936f1eeef17fa3043a72095b4765b9c2`, MIT).
- **Spesifikasi & SDK Google Stitch**: Mengacu pada `google-labs-code/design.md` (`db977b3c1d1f309269f43d5d17ae828d54bd6ae3`, Apache-2.0) dan `google-labs-code/stitch-sdk` (`f6aa86cde10c3f490acf09a63cc044582a50821d`, Apache-2.0).

- **Palet Warna & Panduan Rasa (`colour.md`, `palettes.json`)**: Diporting ke `plugins/agikit-loopdesign/skills/loopdesign/references/` dari `fahmi0812/Lumitome` (`design-taste-frontend`).
- **Kredit Tambahan (`loopdesign`)**: `heydamir/unslop` (Damir Sokolovsky, CC BY 4.0) untuk skala token awal (`unslop-tokens.md`) dan utilitas snapshot statis (`design-snapshot.mjs`).
