# CSS Transform Mastery & `clip-path` Animation

## CSS Transform Mastery

### `translateY` with percentages

Percentage values in `translate()` are relative to the element's own size. Use `translateY(100%)` to move an element by its own height, regardless of actual dimensions (how Sonner positions toasts and Vaul hides drawers).

```css
/* Works regardless of drawer height */
.drawer-hidden {
  transform: translateY(100%);
}

/* Works regardless of toast height */
.toast-enter {
  transform: translateY(-100%);
}
```

Prefer percentages over hardcoded pixel values; they adapt to content.

### `scale()` scales children too

Unlike `width`/`height`, `scale()` scales an element's children proportionally (font size, icons, padding). When scaling a button on press, everything scales together cleanly.

### 3D transforms for depth

`rotateX()`, `rotateY()` with `transform-style: preserve-3d` create real 3D effects in CSS without JavaScript:

```css
.wrapper {
  transform-style: preserve-3d;
}

@keyframes orbit {
  from {
    transform: translate(-50%, -50%) rotateY(0deg) translateZ(72px) rotateY(360deg);
  }
  to {
    transform: translate(-50%, -50%) rotateY(360deg) translateZ(72px) rotateY(0deg);
  }
}
```

### `transform-origin`

Every element has an anchor point from which transforms execute. The default is `center`. Set it to match where the trigger lives for origin-aware interactions.

---

## `clip-path` for Animation

`clip-path` is one of the most powerful animation tools in CSS.

### The `inset` shape

`clip-path: inset(top right bottom left)` defines a rectangular clipping region. Each value "eats" into the element from that side.

```css
/* Fully hidden from right */
.hidden {
  clip-path: inset(0 100% 0 0);
}

/* Fully visible */
.visible {
  clip-path: inset(0 0 0 0);
}

/* Reveal from left to right */
.overlay {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms var(--ease-out);
}
.button:active .overlay {
  clip-path: inset(0 0 0 0);
  transition: clip-path 2s linear;
}
```

### Tabs with perfect color transitions

Duplicate the tab list. Style the copy as "active" (different background, different text color). Clip the copy so only the active tab is visible and animate the clip on tab change.

### Hold-to-delete pattern

Use `clip-path: inset(0 100% 0 0)` on a colored overlay. On `:active`, transition to `inset(0 0 0 0)` over 2s with `linear` timing. On release, snap back with `200ms ease-out`. Add `scale(0.97)` on the button for press feedback.

### Image reveals on scroll

Start with `clip-path: inset(0 0 100% 0)` (hidden from bottom) and animate to `inset(0 0 0 0)` when entering the viewport (`IntersectionObserver` or `useInView` with `{ once: true, margin: "-100px" }`).

### Comparison sliders

Overlay two images and clip the top one with `clip-path: inset(0 50% 0 0)`. Adjust the right inset based on drag position—no extra DOM elements needed.
