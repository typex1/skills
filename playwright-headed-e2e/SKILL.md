---
name: playwright-headed-e2e
description: Run visible (headed) end-to-end browser tests against a locally running web frontend using the Playwright CLI with a slow-motion delay so the user can watch each action. Use when the user asks to test the frontend with Playwright, run e2e tests in a visible browser, watch tests run, or verify the UI works in Chromium.
compatibility: Requires bun (bunx) and network access to download @playwright/test and Chromium on first run.
---

# Playwright Headed E2E Testing

Run end-to-end tests against a locally running frontend in a **visible Chromium window** with slow motion, so the user can watch every click and assertion.

## Workflow

1. **Ensure the app is running.** Start the dev servers if they aren't already up (for this project: `bun run dev:backend` and `bun run dev:frontend` as background processes). Verify with `curl` before testing.

2. **Set up a disposable test folder** at `.e2e-tmp/` in the workspace root (do not add Playwright to the project's own package.json):

   ```bash
   mkdir -p .e2e-tmp/tests
   cd .e2e-tmp
   bun init -y
   bun add -d @playwright/test@1.60.0
   ```

3. **Copy the config template** from `assets/playwright.config.ts` into `.e2e-tmp/playwright.config.ts`. It contains the two key settings:
   - `launchOptions: { slowMo: 400 }` — 400ms slow-motion delay between actions so the run is watchable
   - `baseURL: 'http://127.0.0.1:5173'` — use `127.0.0.1`, **not** `localhost` (a local proxy on this machine intercepts the `localhost` hostname for CLI tools)

   Adjust the `baseURL` port if the frontend runs elsewhere.

4. **Write test specs** in `.e2e-tmp/tests/*.spec.ts`. Read the app's components first to pick real selectors and texts. Use `assets/board.spec.ts` as a reference for this project's Kanban board. Rules for specs:
   - Tests must clean up after themselves (delete any tasks/records they create)
   - Prefer role- and text-based locators; fall back to stable CSS classes
   - Use unique names (e.g. `` `E2E Test ${Date.now()}` ``) so runs never collide with real data

5. **Install the browser** (idempotent, only downloads if missing):

   ```bash
   bunx playwright install chromium --with-deps
   ```

6. **Run headed:**

   ```bash
   bunx playwright test --headed
   ```

   A Chromium window opens on the user's screen and plays through each test in slow motion.

7. **Report results and clean up.** Summarize pass/fail per test. Ask the user (or follow their earlier preference) whether to delete `.e2e-tmp/` or keep it for re-runs.

## Notes

- Pin the `@playwright/test` version; a mismatched version needs a different browser build and fails with "Executable doesn't exist" until `bunx playwright install chromium` is re-run.
- For a fast, invisible run instead, drop `--headed` and add `headless: true` — but this skill's purpose is the visible run.
- Alternatives the user may ask for: `--ui` (interactive UI mode) or `--debug` (step-by-step inspector).
