# Contributing to ngx-retoast

Thanks for taking the time to contribute to `ngx-retoast`! Every bug report, documentation improvement, and pull request is welcome.

Please note that this project follows a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Prerequisites

- **Node.js 26 LTS** (see [`.node-version`](.node-version))
- **pnpm 12+** (declared in `package.json`'s `packageManager` field; enable with `corepack enable` or install directly)

## Getting Started

1. Fork the repository on GitHub and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/ngx-retoast.git
   cd ngx-retoast
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Install Playwright browsers (needed to run E2E tests):

   ```bash
   pnpm playwright install
   ```

## Repository Structure

- `projects/ngx-retoast/` — The publishable Angular library (`ngx-retoast`)
- `projects/showcase/` — Interactive demo application used for manual testing and Playwright E2E tests
- `e2e/` — Playwright E2E test suite (Chromium, Firefox, WebKit)
- `scripts/` — Build helper scripts (e.g., copying `README.md` and `LICENSE` into `dist/ngx-retoast`)

## Common Commands

| Command                       | Description                                                        |
| :---------------------------- | :----------------------------------------------------------------- |
| `pnpm start`                  | Serve the showcase app locally at `http://localhost:4200`          |
| `pnpm run build:lib`          | Build the `ngx-retoast` library and copy package assets            |
| `pnpm build showcase`         | Build the showcase application                                     |
| `pnpm lint`                   | Run ESLint across `ngx-retoast` and `showcase`                     |
| `pnpm format`                 | Format files with Prettier                                         |
| `pnpm format:check`           | Check formatting with Prettier (matches CI)                        |
| `pnpm e2e`                    | Run Playwright E2E tests across all configured browsers            |
| `pnpm e2e --project=chromium` | Run Playwright E2E tests in Chromium only (faster local iteration) |

## Code Guidelines

- Follow modern Angular patterns: standalone components/directives (no `NgModules`), signals (`input()`, `output()`, `model()`, `computed()`), `inject()`, native control flow (`@if`, `@for`, `@switch`), and `host` metadata instead of `@HostBinding`/`@HostListener`.
- Maintain strict TypeScript typing (avoid `any`).
- Keep changes accessible (WCAG AA, ARIA live regions/roles, keyboard/focus support).
- Add or update Playwright E2E tests in `e2e/` for new features or bug fixes (and update `projects/showcase` if needed to expose the behavior).

## Pull Request Process

1. Create a branch from `master`:

   ```bash
   git checkout -b fix/short-description
   ```

2. Make your changes and verify everything passes locally:

   ```bash
   pnpm lint
   pnpm format:check
   pnpm run build:lib
   pnpm e2e
   ```

3. Push your branch and open a Pull Request against `master`, filling out the PR template.
4. Ensure all CI checks (lint, formatting, builds, and Playwright E2E across Chromium, Firefox, and WebKit) pass before merge.

## Reporting Issues

- For bugs, use the **Bug Report** issue template and include your Angular version, `ngx-retoast` version, and reproduction steps.
- For new features or API ideas, open a **Feature Request** issue to discuss the design before investing time in a large PR.
