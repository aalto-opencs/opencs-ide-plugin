# Development Tools

## Summary

Development tools let developers reproduce local UI states without changing
real platform results. They exist only in development bundles, so production
bundles never ship test-only controls.

## What the Student Sees

Students see nothing from this page, because production bundles compile the
development controllers and the status bar item out of the extension.
Developers see:

- the **Aalto OpenCS Test Tools** status bar item, which opens a picker
  titled **Aalto OpenCS Development Tools**;
- three launch configurations: **Run Extension (Fresh User Layout)**, **Run
  Extension (Fresh Production Profile)**, and **Run Extension (Current
  Development Layout)**.

## Main Flow

### Test tools

In a non-production development bundle that runs as an Extension Development
Host, the **Aalto OpenCS Test Tools** status bar item can:

- mark an assignment of the selected course complete locally;
- clear all in-memory completion overrides (**Reset Test Completions**);
- change the cached end date of the selected course instance to show each
  warning state (**Change Selected Instance End Date**); or
- reset all extension test data after explicit confirmation (**Reset All
  Extension Test Data**).

| End date option | Warning it shows |
| --- | --- |
| **End in 10 days** | the one-time 14-day warning |
| **End in 5 days** | the one-time 7-day warning |
| **Ended yesterday** | the ended-instance warning |

### Launch profiles

| Launch profile | Editor profile | Platform URLs |
| --- | --- | --- |
| **Fresh User Layout** | temporary | local: API `http://localhost:8842/api`, website `http://localhost:7799` |
| **Fresh Production Profile** | temporary | production API and website URLs |
| **Current Development Layout** | the existing Extension Development Host profile and layout | the URL settings |

- Development builds contribute machine settings that override the API and
  website URLs. The release package does not contribute those settings.
- Run `./scripts/prepare-release.sh` to build a production bundle and create a
  VSIX without the development URL settings.

## Rules

### Platform URLs

- The extension always uses the API-backed repositories at runtime.
  Development profiles may override the API and website URLs, but there is no
  mock API setting.
- In a development-tools build, the launch profiles override the URL settings
  only when `AALTO_OPENCS_IDE_DEVELOPMENT_PROFILE` is `production` or `local`.
  Without either value, the URL settings apply.
- Production builds always use the production API and website URLs, even if
  old URL values remain in the editor settings.
- **Fresh Production Profile** must force the real production URLs without
  inheriting a developer's local URL settings.
- **Fresh User Layout** must reach the local platform even though its
  temporary profile starts without URL settings.
- URL overrides must use HTTPS. HTTP is allowed only for the exact local hosts
  `localhost`, `127.0.0.1`, and `[::1]`. The extension rejects URLs with
  credentials, query strings, fragments, invalid syntax, or other schemes
  before it initializes.

### Test data

- The extension stores completion overrides only in memory and scopes them by
  student, course, course instance, and assignment.
- Completion overrides affect only the Course Parts display. They do not
  create platform submissions, points, or persisted grading results.
- Changing the end date of a course instance edits only the cached local
  selection metadata, for warning tests. It also resets the record of which
  end-date reminders were shown, so each reminder can appear again.
- **Reset All Extension Test Data** clears sessions, assignment roots, course
  selections and caches, current assignments, submission history, queued
  activity log entries, and completion overrides.
- **Reset All Extension Test Data** keeps downloaded assignment files and
  platform data. It also keeps the saved Python command and the Assignment
  Handout view preference.
- Simulated state must never be uploaded or presented as a real platform
  result.

## Failures and Edge Cases

- Without a signed-in student, the picker offers only **Reset All Extension
  Test Data**. With a signed-in student but no selected course, the picker
  also offers only that action and explains that marking an assignment
  complete requires a selected course and version.
- Cancelling a picker or the reset confirmation changes nothing.
- A failure to load the course structure ends the action without applying a
  completion override. The development controller has no custom recovery
  flow.

## Not Covered

- Student-facing cheats or completion controls.
- Keeping completion overrides across extension restarts.
- Resetting platform enrolments or submissions.
- Built-in mock platform data.
- Running automated grader submissions from **Fresh Production Profile**.

## Related

- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  shows completion overrides and course instance end warnings.
- [Authentication and Account Management](./authentication.md) provides the
  real platform session that the development tools use.
- [Initial Setup and Assignment Root](./initial-setup.md) state is reset
  without deleting student files outside extension storage.

## Open Questions

- Repository tests cover the in-memory completion scoping, and lifecycle tests
  cover reset-like preservation of downloaded assignments. The picker flows,
  cached end-date changes, bundle exclusion, and the full reset are not
  directly tested.

## Code

- `src/features/development/developmentCompletionController.ts`: the test
  tools picker, end-date changes, and the reset confirmation.
- `src/features/development/developmentCompletionRepository.ts`: in-memory
  completion overrides.
- `src/commands/registerCommands.ts`: the status bar item and the reset of
  all extension data.
- `src/config/configuration.ts`: launch-profile and production URL selection.
- `src/infrastructure/endpointUrl.ts`: URL override validation.
