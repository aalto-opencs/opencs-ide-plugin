# Aalto OpenCS IDE

<img src="media/aalto-opencs-ide-marketplace.png" alt="OpenCS bracket and cursor symbol on a pink tile" width="96" height="96">

Aalto OpenCS IDE is a VS Code and VSCodium extension for
[OpenCS](https://opencs.aalto.fi/en) programming assignments. It allows
students to sign in, download an assignment, work on local files, submit, and
read the grading result without leaving the editor. The platform stays
responsible for courses, grading, points, and completion, while the extension
only works with local files and shows platform results.

The extension is published with the identifier
`aalto-opencs.aalto-opencs-ide`.

**Students:** use the
[OpenCS IDE extension guide](https://opencs.aalto.fi/en/information/opencs-ide-extension)
on the OpenCS website. This repository is for people who build and maintain
the extension.

## Quick start

Install the dependencies and build the extension:

```bash
npm install
npm run compile
```

Then open this folder in VS Code and start the
**Run Extension (Fresh Production Profile)** launch configuration. This opens
a new editor window with the extension connected to production.
[Development](docs/contributing/development.md) explains the other launch
configurations and release packaging, while
[Testing](docs/contributing/testing.md) explains the tests.

## Documentation

| Page | Use it to |
| --- | --- |
| [Documentation index](docs/index.md) | Find any page by task |
| [Development](docs/contributing/development.md) | Build and run the extension |
| [Testing](docs/contributing/testing.md) | Run the tests and read their results |
| [Feature reference](docs/reference/index.md) | Check exactly how a feature behaves |
| [Architecture decisions](docs/index.md#architecture-decisions) | Understand why a design decision was made |
| [Publishing](docs/publishing.md) | Release a new version |
| [Changelog](CHANGELOG.md) | See what changed in each release |

## Code layout

The source code is organized by feature under `src/features/`, and
`src/commands/registerCommands.ts` connects the features.
[Architecture](docs/explanation/architecture.md) explains the layout and the
roles inside each feature.

## Security and data boundaries

The extension handles student source code and a platform session. Therefore,
it follows these rules. [Data Storage](docs/reference/data-storage.md) lists
everything it stores.

- Store sessions only in the editor's `SecretStorage`.
- Send the session token as the raw `Authorization` header value.
- Never log tokens, authorization codes, student identifiers, or student
  source code.
- Upload source code only after the student reviews the selected files and
  confirms the submission.
- Preserve student files during normal cleanup and sign-out.
- Leave grading, points, completion, and hidden tests to the platform.

## Licensing and contributions

This project's software and technical documentation are [MIT licensed](LICENSE).
Separately licensed third-party material and dependencies retain their existing
licenses and notices. The software license does not license separately supplied
course content, assignments, solutions, or student submissions.

All contributors, including maintainers and direct committers, must follow
[CONTRIBUTING.md](CONTRIBUTING.md) and have the rights to submit their original
contributions under MIT.

## Contributors

Thanks to the people who have contributed to this project. This static snapshot
preserves commit authors and human coauthors from the default-branch history
through [2a06d3b](https://github.com/aalto-opencs/opencs-ide-plugin/commit/2a06d3b531d27bc64068bd270868cf5b6219e171),
reviewed on 22 October 2026. Aliases have been consolidated; unmerged branch
contributions are not included.

- [@manh-bui](https://github.com/manh-bui)

### Automation credits

Git history also records Dependabot, Claude. These are listed separately
from human contributors.

These credits are not a statement of copyright ownership or a license grant.
Keep them when moving repositories or replacing history; add future contributors
without removing the historical credits.
