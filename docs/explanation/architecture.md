# Architecture

## In Short

The source code is organized by feature. Each feature splits its code into
the same four roles: controllers, services, repositories, and models. One file,
`src/commands/registerCommands.ts`, creates all of these parts and connects
them. This keeps each feature easy to find and keeps the wiring in one place.

## How It Works

The diagram shows how one command flows through the roles. A controller
handles the editor UI, a service decides what to do, and a repository talks to
the platform, editor storage, or the file system.

```mermaid
flowchart TB
  extension["src/extension.ts<br/>activate"] --> lifecycle["src/lifecycle/<br/>reinstall cleanup"]
  extension --> root["src/commands/registerCommands.ts<br/>composition root"]
  root --> views["Tree views and webviews"]
  root --> controllers
  subgraph feature["Each feature under src/features/"]
    controllers["Controllers<br/>commands, dialogs, views"] --> services["Services<br/>behavior and synchronization"]
    services --> repositories["Repositories"]
    models["Models<br/>contracts and persisted data"]
  end
  repositories --> http["src/infrastructure/<br/>HTTP client and request scheduler"]
  http --> platform[("OpenCS platform API")]
  repositories --> storage[("Editor storage<br/>secret storage, global state")]
  repositories --> files[("Assignment folder")]
```

[Data Storage](../reference/data-storage.md) lists what each storage location
holds.

### Where the code is

| Location | Responsibility |
| --- | --- |
| `src/extension.ts` | Activates the extension and starts lifecycle initialization. |
| `src/commands/registerCommands.ts` | Creates repositories, services, controllers, views, and commands, and owns the shared UI refresh. |
| `src/config/` | Reads the API and website URLs and other extension configuration. |
| `src/infrastructure/` | The shared HTTP client, request scheduling, API errors, and the extension URI router. |
| `src/views/registerViews.ts` | Registers the tree views and coordinates them. |
| `src/types/` | Type declarations for dependencies that ship without them. |
| `src/lifecycle/` | Initializes extension storage and cleans it up safely. |
| `src/features/auth/` | Browser sign-in with PKCE, the stored session, and the authentication UI. |
| `src/features/courses/` | Enrolments, course instance selection, the course cache, and the Course Parts tree. |
| `src/features/courseMaterials/` | The course structure API contract and service. |
| `src/features/assignments/` | The assignment root, downloads, assignment metadata, deep links, the handout, and the Exercise tree. |
| `src/features/localExecution/` | Running assignments, syntax checking, public tests, and the Python command. |
| `src/features/submissions/` | File selection, upload, grading status polling, submission history, and results. |
| `src/features/assignmentActivity/` | The activity log and its delivery to the platform. |
| `src/features/account/` | The Account UI. |
| `src/features/coursePoints/` | Points for the selected course instance. |
| `src/features/platformStatus/` | The public platform status check. |
| `src/features/development/` | Test tools that exist only in development builds. |
| `src/test/` | Node-only and Extension Host tests. `src/test/integration/` holds the integration tests. |
| `src/ui-test/` | UI tests and their fake platform. |

### The four roles

Each feature uses the same four roles, so a reader knows where to look in any
feature:

- **Controllers** own the editor UI: commands, dialogs, notifications, editors,
  and tree view interactions.
- **Services** coordinate behavior. They stay independent of the editor UI
  where practical, which allows tests without a VS Code window.
- **Repositories** own platform API access, persisted state, and file system
  access. A feature defines a repository interface only when it needs more
  than one implementation or a focused test double.
- **Models** describe feature contracts and persisted data.

The roles follow the extension's needs, not the platform's structure.
Therefore, the extension does not copy the platform's API, controller, and
service modules just for symmetry. For example, there is no separate
`authApi.ts`, because the authentication repository already owns that API
access.

### One composition root

`src/commands/registerCommands.ts` is the only place that creates concrete
repositories and connects features. The main benefit is that every dependency
between features is visible in one file. The main drawback is that the file is
large, so a change there needs care.

At runtime, every repository is backed by the platform API. Tests may use
feature-local test doubles. However, the extension has no mock mode that a
student or developer can switch on.

### Refreshing the UI

After a change to the sign-in state, the assignment root, the selected course
instance, or the current assignment, the extension calls the shared
`refreshUiState()` in `registerCommands.ts`. This updates every view and
context key together, so the views do not disagree with each other.

A tree provider's `refresh()` only asks the editor to rebuild the view. It
does not fetch new data from the platform. Therefore, a submission must never
use a tree refresh as a safety check. How data is fetched and cached is
explained in
[Snapshot Synchronization and Request Budget](./synchronization-and-request-budget.md).

### Development-only code

`src/features/development/` exists only in development builds, and the release
script checks that the production bundle does not contain it. Development
helpers must never become an alternative to the platform-backed workflow.
[Development Tools](../reference/development-tools.md) describes what they
do.

## Why

The feature-oriented layout keeps all code for one student task together.
For example, a change to submissions usually stays inside
`src/features/submissions/`. The shared roles then make each feature look the
same, so moving between features is easy.

The single composition root and the shared refresh follow from the same goal:
one place for wiring and one place for UI updates. This helps avoid features
that quietly create their own dependencies or refresh views in a different
order.

## Related

- [Snapshot Synchronization and Request Budget](./synchronization-and-request-budget.md)
  explains how features read platform data.
- [ADR 0002](../adr/0002-coordinate-plugin-api-synchronization.md) records the
  decision to coordinate platform reads per feature.
- [Commands, Views, and Settings](../reference/commands-settings-views.md)
  lists what the extension contributes to the editor.
