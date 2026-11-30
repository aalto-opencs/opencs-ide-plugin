# Local Assignment Running

## Summary

Local assignment running lets a student run the current Python assignment in
an interactive editor terminal before submitting it. The run is a local
convenience. It does not replace platform grading.

The same **Run Assignment** action also runs Cross-Platform Development
assignments with Dart or Flutter. This page describes both. It also defines
what makes a Python assignment and how the extension finds the Python command,
since running and syntax checking both depend on them.

## What the Student Sees

- **Run Assignment** in editor titles, and **Run Current Exercise** in the
  Exercise view. Both run the remembered current assignment.
- A new terminal named `Aalto OpenCS: <assignment name>`, rooted at the
  assignment folder.
- **Aalto OpenCS IDE: Select Python Command** in the Command Palette.

The student needs to be signed in to the desktop editor and to have downloaded
the assignment.

## Main Flow

1. The student selects and downloads a Python assignment whose assignment
   folder contains a root-level `main.py`.
2. **Run Current Exercise** appears in the Exercise view, and the editor-title
   **Run Assignment** action becomes usable.
3. When the student chooses either one, the extension saves every unsaved
   document inside the current assignment folder.
4. The extension records the selected files as a compact diff in the activity
   log.
5. It opens a new interactive terminal rooted at the assignment folder and
   runs the saved Python command followed by `main.py`.

## Rules

### Python assignment

A Python assignment is a download whose original starter archive contained a
root-level `main.py` and no public-test runner. Assignment metadata records
this as `localRuntime: "python"`. The course slug does not matter, so test and
seasonal course instances are supported.

Downloads made before this detection existed have no recorded runtime. They
remain supported only in the `introduction-to-programming` course, and
redownloading records the runtime.

### Where the action appears

The editor-title action and the Exercise-view row use different conditions.

**Run Assignment** is visible in editor titles whenever the current assignment
is recognized as downloaded. Visibility does not depend on the active editor
belonging to that assignment, and it does not mean the action is usable. The
action is usable only when all of the following are true:

- the extension is running in a desktop editor;
- the workspace is trusted;
- the current assignment is a valid extension-managed download;
- the assignment is a Python assignment or a Cross-Platform Development
  assignment; and
