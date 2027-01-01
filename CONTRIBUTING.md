# Contributing to College Score Frontend

Thank you for contributing to College Score! See also the organization-wide guide in [`collegescore/documentation/CONTRIBUTING.md`](https://github.com/collegescore/documentation/blob/main/CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## Accessibility Is Required

Accessibility is a core product requirement, not an afterthought. Please read [ACCESSIBILITY.md](ACCESSIBILITY.md) before opening a pull request.

### Before Submitting a Pull Request

1. **Run all local checks:**

   ```bash
   npm run format:check
   npm run lint
   npm run lint:md
   npm run type-check
   npm test
   ```

2. **Include automated accessibility assertions:** New or modified UI components should include a Vitest test using `axeViolations` from `src/test/axe.ts`. New routes should be added to the Playwright accessibility suite in `e2e/accessibility.spec.ts`.
3. **Do a quick manual check:** Verify keyboard navigation (Tab, Shift+Tab, Enter, Space, Escape) and visible focus outlines on every changed interactive flow. See [docs/accessibility-testing.md](docs/accessibility-testing.md).
4. **Complete the PR accessibility checklist:** Fill out every applicable item in `.github/PULL_REQUEST_TEMPLATE.md`.

### Evaluating New UI Dependencies

Before adding any new frontend dependency that renders UI:

- Verify keyboard operability, ARIA semantics, and focus management (e.g., dialogs, menus, comboboxes, date pickers).
- Prefer existing MUI primitives already in this repository unless a strong accessibility or functional need justifies a new package.
- Document your accessibility evaluation in the pull request description.

### Documentation & Markdown

- Use a single `#` H1 heading per document and do not skip heading levels (`#` -> `##` -> `###`).
- Use descriptive link text instead of raw URLs or "click here".
- Include meaningful `alt` text for all images in markdown and PR descriptions.

## Finding Issues to Work On

- Look for issues labeled [`accessibility`](https://github.com/collegescore/frontend/labels/accessibility) and [`good first issue`](https://github.com/collegescore/frontend/labels/good%20first%20issue).
