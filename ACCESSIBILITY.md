# Accessibility Statement

College Score ([collegescore.org](https://collegescore.org)) is an open-source project from [UW CREATE](https://create.uw.edu) (Center for Research and Education on Accessible Technology and Experiences). Our mission is to make education accessible and to make the world accessible through education — including this website and its codebase.

This document follows the [Open Source Accessibility Framework](https://github.com/open-source-accessibility/open-source-accessibility-framework) and [`accessibility-toolkit`](https://github.com/open-source-accessibility/accessibility-toolkit).

## Conformance Target

We aim to conform to **WCAG 2.2 Level AA** across all user-facing pages, interactive flows, and project documentation.

## Core Expectations

Every user-facing change should meet these baselines:

- **Keyboard navigation:** All interactive controls are reachable and operable using only a keyboard, with a logical tab order, visible `:focus-visible` indicators, and no keyboard traps.
- **Screen reader support:** Semantic HTML landmarks (`header`, `nav`, `main`, `footer`), a single `h1` with non-skipping heading hierarchy, accessible names on all buttons/links/inputs, and live announcements (`aria-live`) where dynamic updates occur.
- **Visual clarity:** Color contrast meets WCAG 2.2 AA minimums (4.5:1 for normal text, 3:1 for large text and UI components), content reflows cleanly at 200% zoom and 320px width, and information is never conveyed by color alone.
- **New-tab links:** Links opening in a new tab explicitly announce `(opens in a new tab)` to assistive technology.
- **Readable content:** Plain language, descriptive link text (never bare "click here"), and meaningful `alt` text on informative images (`alt=""` and `aria-hidden="true"` on decorative icons).
- **Motion:** Respect `prefers-reduced-motion`.

## Known Limitations

We track known gaps transparently in our GitHub issues labeled [`accessibility`](https://github.com/collegescore/frontend/labels/accessibility):

- **Third-party sign-in screens:** Google Sign-In pages are hosted and controlled by Google.
- **Unit-test contrast coverage:** Component unit tests run in `jsdom`, which does not compute CSS styles; color contrast is verified in full-browser Playwright + `axe-core` tests instead.
- **Ongoing audits:** Older components are being progressively covered by automated and manual checks.

## Reporting Accessibility Barriers

If you encounter an accessibility barrier on [collegescore.org](https://collegescore.org), in our documentation, or in our development workflow:

1. **GitHub Issue (preferred for public tracking):** Open an [Accessibility Issue Report](https://github.com/collegescore/frontend/issues/new?template=accessibility.yml).
2. **Email (no GitHub account required):** Email [jmankoff@uw.edu](mailto:jmankoff@uw.edu) with the page URL, what you were trying to do, what happened, and any assistive technology you were using (if you wish to share).

We aim to acknowledge accessibility reports within **5 business days** and prioritize blockers (`a11y-blocker`) that prevent people from using core features.

## Testing Accessibility

See [docs/accessibility-testing.md](docs/accessibility-testing.md) for our automated commands (`npm run lint`, `npm test`, `npm run test:a11y`, `npm run lint:md`) and our repeatable manual keyboard, screen reader, and zoom smoke-test checklist.
