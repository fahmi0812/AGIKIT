---
name: scroll-world
description: Build an immersive scroll-scrubbed "fly through the world" landing page for any industry, 3D scene, or brand. As the visitor scrolls, a camera flies through connected scenes with frame-identical seams using a portable, framework-agnostic scroll-scrub engine. Works with Blender/Three.js renders, real footage, or optional AI video generators (Higgsfield/Monid). Use for "3D world", "fly-through landing", "scroll cinematic", or "diorama landing".
allowed-tools: Bash, Read, Write, Edit, AskUserQuestion, Skill
license: MIT
---

# scroll-world

Build a landing page where **scroll drives a continuous camera flight** through connected scenes with no visible cuts.

**Core pipeline (vendor-agnostic):**
1. **Scenes / Stills** (Blender renders, Three.js captures, camera shots, or AI stills)
2. **Seamless Video Clips** (Architecture A continuous forward take, or Architecture B dive-in + frame-locked connectors)
3. **Scrub-Ready `ffmpeg` Encoding** → **Portable Engine** ([references/scrub-engine.js](references/scrub-engine.js))

**The #1 rule:** Seams must be *frame-identical* (`clip_i` last rendered frame == `next_clip` first frame). Never match against raw stills when chaining rendered/generated clips.

---

## Step 1 — Quick Brief (Auto-Infer When Possible)

If the user already gave a topic, brand kit, or existing 3D/video assets, infer sensible defaults and proceed. Otherwise ask **1 compact pass** for:
1. **Subject & Sections (5–7 beats):** e.g. origin → process → flagship → hero product + CTA.
2. **Art Direction & Brand Kit:** 4–6 hex colours, display name, tone, and shared style (photoreal, isometric diorama, Blender architectural, etc.).
3. **Camera Architecture:**
   - **A) Continuous forward take (Recommended for grounded/photoreal):** Camera only glides forward across seams (no connectors needed; zero rewind stutter). Inside a single leg, orbits/crane-ups are fine as long as the final ~1s settles into steady forward drift.
   - **B) Dive-in + aerial connector (Miniature / diorama worlds):** Dives into each scene, then pulls out and flies to the next.
   - **Locked isometric glide:** Fixed high isometric angle traveling straight and level.
4. **Asset Source & Mobile:** Supplied Blender/Three.js/camera clips vs AI video ([references/video-backends.md](references/video-backends.md)), and whether a dedicated 9:16 portrait mobile chain is needed.

---

## Step 2 — Produce / Extract Frame-Locked Clips

- **Using Blender / Three.js / Local Footage:** Export each scene's last frame and start the next camera path (or connector) from that exact pose/frame.
- **Using AI Video (Monid / Higgsfield / etc.):** Follow [references/video-backends.md](references/video-backends.md) and [references/prompts.md](references/prompts.md).
- **Architecture B Connectors:** Extract actual boundary frames from rendered videos before generating connectors:
  ```bash
  ffmpeg -sseof -0.15 -i dive_i.mp4   -frames:v 1 -q:v 2 dive_i_last.png
  ffmpeg -ss 0      -i dive_{i+1}.mp4 -frames:v 1 -q:v 2 dive_next_first.png
  ```
- *(Optional floating scenes)* Knock out flat backgrounds with [references/knockout.py](references/knockout.py) and encode stills to `.webp` as posters/fallbacks.

---

## Step 3 — Encode for Smooth Scrubbing

`scrub-engine.js` fetches clips as **Blobs** so `video.seekable` works on every static host (no all-intra bloat needed). Encode uniformly at native resolution:

```bash
ffmpeg -i src.mp4 -an -vf "unsharp=5:5:0.8:5:5:0.0" \
  -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart out.mp4
```

*(If shipping a native 9:16 mobile chain, encode `-m.mp4` at `scale=720:-2`, `-g 4`, `crf 23` and extract each portrait clip's first frame as `stillMobile`.)*

---

## Step 4 — Assemble & QA Seams

Mount [references/scrub-engine.js](references/scrub-engine.js) (or start from [references/index-template.html](references/index-template.html)):

```js
mountScrollWorld(document.getElementById('world'), {
  brand: { name: 'Brand Name' },
  diveScroll: 1.3, connScroll: 0.9,
  sections: [
    { id: 's1', label: 'Origin', still: 'assets/s1.webp', clip: 'assets/vid/s1.mp4',
      scroll: 1.6, linger: 0.45, accent: '#8FB98A', eyebrow: '...', title: '...', body: '...' }
  ],
  connectors: [] // empty for Architecture A; length = sections.length - 1 for Architecture B
});
```

**Verify before shipping:**
- Capture scroll frames just before and after every seam—confirm composition matches without pops.
- Check console for errors, verify `video.seekable.end(0) > 0`, and test `prefers-reduced-motion` (falls back to stills).
- Sanity-check phone viewport (`390x844`) for no overlap/scroll jump.

## References

- [references/scrub-engine.js](references/scrub-engine.js) & [references/index-template.html](references/index-template.html) — portable engine & starter page
- [references/prompts.md](references/prompts.md) & [references/pipeline.md](references/pipeline.md) — prompt templates & bash-3.2 batch scripts
- [references/video-backends.md](references/video-backends.md) — optional Monid / Higgsfield / Codex CLI setup & model table
- [references/gotchas.md](references/gotchas.md) — iOS Safari priming, seam stutter, and encoding troubleshooting
- [references/knockout.py](references/knockout.py) — border-connected background knockout
