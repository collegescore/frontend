# Accessibility Testing Guide

College Score uses a layered accessibility testing approach aligned with the [Open Source Accessibility Framework](https://github.com/open-source-accessibility/open-source-accessibility-framework): static linting, component tests, real-browser E2E scans, and repeatable manual checks.

## Automated Checks

Run these locally before opening a pull request (all run in CI):

```bash
# 1. Static JSX accessibility rules (eslint-plugin-jsx-a11y)
npm run lint

# 2. Accessible Markdown structure (heading hierarchy, alt text)
npm run lint:md

# 3. Component unit & axe-core WCAG 2.2 AA tests (jsdom)
npm test

# 4. Real-browser WCAG 2.2 AA + color-contrast + keyboard smoke tests (Playwright)
npm run build
npm run test:a11y
```

> Note: First-time Playwright setup requires `npx playwright install chromium`.

## Manual Smoke-Test Checklist

Automated tools catch roughly 30–50% of accessibility barriers. Run this lightweight manual check before releases or when changing core interactive flows (search, college detail, review form, sign-in, admin moderation):

### 1. Keyboard-Only Navigation

- Unplug or ignore your mouse/trackpad and navigate the changed flow using only `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, and arrow keys.
- Confirm every interactive element is reachable in a logical order.
- Confirm focus is always clearly visible (`:focus-visible` outline).
- Confirm dialogs, drawers, and popups trap or contain focus appropriately, close on `Escape`, and return focus to the trigger button.
- Confirm there are no keyboard traps.

### 2. Screen Reader Spot-Check

Test at least one primary screen reader / browser pair on changed flows:

- **macOS:** VoiceOver + Safari
- **Windows:** NVDA + Firefox (or Chrome)

Verify:

- Landmarks (`header`, `nav`, `main`, `footer`) and headings (`h1` -> `h2` -> `h3`) make sense out of context.
- Form labels, helper text, and validation errors are announced when focused or submitted.
- Dynamic updates (search results, loading/error states, confirmation messages) are announced cleanly.
- Links opening in a new tab announce `(opens in a new tab)`.

### 3. Zoom, Reflow, and Motion

- Zoom browser to **200%** and test at **320px viewport width**: confirm no horizontal scrolling and no overlapping or clipped text/controls.
- Enable **Reduce Motion** in OS settings (`prefers-reduced-motion: reduce`) and confirm animations do not cause discomfort or block interaction.
