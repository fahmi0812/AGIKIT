# Optional AI Video Backends (Monid, Higgsfield & Codex)

`scroll-world` works with **any** frame-matched video source (Blender, Three.js, real camera footage, or AI video). If generating clips with **Monid** (pay-per-clip USD) or **Higgsfield** (credits) + optional **Codex `image_gen`**, follow the verified contracts below.

---

## 1. Prerequisites & Auth Check

- **Monid CLI (optional default AI biller):** `monid --version`, `monid keys list`, `monid balance`.
- **Higgsfield CLI:** `higgsfield workspace list` (if unauthenticated, ask user to run `higgsfield auth login` and `higgsfield workspace set <id>`).
- **Codex CLI (optional stills):** `codex login status` — uses `image_gen` (`gpt-image-2`, 1536×1024 3:2) billed to ChatGPT subscription. Always pass `< /dev/null` on backgrounded `codex exec` calls so parallel runs don't hang on stdin.

---

## 2. Frame-Locking Video Model Roster

Only use models that support `--start-image` (and `--end-image` for Architecture B connectors):

| Model | `start` / `end` | Notes |
|---|---|---|
| `seedance_2_0` (default) | ✓ / ✓ | `--mode std --resolution 1080p`. Available via Monid (`bytedance /v1/video/seedance-2.0`) or Higgsfield. |
| `seedance_2_0_mini` | ✓ / ✓ | 720p draft/previz tier (~¼ cost) that preserves frame-locking. |
| `kling3_0` | ✓ / ✓ | Higgsfield-only. **No `--resolution` param** (returns 720p native); pass `--sound off --duration 5` (or `10`). Useful NSFW fallback. |

- **Never mix models mid-chain** unless rescuing a single stubborn NSFW-blocked clip on `kling3_0`.
- **Never pass `--generate-audio`** on `seedance_2_0`.

---

## 3. Monid I/O Rules

1. **Images go by URL, never inline base64:** upload local frames via Monid `sfs /put` → `curl -T` → `sfs /cat` (pass the original relative path to `/cat`, not the echoed `home/` path).
2. **Pass `--ratio` explicitly** (`16:9` desktop, `9:16` mobile) on every clip.
3. **Check `cost.value`** after each clip and run `monid inspect` before a new build if schemas change.

---

## 4. Scene Still & Connector Commands

- **Higgsfield still:**
  ```bash
  higgsfield generate create gpt_image_2 --prompt "$(cat scene_i.txt)" --aspect_ratio 3:2 --resolution 2k --quality high --wait --wait-timeout 15m --json > scene_i.json
  ```
- **Higgsfield connector (Arch B):**
  ```bash
  higgsfield generate create "$VMODEL" --prompt "$(cat connector_i.txt)" --start-image dive_i_last.png --end-image dive_next_first.png $VOPTS --aspect_ratio 16:9 --duration 5 --wait --json
  ```
  *(See `references/pipeline.md` for full bash-3.2-safe batch scripts and `references/prompts.md` for prompt templates.)*
