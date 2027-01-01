## Summary

<!-- Briefly describe what this pull request changes and why. -->

Closes #

## Accessibility Checklist

Adapted from the [Open Source Accessibility Toolkit](https://github.com/open-source-accessibility/accessibility-toolkit). Check all that apply (or mark N/A with a brief reason):

### Content & Documentation Changes

- [ ] Headings follow a logical hierarchy (one `#` H1, no skipped levels).
- [ ] Link text is descriptive (no bare URLs or "click here").
- [ ] Images and screenshots include meaningful `alt` text (decorative images use `alt=""`).

### UI & Code Changes

- [ ] Interactive elements are fully keyboard accessible (Tab, Shift+Tab, Enter, Space, Escape) with visible focus states and no keyboard traps.
- [ ] Semantic HTML and ARIA attributes are used appropriately (landmarks, labels, error messages, live regions).
- [ ] Color contrast meets WCAG 2.2 Level AA (4.5:1 normal text, 3:1 large text/UI components).
- [ ] Links opening in a new tab announce `(opens in a new tab)`.
- [ ] Automated checks pass (`npm run lint`, `npm run lint:md`, `npm test`, and `npm run test:a11y` where applicable).
- [ ] Component/route accessibility tests (`axeViolations` / Playwright) were added or updated for new UI.
- [ ] Screen reader spot-check performed for major interactive changes (or noted below if help is needed).

### Dependency Changes

- [ ] N/A (no new UI dependencies added), **or** new UI dependencies were evaluated for keyboard and ARIA accessibility.

## Testing Notes

<!-- Note what you tested (automated commands, keyboard/screen reader checks, browsers). -->
