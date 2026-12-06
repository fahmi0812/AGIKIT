# Gesture Interactions, Performance & Accessibility

## Gesture and Drag Interactions

### Momentum-based dismissal

Don't require dragging past a distance threshold. Calculate velocity: `Math.abs(dragDistance) / elapsedTime`. If velocity exceeds `~0.11`, dismiss regardless of distance.

```js
const timeTaken = new Date().getTime() - dragStartTime.current.getTime();
const velocity = Math.abs(swipeAmount) / timeTaken;

if (Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11) {
  dismiss();
}
```

### Damping, pointer capture, multi-touch & friction

- **Damping at boundaries:** When dragging past natural bounds, apply increasing damping instead of a hard stop.
- **Pointer capture:** Once dragging starts, capture pointer events on the element so dragging continues even if the pointer leaves bounds.
- **Multi-touch protection:** Ignore additional touch points after the initial drag begins (`if (isDragging) return;`).

---

## Performance Rules

### Only animate `transform` and `opacity`

These properties skip layout and paint, running on the GPU compositor. Animating `padding`, `margin`, `height`, or `width` triggers layout + paint.

### CSS variables are inheritable

Changing a CSS variable on a parent recalculates styles for all children. Update `transform` directly on the element instead of mutating `--swipe-amount` on a container:

```js
// Bad: triggers recalc on all children
element.style.setProperty('--swipe-amount', `${distance}px`);

// Good: only affects this element
element.style.transform = `translateY(${distance}px)`;
```

### Motion hardware acceleration caveat

- From `motion` 14.2+, shorthand props (`x`, `y`, `scale`, `rotate`) are hardware-accelerated on HTML elements. Earlier versions run on the main thread; pass `transform: "translateX(100px)"` for compositor execution.
- Layout animations (`layout`, `layoutId`), `onUpdate`, `transformTemplate`, drag inertia, and `useTransform` still run on the main thread. Under heavy page loads, prefer pure CSS animations (`transform`/`opacity`).

### Use WAAPI for programmatic CSS animations

The Web Animations API provides JS control with compositor performance and no library overhead:

```js
element.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
  duration: 1000,
  fill: 'forwards',
  easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
});
```

---

## Accessibility

### `prefers-reduced-motion`

Reduced motion means fewer and gentler animations, not zero. Keep opacity and color transitions that aid comprehension; remove movement and position animations.

```css
@media (prefers-reduced-motion: reduce) {
  .element {
    animation: fade 0.2s ease;
    /* No transform-based motion */
  }
}
```

```jsx
const shouldReduceMotion = useReducedMotion();
const closedX = shouldReduceMotion ? 0 : '-100%';
```

### Touch device hover states

Gate hover animations behind `@media (hover: hover) and (pointer: fine)` so touch taps do not trigger sticky hover states.
