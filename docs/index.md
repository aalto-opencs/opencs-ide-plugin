# Aalto OpenCS IDE Documentation

These pages are for people who build and maintain the extension. Students use
the
[OpenCS IDE extension guide](https://opencs.aalto.fi/en/information/opencs-ide-extension)
on the OpenCS website instead.

## Find a page

| I want to… | Read |
| --- | --- |
| Build and run the extension | [Development](./contributing/development.md) |
| Run the tests | [Testing](./contributing/testing.md) |
| Start a local platform | [Local Platform](./contributing/local-platform.md) |
| Understand how the code is organized | [Architecture](./explanation/architecture.md) |
| Know exactly how a feature behaves | [Feature reference](./reference/index.md) |
| Know what data the extension stores and where | [Data Storage](./reference/data-storage.md) |
| Look up a command, view, or setting | [Commands, views, and settings](./reference/commands-settings-views.md) |
| Understand how views stay up to date without too many requests | [Snapshot synchronization](./explanation/synchronization-and-request-budget.md) |
| Understand why a design decision was made | [Architecture decisions](#architecture-decisions) |
| Release a new version | [Publishing](./publishing.md) |
| Update the extension icons | [Branding](./branding.md) |
| See what changed in each release | [`CHANGELOG.md`](../CHANGELOG.md) |
| Contribute code or documentation | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |

## Architecture decisions

Each decision record explains one design choice and why it was made.

| ADR | Decision |
| --- | --- |
| [0001](./adr/0001-derive-public-test-runners-from-starters.md) | Derive public-test runners from starter archives |
| [0002](./adr/0002-coordinate-plugin-api-synchronization.md) | Coordinate extension API synchronization |
| [0003](./adr/0003-store-ide-action-logs-as-submission-linked-events.md) | Store bounded activity logs as submission-associated events |
| [0004](./adr/0004-derive-local-python-runtime-from-starters.md) | Derive the local Python runtime from starter archives |
| [0005](./adr/0005-detect-the-python-command-instead-of-configuring-it.md) | Detect the Python command instead of configuring it |
| [0006](./adr/0006-run-extester-ui-tests-as-an-advisory-linux-ci-job.md) | Run ExTester UI tests as an advisory Linux CI job |

New decisions use the [ADR template](./contributing/templates/adr.md).
