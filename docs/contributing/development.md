# Development

This page explains how to set up the project, run the extension in an editor,
point it at a local platform, and run the tests.

## Set up

Install the dependencies once:

```bash
npm install
```

Before you open a pull request, run the standard checks. They cover types,
lint rules, the build, the full Extension Host test suite, and the
documentation:

```bash
npm run check-types
npm run lint
npm run compile-tests
npm run compile
npm test
npm run docs:check
```

`npm run docs:check` checks the documentation. It is described in
[`CONTRIBUTING.md`](../../CONTRIBUTING.md#documentation).

## Run the extension

Open the project in VS Code or VSCodium and start one of the launch
configurations in `.vscode/launch.json`. The three configurations differ in
which editor profile they use and which platform they connect to:

| Launch configuration | Editor profile | Platform |
| --- | --- | --- |
| Run Extension (Fresh User Layout) | Temporary | Local: API on `localhost:8842`, website on `localhost:7799` |
| Run Extension (Fresh Production Profile) | Temporary | Production: `opencs.aalto.fi` |
| Run Extension (Current Development Layout) | Your existing Extension Development Host profile | The URLs in your settings |

The first configuration is the usual choice while you work with the local
platform. The second configuration shows what a new student sees. The third
configuration keeps your own layout and settings between runs.

Development builds also add the **Aalto OpenCS Test Tools** status bar item.
It allows you to change completion and course end dates locally, as described
in [Development Tools](../reference/development-tools.md).

## Settings

Development builds contribute two settings, which point the extension at
another platform. Release builds remove both settings, so students always
connect to production.

| Setting | Default | Purpose |
| --- | --- | --- |
| `aaltoOpenCsIde.apiBaseUrl` | `https://opencs.aalto.fi/api` | Platform API URL |
| `aaltoOpenCsIde.platformBaseUrl` | `https://opencs.aalto.fi` | Platform website URL |

Both URLs must use HTTPS. However, HTTP is allowed for `localhost`,
`127.0.0.1`, and `[::1]`, since the local platform does not use HTTPS. The
extension rejects URLs with credentials, query strings, or fragments. In that
case, it stops initializing and names the invalid setting.

For example, these settings connect to the local platform:

```json
{
  "aaltoOpenCsIde.apiBaseUrl": "http://localhost:8842/api",
  "aaltoOpenCsIde.platformBaseUrl": "http://localhost:7799"
}
```

## Tests

The project has four kinds of tests. They differ in speed and in what they
need:

| Command | What it runs | When to run it |
| --- | --- | --- |
| `npm run test:sandbox` | Node-only tests (`*.node.test.ts`) | While you work, for fast feedback |
| `npm test` | The full Extension Host suite | Before a pull request |
| `npm run test:ui` | ExTester UI tests in a real VS Code window | When you change the UI |
| `./scripts/run-integration-tests.sh` | Tests against a real local platform | When you change platform communication |

`npm test` and the UI tests use the VS Code version in `package.json` under
`config.vscodeTestVersion`.

### UI tests

The UI tests install a test build into a fresh editor profile under the system
temp directory. Therefore, they never change your own editor. Only the failure
screenshots of the latest run are kept.

The student workflow test covers sign-in, the assignment root, course
selection, download, submission, and grading. It runs against a fake platform
on local port 47123, and `OPENCS_UI_TEST_PLATFORM_PORT` changes the port.
Sign-in uses the real browser flow with a stand-in browser, so no real browser
opens.

CI runs the UI tests on Linux as an advisory job. This means a failure shows
red but does not block merging. [ADR 0006](../adr/0006-run-extester-ui-tests-as-an-advisory-linux-ci-job.md)
explains why.

### Integration tests

The integration tests run against a real local platform, so they need more
setup than the other tests:

1. Start the local platform. It needs Docker and a checkout of the IntroCS
   repository. If the checkout is not at the default location, set
   `AALTO_OPENCS_INTROCS_DIR`.

   ```bash
   ./scripts/start-local-platform.sh --with-test-course
   ```

   `--with-test-course` adds the course that the integration tests use. Run
   `./scripts/start-local-platform.sh --help` for all options.
2. Copy `.env.test.example` to `.env.test.local` and fill in the test student
   credentials. Git ignores `.env.test.local`.
3. Run the tests:

   ```bash
   ./scripts/run-integration-tests.sh
   ```

4. Check the passing and pending counts. Missing configuration makes test cases
   skip instead of fail, so a green run with many pending tests is not a real
   pass.

## Release package

This command builds a production bundle and a VSIX package without the
development settings:

```bash
./scripts/prepare-release.sh
```
