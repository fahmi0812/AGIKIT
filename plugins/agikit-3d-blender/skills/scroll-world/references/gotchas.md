# Scroll-World Gotchas & Troubleshooting

- **Seam pop between clips:** Connector endpoints used original stills instead of extracted rendered frames. Always extract `dive_i_last.png` and `dive_next_first.png` from the rendered videos.
- **Seam stutter / rewind feel:** Camera velocity reversed across a seam (forward dive → backward pull-out). Use **Architecture A** (continuous forward take) for grounded/photoreal walkthroughs; reserve **Architecture B** for miniature/diorama worlds.
- **Frozen video / stuck at frame 0:** Static host doesn't support HTTP byte ranges (`seekable=[0,0]`). Keep `scrub-engine.js`'s Blob object-URL loader intact.
- **Huge files / slow mobile scrub:** Avoid all-intra on desktop (`-g 8` + `crf 20` is enough with Blob URLs). For mobile chains, ship native 9:16 `-m.mp4` (`scale=720:-2`, `-g 4`, `crf 23`).
- **Blank/black scene on iOS Safari:** Keep the `still` poster visible until the video paints its first frame, and preserve `playsinline` + `muted` + first-touch priming in `scrub-engine.js`.
- **Page jumps on mobile scroll:** Gate resize handlers on width changes (`orientationchange`), ignoring URL-bar height-only resizes.
- **Copy hidden behind mobile notch/bar:** Keep `viewport-fit=cover` in `<meta viewport>` and `env(safe-area-inset-bottom)` + `dvh` offsets.
- **Custom dark/light theme:** Override `@layer sw` tokens cleanly in `:root` / `.sw-root` (`--sw-bg`, `--sw-ink`, `--sw-accent`, `--sw-font-*`).
- **macOS shell traps:** macOS ships `bash 3.2` (no `declare -A`) and `zsh` uses 1-indexed arrays—always run batch scripts with `#!/bin/bash` via `bash script.sh`.
