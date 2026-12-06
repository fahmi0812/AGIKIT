# The Sonner Principles, Stagger & Debugging

## The Sonner Principles (Building Loved Components)

1. **Developer experience is key.** No hooks, no context, no complex setup. Insert `<Toaster />` once, call `toast()` from anywhere.
2. **Good defaults matter more than options.** Ship beautiful out of the box—default easing, timing, and visual design should be excellent.
3. **Naming creates identity.** Memorable, cohesive naming elevates craft.
4. **Handle edge cases invisibly.** Pause toast timers when the tab is hidden; fill gaps between stacked toasts with pseudo-elements to preserve hover; capture pointer events during drag.
5. **Use transitions, not keyframes, for dynamic UI.** Rapid triggers interrupt transitions cleanly; keyframes restart from zero.
6. **Build interactive documentation.** Let users touch and test behavior before adopting.

### Cohesion & Timing Nuances

- **Cohesion matters:** Match motion to component personality (Sonner uses a slightly slower `400ms ease` for elegance; dashboards should be crisp and fast).
- **The opacity + height combination:** List enter/exit transitions often require tuning opacity and height together until they feel right.
- **Review your work the next day:** Fresh eyes catch timing flaws you miss during implementation.
- **Asymmetric enter/exit timing:** Slow where the user is deciding (e.g., hold-to-delete `2s linear`), snappy where the system responds (`200ms var(--ease-out)`).

---

## Stagger Animations

Stagger multiple entering elements with short, non-uniform delays (30–80ms between items). Never block interaction while stagger animations play.

```css
.item {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeIn 300ms var(--ease-out) forwards;
}

.item:nth-child(1) { animation-delay: 0ms; }
.item:nth-child(2) { animation-delay: 50ms; }
.item:nth-child(3) { animation-delay: 90ms; }
.item:nth-child(4) { animation-delay: 120ms; }

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## Debugging Animations

1. **Slow motion testing:** Temporarily increase duration 2–5x or use DevTools Animation Inspector to verify color blending, easing smoothness, `transform-origin`, and property sync.
2. **Frame-by-frame inspection:** Step through animations in Chrome DevTools Animations panel to catch multi-property desync.
3. **Test on real devices:** Test touch drawers and swipe gestures on physical phones/tablets via local IP + remote devtools.
