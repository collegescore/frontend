# College Score Frontend

Web application for [College Score](https://collegescore.org) — real reviews from real students about college accessibility, safety, and inclusivity. Built with Next.js, React, TypeScript, and Material UI as part of [UW CREATE](https://create.uw.edu).

## Getting Started

1. Copy `.env.local.example` to `.env.local` and fill in your local configuration.
2. Install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command                | Purpose                                                             |
| :--------------------- | :------------------------------------------------------------------ |
| `npm run dev`          | Start local Next.js dev server                                      |
| `npm run build`        | Build production bundle                                             |
| `npm run lint`         | Run ESLint (including `eslint-plugin-jsx-a11y`)                     |
| `npm run lint:md`      | Lint Markdown documentation for accessible structure                |
| `npm run format:check` | Check Prettier formatting                                           |
| `npm run type-check`   | Run TypeScript type checker                                         |
| `npm test`             | Run Vitest unit & component `axe-core` tests                        |
| `npm run test:a11y`    | Run Playwright + `@axe-core/playwright` browser accessibility tests |

## Accessibility

College Score targets **WCAG 2.2 Level AA** across the website and documentation.

- Read our [Accessibility Statement](ACCESSIBILITY.md) for conformance goals, known limitations, and how to report barriers (via [GitHub](https://github.com/collegescore/frontend/issues/new?template=accessibility.yml) or [jmankoff@uw.edu](mailto:jmankoff@uw.edu)).
- Follow [docs/accessibility-testing.md](docs/accessibility-testing.md) for automated and manual accessibility verification.
- See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