- the assignment folder contains the entry point as a file at its root:
  `main.py` for a Python assignment, or the file listed under
  [Cross-Platform Development assignments](#cross-platform-development-assignments).

The Exercise view shows **Run Current Exercise** under the same conditions,
with one difference: a Cross-Platform Development download must also have a
stored runner. Otherwise the view hides the row. For example, assignments that
are neither Python nor Cross-Platform Development, web editors, missing
downloads, untrusted workspaces, and assignments without the root-level entry
point do not show it.

The editor-title check does not require a stored runner. Therefore, if a
Cross-Platform Development download has no stored runner but has a root-level
`main.py`, **Run Assignment** is enabled, and choosing it shows "Redownload the
assignment before running its Dart or Flutter code." Redownloading helps only
when the new starter archive has a supported public-test runner. A starter
archive with `main.py` and no runner is recorded as a Python assignment, but
the Cross-Platform Development rule still applies first, so the run keeps
failing.

Both entry points run the remembered current assignment, so opening a
different file or switching editor tabs does not change what runs.

### Running Python

- The fixed entry point is `main.py` at the root of the assignment folder. The
  extension does not infer another entry point from the active file or the
  submission manifest.
- The terminal working directory is the current assignment folder.
- The extension sends the saved Python command followed by `main.py` to an
  interactive terminal instead of running it as a hidden process. Therefore
  the student's shell and local Python installation decide how the program
  behaves.
- Each run creates a new terminal. The extension does not reuse an earlier
  assignment terminal.
- The extension uses terminal shell integration when it becomes available
  within 3 seconds. Without shell integration, it sends the command as plain
  terminal text, and the terminal output is the only feedback.

### Cross-Platform Development assignments

For assignments in the `cross-platform-development` course, **Run Assignment**
uses the public-test runner stored in assignment metadata to choose a fixed
Dart or Flutter command. The runner comes from
[Local Public-Test Execution](./local-public-test-execution.md).

| Stored runner | Required root file | Command |
| --- | --- | --- |
| `dart-main-test` | `main.dart` | `dart run main.dart` |
| `dart-test` | `pubspec.yaml` | `dart run` |
| `flutter-test` | `pubspec.yaml` | `flutter run` |

A download without a stored runner shows "Redownload the assignment before
running its Dart or Flutter code." A missing required file shows "The
downloaded assignment does not contain the required Dart or Flutter
entrypoint." and opens no terminal.

### Python command

The Python command belongs to the computer. The extension keeps it in
extension storage, and every student who signs in on that computer shares it.
There is no setting for it.

When no command is saved, the first **Run Assignment** or **Check Syntax**
looks for one. It checks the platform options in this order:

| Platform | Options, in order |
| --- | --- |
| macOS and Linux | `python3`, then `python` |
| Windows | `py`, then `python` |

Each check starts the command in the background with a short version script:
no terminal, no shell, and no student code. A check that takes longer than
5 seconds counts as failed. The extension saves the first
option that reports Python 3. A one-time notice then names it and points to
**Aalto OpenCS IDE: Select Python Command**.

If no option reports Python 3, the extension saves nothing. The student sees
"Python 3 was not found on this computer." with two actions: **Install Python**
opens the python.org downloads page, and **Select Python Command** opens the
picker.

**Select Python Command** works only in the desktop editor. In a web editor,
it shows "Choosing a Python command is available only in the desktop IDE." It
lists the options that start Python 3, with their
versions and paths, and marks the current command. It also offers
**Enter a command…** for a custom command or path. The extension saves a
choice only after it reports Python 3; otherwise the saved command stays
unchanged.

A Python run that ends with exit code 127, or 9009 on Windows, shows the same
not-found warning. Dart and Flutter runs do not show it. The extension can see the exit code only through shell
integration.

### Outcomes

- The terminal opens and receives the run command for interactive execution.
- A run event in the activity log contains the time of the click and compact
  changes since the previous retained state. See
  [Assignment Activity History](./assignment-activity-history.md).
- The extension does not capture terminal input or output in the activity log.
- Running does not upload source, create a platform submission, run grader
  tests, award points, or mark the assignment complete.

## Failures and Edge Cases

| Situation | Behavior |
| --- | --- |
| Web editor | Reports that local code execution is desktop-only. |
| Untrusted workspace | Asks the student to trust the workspace before running. |
| No signed-in student, assignment root, current assignment, or matching assignment metadata | Stops and asks the student to select and download an assignment. |
| Not a Python or Cross-Platform Development assignment | Reports that local running is not available for this assignment. |
| An unsaved document inside the assignment cannot be saved | Stops before collecting files or opening the terminal. |
| Submission-file collection fails | Stops and shows that error. |
| `main.py` is missing | Opens no terminal and shows an error. |
| No Python command is saved and none is found | Opens no terminal and shows the not-found warning. |
| The activity log cannot keep the event | The run continues. |
| Python errors or a non-zero exit status after the command is sent | Stay visible in the terminal. The extension does not turn them into grading results or notifications. |

Edge cases:

- A download that is neither a Python assignment nor a Cross-Platform
  Development assignment still makes the editor-title action visible but
  disabled, while the Exercise view hides the run row.
- A Python assignment without a root-level `main.py` also leaves the
  editor-title action visible but disabled.
- The extension saves only dirty documents inside the current assignment
  folder. Files in sibling folders are not included, even when their paths
  share a prefix.
- A version 3 assignment manifest controls which files the activity log
  records, but it does not change the fixed `main.py` entry point. Older
  downloads use normal
  [submission-file selection](./submission-file-selection.md) for the activity
  log.
- The extension records the activity before preparing the terminal. If
  terminal preparation then fails, the recorded run attempt can stay in the
  history.
- Assignment metadata must match the current student and assignment. A local
  directory with a similar name is not enough.
- The remembered current assignment belongs to the signed-in student and can
  survive an extension reload. Selecting another course clears it.

## Not Covered

- Local running for assignments whose starter archive has no root-level
  `main.py`, such as WSD assignments, apart from the Cross-Platform Development
  commands above.
- Running the active editor file, or letting the student choose an entry
  point.
- Reproducing the platform grader, its tests, sandbox, or execution
  environment.
- Inferring correctness, completion, or points from a local run.

## Related

- [Syntax Checking](./syntax-checking.md) uses the same Python command but a
  broader availability condition: it does not need a trusted workspace or
  `main.py`, and it never runs the program.
- [Local Public-Test Execution](./local-public-test-execution.md) runs the
  public tests of a Cross-Platform Development assignment and stores the runner
  used above.
- [Assignment Activity History](./assignment-activity-history.md) keeps the
  compact activity until it is delivered separately after a submission.
- [ADR 0004](../adr/0004-derive-local-python-runtime-from-starters.md) and
  [ADR 0005](../adr/0005-detect-the-python-command-instead-of-configuring-it.md)
  record why the runtime comes from the starter archive and why the Python
  command is detected.

## Open Questions

- Service tests cover course support, entry-point validation, command
  preparation, and assignment-folder containment. The editor-title visibility,
  usability context, document-saving flow, terminal lifecycle, and run-activity
  controller flow do not have focused Extension Host tests.

## Code

- `src/features/localExecution/localPythonExecutionController.ts`: run
  command, saving, activity, and terminal.
- `src/features/localExecution/localPythonExecutionService.ts`: Python
  assignment rule, entry points, and run commands.
- `src/features/localExecution/pythonCommandService.ts`: Python command
  detection and storage.
- `src/features/localExecution/pythonCommandController.ts`: notices, the
  not-found warning, and the picker.
- `src/features/assignments/localRuntimeDetector.ts`: detects `main.py` in the
  starter archive.
- `src/features/assignments/exerciseTreeProvider.ts`: the Exercise-view row.
