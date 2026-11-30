# Syntax Checking

## Summary

Syntax checking gives students fast, local feedback about the files selected
for submission. Python assignments get a parse check, and Cross-Platform
Development assignments get a Dart or Flutter analyzer check. Neither check
runs the student's program or predicts whether the grader will accept the
solution.

## What the Student Sees

- **Check Syntax** in editor titles (the command
  **Aalto OpenCS IDE: Check Assignment Syntax**) and in the Exercise view.
- Problems as editor diagnostics and in the Problems view, from the source
  **Aalto OpenCS Syntax Check**.
- During submission, a check result before the final file confirmation, with
  **Review Errors**, **Submit Anyway**, or **Submit Without Checking** when
  needed.

The student needs to be signed in to the desktop editor and to have downloaded
the assignment. The check uses the computer's Python command, or the `dart` or
`flutter` command. When `dart` or `flutter` is not found on `PATH`, the
extension tries again through the student's shell started with `-ilc`, so the
shell's startup files can add the command to `PATH`. On Windows, it tries
again through PowerShell.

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
5. If the check finds problems, they appear as editor diagnostics and in the
   Problems view. The first affected file opens at the reported location.

### Check during submission

1. After validating the downloaded assignment's content hash, the extension
   prepares the exact file payload intended for upload.
2. Before showing the final file-confirmation dialog, it checks the source
   files in that prepared payload.
3. The confirmation dialog states a successful check. The dialog also makes
   clear that assignment tests were not run.
4. Reported problems interrupt the normal flow and ask the student to review
   them, submit anyway, or cancel.
5. If the local check is unavailable, submission continues only when the
   student explicitly chooses **Submit Without Checking**.

## Rules

### Supported assignments

Syntax checking supports two kinds of assignments. Other assignments have no
syntax check.

The first kind is a Python assignment, as defined in
[Local Assignment Running](./local-assignment-running.md#python-assignment).

The second kind is an assignment in the Cross-Platform Development course
(slug `cross-platform-development`). The extension checks it with
`flutter analyze` when its `pubspec.yaml` depends on the Flutter SDK or
`flutter_test`, and with `dart analyze` otherwise. The analyzers run in the
assignment folder.

### Where the action appears

- Checking runs only in a desktop editor. Elsewhere, choosing
  **Check Syntax** shows an information message instead.
- The manual action targets the current assignment, not the active editor
  file.
- The Exercise view shows **Check Syntax** for a downloaded Python assignment
  or Cross-Platform Development assignment.
- The editor-title **Check Syntax** button appears for any downloaded current
  assignment. It is enabled only in a desktop editor when the assignment
  supports syntax checking. Unlike **Run Assignment**, it does not need a
  trusted workspace or a `main.py` file.

### Which files are checked

- The check uses the files selected for submission; see
  [Submission File Selection](./submission-file-selection.md). A version 3
  assignment manifest limits the check to its declared submission files, and
  older downloads use the normal discovery policy.
- Selected files in other languages stay part of the submission, but the
  syntax check ignores them.
- The Python check parses the prepared submission contents. The Dart analyzer
  instead runs on the selected files in the assignment folder, and it reads
  `pubspec.yaml` from the folder when the selection does not include it.
- The Dart analyzer reports more than syntax errors, for example type errors
  and lint findings.
- Syntax checking does not upload source, contact the platform, create a
  submission, or run grader tests. Neither check has a time limit.

### Python command and temporary files

- The Python check uses the saved Python command, including its supported
  arguments and quoted paths. The
  [Python command](./local-assignment-running.md#python-command)
  section describes how the extension finds and chooses it.
- For Python, the extension copies student source to temporary storage for
  parsing and removes the temporary data afterward. The check does not create
  reports, bytecode caches, or other files in the assignment folder.

### Diagnostics

- Each new check replaces all diagnostics from the previous check.
- Editing a file clears the syntax diagnostics attached to that file. Other
  checked files keep their diagnostics until they are edited or another check
  runs.

### Outcomes

When the check passes:

- The result reports the number of checked files.
- A manual check shows a success notification.
- During submission, the final confirmation states that syntax passed.
- Passing does not mark the assignment complete and does not change grader
  results or points.

When the check finds problems:

- Each problem includes a file, line, column, and message from the Python
  parser or the Dart analyzer.
- Python problems have error severity. Dart and Flutter problems keep the
  analyzer's error, warning, or info severity. However, the extension reads
  analyzer problems only when the analyzer exits with a non-zero code. When it
  exits with 0, the check passes and any remaining problems are not shown.
- The extension attributes problems to **Aalto OpenCS Syntax Check**.
- A manual check opens the first problem and reveals the Problems view
  immediately. The summary notification does not block that navigation.
- During submission, **Review Errors** opens the first problem and stops the
  submission attempt. **Submit Anyway** continues to the normal file
  confirmation. Closing the warning cancels the submission.

## Failures and Edge Cases

An unavailable check is different from a failed check: the extension could
not check the files, so it reports no result instead of reporting problems.

| Situation | Behavior |
| --- | --- |
| No current downloaded assignment can be resolved | Asks the student to select and download an assignment. |
| Dirty assignment documents cannot be saved | The manual check stops and asks the student to save them. |
| No files in the assignment's language are selected | The check is unavailable, not successful. |
| Python is not found | The check is unavailable, not failed. A manual check shows the not-found warning with **Install Python** and **Select Python Command**; the submission pre-check explains it in the **Submit Without Checking** warning. |
| `dart` or `flutter` is not found on `PATH` or through the student's shell | The check is unavailable and says which command was missing. |
| Python or the analyzer does not return a readable result | The check is unavailable, not failed. |
| Unavailable result in a manual check | Shows guidance and makes no submission. |
| Unavailable result during submission | Requires the explicit **Submit Without Checking** choice. Dismissing the warning cancels. |
| Unsupported assignment or web editor | Skips the submission pre-check and keeps the normal submission flow. |

## Not Covered

- Proving that the program produces correct output.
- For Python: checking style, types, dependencies, imports, or assignment
  requirements.
- Replacing local running or platform grading.
- Blocking every submission that contains a local syntax error.

## Related

- [Local Assignment Running](./local-assignment-running.md):
  **Run Assignment** runs the program in an interactive terminal and can
  reveal runtime or behavior problems. Syntax checking is separate and does
  not run the program.
- [Local Public-Test Execution](./local-public-test-execution.md):
  **Run Public Tests** runs a Cross-Platform Development assignment's tests.
- [Submission File Selection](./submission-file-selection.md) decides which
  source files the check covers.
- [Submission and Grading](./submission-and-grading.md): the platform grader
  stays authoritative even when the local syntax check passes or reports a
  problem.

## Open Questions

- The manual diagnostics and submission warning flows do not have direct
  Extension Host tests. Service tests cover file filtering, structured syntax
  errors, analyzer output parsing, and Python command parsing.

## Code

- `src/features/localExecution/pythonSyntaxCheckController.ts`: manual check,
  submission pre-check, and diagnostics.
- `src/features/localExecution/syntaxCheckService.ts`: chooses the Python or
  Dart and Flutter check.
- `src/features/localExecution/pythonSyntaxCheckService.ts`: Python parse
  check and command parsing.
- `src/features/localExecution/dartFlutterSyntaxCheckService.ts`: Dart and
  Flutter analyzer check.
- `src/features/localExecution/dartFlutterAnalyzerProcess.ts`: runs the
  analyzer process.
