# Syntax Checking

## Purpose

Syntax checking gives students fast, local feedback about the files selected
for submission. Python assignments get a parse check. Cross-Platform
Development assignments get a Dart or Flutter analyzer check. Neither check
runs the student's program or predicts whether the grader will accept the
solution.

## Actors

- A signed-in student working on a downloaded Python assignment or
  Cross-Platform Development assignment.
- The desktop editor, using the computer's Python command or the `dart` or
  `flutter` command on `PATH`.

## Main Flow

### Manual check

1. The student chooses **Check Syntax** for the current downloaded assignment.
2. The extension saves unsaved documents inside that assignment.
3. It resolves the same file selection used to prepare a submission and checks
   the selected source files for the assignment's language:
   - Python: every selected file whose name ends in `.py`, case-insensitively.
   - Dart and Flutter: every selected file whose name ends in `.dart`,
     case-insensitively.
4. If the check finds no problems, the student sees how many files passed.
5. If problems are found, they appear as editor diagnostics and in the
   Problems view. The first affected file opens at the reported location.

### Check during submission

1. After validating the downloaded assignment's content hash, the extension
   prepares the exact file payload intended for upload.
2. Before showing the final file-confirmation dialog, it checks the source
   files in that prepared payload.
3. A successful check is stated in the confirmation dialog. The dialog also
   makes clear that assignment tests were not run.
4. Reported problems interrupt the normal flow and ask the student to review
   them, submit anyway, or cancel.
5. If the local check is unavailable, submission continues only when the
   student explicitly chooses **Submit Without Checking**.

## Rules & Conditions

- Syntax checking is supported for Python assignments and for assignments in
  the Cross-Platform Development course (slug `cross-platform-development`).
  Other assignments have no syntax check.
- A Python assignment is a download whose original starter archive contained
  a root-level `main.py` and no public-test runner; assignment metadata records
  this as `localRuntime: "python"`. The course slug does not matter, so test
  and seasonal course instances are supported. Downloads made before this
  detection existed have no recorded runtime and remain supported only in the
  `introduction-to-programming` course; redownloading records the runtime.
- A Cross-Platform Development assignment is checked with `flutter analyze`
  when its `pubspec.yaml` depends on the Flutter SDK or `flutter_test`, and
  with `dart analyze` otherwise.
- Checking runs only in a desktop editor. Elsewhere, choosing
  **Check Syntax** shows an information message instead.
- The visible manual action targets the current assignment, not the active
  editor file.
- The Exercise view shows **Check Syntax** for a downloaded Python assignment
  or Cross-Platform Development assignment.
- The editor-title **Check Syntax** button appears for any downloaded current
  assignment. It is enabled only in a desktop editor when the assignment
  supports syntax checking. Unlike **Run**, it does not require a trusted
  workspace or a `main.py` file.
- A version 3 assignment manifest restricts checking to its declared submission
  files. Older downloads use the extension's normal submission-file discovery
  policy.
- Selected files in other languages remain part of the submission but are
  ignored by the syntax check.
- Each new check replaces all diagnostics from the previous check.
- Editing a file clears the syntax diagnostics attached to that file. Other
  checked files retain their diagnostics until they are edited or another check
  runs.

## Outcomes

### Passed

- The result reports the number of checked files.
- A manual check shows a success notification.
- During submission, the final confirmation states that syntax passed.
- Passing the syntax check does not mark the assignment complete and does not
  change grader results or points.

### Problems found

- Each reported problem includes a file, line, column, and message from the
  Python parser or the Dart analyzer.
- Python problems have error severity. Dart and Flutter problems keep the
  analyzer's error, warning, or info severity.
- Problems are attributed to **Aalto OpenCS Syntax Check**.
- A manual check opens the first problem and reveals the Problems view
  immediately; the summary notification does not block that navigation.
- During submission, **Review Errors** opens the first problem and stops the
  submission attempt. **Submit Anyway** proceeds to the normal file
  confirmation. Closing the warning cancels submission.

## Failure Behavior

- If no current downloaded assignment can be resolved, the student is asked to
  select and download an assignment.
- If dirty assignment documents cannot be saved, the manual check stops and
  asks the student to save them.
- If no files in the assignment's language are selected, the check is
  unavailable rather than successful.
- If Python is not found, the check is unavailable rather than failed. A manual
  check shows the not-found warning with **Install Python** and
  **Select Python Command**; the submission pre-check explains it in the
  **Submit Without Checking** warning.
- If `dart` or `flutter` is not found on `PATH`, the check is unavailable and
  says which command was missing.
- If Python or the analyzer does not return a readable result, the check is
  unavailable rather than failed.
- A manual unavailable result displays guidance and makes no submission.
- During submission, an unavailable result requires the explicit
  **Submit Without Checking** choice; dismissing the warning cancels.
- Unsupported assignments and web editors skip the submission pre-check and
  retain the normal submission flow.

## Interactions With Other Features

- The assignment's submission-file selection policy determines which source
  files are checked.
- **Run Assignment** executes `main.py` in an interactive terminal and can
  reveal runtime or behavioral problems. Syntax checking is separate and does
  not execute the program.
- **Run Public Tests** runs a Cross-Platform Development assignment's tests;
  see [Local Public-Test Execution](./local-public-test-execution.md).
- The platform grader remains authoritative even when the local syntax check
  passes or reports a problem.

## Important Constraints

- The saved Python command is used, including its supported arguments and
  quoted paths. Detection and selection are described in
  [Local Python Assignment Running](./local-python-assignment-running.md#python-command).
- For Python, student source is copied to temporary storage for parsing and
  the temporary data is removed afterward. The check does not create reports,
  bytecode caches, or other files in the assignment folder.
- The Dart and Flutter analyzers run in the assignment folder.
- Syntax checking uses the prepared submission contents. It does not upload
  source, contact the platform, create a submission, or run grader tests.

## Non-Goals

- Proving that the program produces correct output.
- For Python: checking style, types, dependencies, imports, or assignment
  requirements.
- Replacing local execution or platform grading.
- Blocking every submission that contains a local syntax error.

## Open Questions

- The manual diagnostics and submission warning flows do not currently have
  direct extension-host tests. Service tests cover file filtering, structured
  syntax errors, analyzer output parsing, and Python command parsing.
