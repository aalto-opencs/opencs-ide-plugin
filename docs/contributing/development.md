# Development

This page explains how to set up the project, run the extension in an editor,
point it at another platform, and build a release package.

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

The project has four kinds of tests: Node-only tests, Extension Host tests, UI
tests, and integration tests. [Testing](./testing.md) explains when to run
each kind and how to tell a real pass from a skipped run. The integration
tests also need a local platform, which
[Local Platform](./local-platform.md) explains how to start.

## Release package

This command builds a production bundle and a VSIX package without the
development settings:

```bash
./scripts/prepare-release.sh
```

This command does not publish anything. Publishing starts only when a new
version tag is pushed, as described in [Publishing](../publishing.md).
