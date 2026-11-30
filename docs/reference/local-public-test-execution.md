# Local Public-Test Execution

## Summary

Local public-test execution lets students run the public tests supplied with a
supported Cross-Platform Development assignment before submitting it. The
result is advisory terminal output, and platform grading stays authoritative.

## What the Student Sees

- **Run Public Tests** in editor titles (the command
  **Aalto OpenCS IDE: Run Public Tests**) and in the Exercise view.
- A new interactive terminal rooted at the assignment folder, running the
  fixed test command.

## Main Flow

1. The student downloads or redownloads a Cross-Platform Development
   assignment.
2. The extension inspects the original starter archive. When the layout is
   supported, it stores one fixed runner in the assignment metadata.
3. **Run Public Tests** becomes usable in a trusted desktop editor.
4. When the student chooses it, the extension saves dirty documents inside the
   assignment folder. It also records a `public-test` compact diff in the
   activity log, using the normal
   [submission-file selection](./submission-file-selection.md).
5. It opens a new terminal rooted at the assignment folder and sends the fixed
   command for the stored runner.

## Rules

### Supported runners

| Starter archive shape | Stored runner | Command |
| --- | --- | --- |
| Root-level `main_test.dart`, no Dart files beneath `test/`, and neither a Flutter nor a Dart `test` dependency | `dart-main-test` | `dart run main_test.dart` |
| Dart files beneath `test/` and a Dart `test` dependency, without Flutter dependency markers | `dart-test` | `dart test` |
| Dart files beneath `test/` and Flutter dependency markers, without a Dart `test` dependency | `flutter-test` | `flutter test` |

A `pubspec.yaml` with both Flutter markers and a Dart `test` dependency gets
no runner.

Detection uses the original downloaded archive, not the editable assignment
folder. Unsupported courses, missing or ambiguous layouts, and legacy
downloads without stored runner metadata do not offer the action. The
extension never accepts an arbitrary command from assignment metadata.

### Availability

- Public tests are supported only for `cross-platform-development`.
- The editor-title **Run Public Tests** button appears whenever the current
  assignment is downloaded. It is enabled only in a desktop editor, in a
  trusted workspace, when the download has a stored runner. The Exercise view
  shows the row only under those same conditions.
- Untrusted workspaces block both **Run Assignment** and
  **Run Public Tests**.
- Existing downloads stay usable for editing and submission. However, the
  student must redownload them before the extension can derive public-test
  metadata.

### Running

- Each accepted click creates a new interactive terminal. The extension
  ignores a second click within one second; later clicks can start another
  terminal.
- Public tests run from the assignment folder. The extension does not install
  dependencies, look for executables, or enforce toolchain versions.
- The extension keeps public-test activity locally until a later submission.
  Running public tests does not upload source, create a submission, contact
  the grader, award points, or mark an assignment complete.

## Failures and Edge Cases

| Situation | Behavior |
| --- | --- |
| Web editor | Reports that local public tests are desktop-only. |
| Untrusted workspace | Asks the student to trust the workspace first. |
| No matching downloaded assignment | Explains that the student must select and download an assignment first. |
| Legacy or unsupported download | Explains that public tests are unavailable and suggests redownloading when supported. |
| Saving or collecting source files fails | Stops before opening a terminal. |
| Dart or Flutter is missing, or the command fails | Stays visible in the terminal. The extension does not store a pass or fail result. |
| The activity log cannot keep the event | The run continues. |

## Not Covered

- Reproducing the platform grader or hidden tests locally.
- Parsing terminal output or showing public-test result badges.
- Downloading pristine tests at run time or repairing modified tests.
- Installing dependencies automatically or changing student files.

## Related

- [Assignment Download and Redownload](./assignment-downloads.md) owns archive
  validation and runner metadata.
- [Assignment Activity History](./assignment-activity-history.md) describes
  the queued `public-test` diff and its later, separate delivery.
- [Local Assignment Running](./local-assignment-running.md)
  describes **Run Assignment**, which also uses the stored runner to run a
  Cross-Platform Development assignment.
- [Submission and Grading](./submission-and-grading.md) stays authoritative
  for correctness, points, and completion.
- [ADR 0001](../adr/0001-derive-public-test-runners-from-starters.md) records
  why runners come from the starter archive.

## Code

- `src/features/assignments/publicTestRunnerDetector.ts`: derives the runner
  from the starter archive.
- `src/features/localExecution/publicTestExecutionService.ts`: maps the
  stored runner to its fixed command.
- `src/features/localExecution/publicTestExecutionController.ts`: the command,
  availability, saving, activity, and terminal.
- `src/features/assignments/exerciseTreeProvider.ts`: the Exercise-view row.
