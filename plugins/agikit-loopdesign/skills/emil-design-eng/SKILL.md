---
name: emil-design-eng
description: Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make software feel great. Use when building or reviewing a UI component's interactions and polish (press and hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path techniques, drag details) and no narrower skill fits.
license: MIT
---

# Design Engineering

Build interfaces where unseen details compound into software that feels right. Taste is trained—study why great interfaces feel responsive, and treat craft as leverage.

## Review Format (Required)

When reviewing UI code, always output a single markdown table with `| Before | After | Why |` columns (never separate `Before:` / `After:` blocks):

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on dropdown | `ease-out` with custom curve | `ease-in` feels sluggish; `ease-out` gives instant feedback |
| No `:active` state on button | `transform: scale(0.97)` on `:active` | Buttons must feel responsive to press |
| `transform-origin: center` on popover | `transform-origin: var(--transform-origin)` | Popovers scale from trigger (modals stay centered) |

## The Animation Decision Framework

### 1. Should this animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette) | **No animation. Ever.** |
| Tens of times/day (hover effects, list navigation) | Remove or drastically reduce |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare/first-time (onboarding, celebrations) | Can add delight |

If the only reason is "it looks cool" and users trigger it often, don't animate.

### 2. What is the purpose?

Valid purposes: **spatial consistency** (toast/drawer direction), **state indication**, **explanation**, **press feedback**, or **preventing jarring pops**.

### 3. Custom Easing Curves

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* Entering/exiting UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* On-screen movement/morph */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);    /* iOS-like drawers */
```

- **Entering/exiting:** `var(--ease-out)` (starts fast, feels responsive).
- **Moving/morphing on screen:** `var(--ease-in-out)`.
- **Hover/color:** `ease` · **Constant motion (marquee/progress):** `linear`.
- **Never use `ease-in` for UI animations**—it delays initial movement right when the user is watching.

### 4. Duration & Perceived Performance

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers, toasts | 200–500ms (documented exceptions) |

Keep standard UI animations **under 300ms**. Instant subsequent tooltips (skip delay + animation once one is open) and crisp `ease-out` curves make the entire app feel faster.

## Quick Review Checklist

- Avoid `transition: all`; animate only `transform`, `opacity`, or `clip-path`.
- Start entrances from `scale(0.95)` + `opacity: 0`, never `scale(0)`.
- Use CSS transitions (not keyframes) for interruptible UI; make exits slightly faster than enters.
- Set `transform-origin` to trigger location on popovers/tooltips (keep modals centered).
- Gate hover animations with `@media (hover: hover) and (pointer: fine)` and respect `prefers-reduced-motion`.
- Stagger sibling entrances with short, non-uniform delays (30–80ms) without blocking interaction.

## On-Demand References

Read only the reference relevant to the component you are building or reviewing:

| Topic | Reference |
| --- | --- |
| Springs, button `:active`, popovers, tooltips, blur transitions, `@starting-style` | [references/springs-and-components.md](references/springs-and-components.md) |
| Percentage `translateY`, 3D transforms, `clip-path: inset(...)` tabs/hold/sliders | [references/transforms-and-clippath.md](references/transforms-and-clippath.md) |
| Velocity drag/dismiss, CSS var perf, WAAPI, `prefers-reduced-motion`, touch hover | [references/gestures-perf-a11y.md](references/gestures-perf-a11y.md) |
| Sonner component principles, stagger math, slow-motion & device debugging | [references/sonner-stagger-debug.md](references/sonner-stagger-debug.md) |
