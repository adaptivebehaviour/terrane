# Issues

## Playwright's browsers are not installed for the current Playwright version

The project's lockfile resolves `@playwright/test` to Playwright 1.65.2. Each Playwright version needs its own browser builds (for example `chromium_headless_shell-1255`), and `npm install` (and so `install_deps`) does not download them. Until they are downloaded, every Playwright test (`npm run test:e2e`, or `npx playwright test`) fails before it starts with:

```
Error: browserType.launch: Executable doesn't exist at C:\Users\andre\AppData\Local\ms-playwright\chromium_headless_shell-1255\...
```

The browsers are downloaded once per computer and Playwright version, from the project folder:

```
npx playwright install chromium
```

The same is needed on any CI runner that runs the Playwright tests, and again whenever a lockfile change moves Playwright to a version with new browser builds.
