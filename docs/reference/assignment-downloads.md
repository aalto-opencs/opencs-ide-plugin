# Assignment Download and Redownload

## Summary

Download creates a validated local assignment folder for an assignment.
Redownload deliberately replaces that folder with a fresh copy of the starter
files. It also protects the old copy when preparing or installing the new copy
fails.

## What the Student Sees

- **Download Assignment** on an assignment in Course Parts, and **Download
  Exercise** in the empty Exercise view, start a first download.
- **Redownload Assignment** on a recognized downloaded assignment starts a
  redownload.
- After a download, the preferred file opens in the editor and is selected in
  the Exercise tree. The Exercise view shows the local file tree and hides
  internal metadata.
- The Aalto OpenCS IDE activity-bar container stays visible instead of
  switching to the editor's native Explorer.

## Main Flow

### First download

1. The student selects an assignment and chooses **Download Assignment**.
   The extension makes it the current assignment and shows the course-instance
   end warning when it applies; see
   [Course Selection and Assignment Navigation](./course-selection-and-navigation.md#course-instance-end-dates).
2. The extension checks whether the student has already passed the
   assignment. If so, the student must choose **Download Anyway** to continue.
   If this check fails, the extension continues as if the assignment had not
   been passed.
3. The extension resolves the student's assignment root. If none is set yet,
   it opens the folder picker and continues once the student chooses a folder.
4. The extension reads the assignment content hash, the starter metadata, and
   the starter archive, then reads the content hash again.
5. The extension validates and extracts the archive into a temporary folder,
   generates the local handout and the assignment metadata, and installs the
   completed folder atomically.
6. The extension saves the current assignment again, starts the activity log
   for the new download, and refreshes the local UI state.
   Downloading does not synchronize course or submission snapshots.
7. The extension keeps the Aalto OpenCS IDE sidebar visible, opens the
   preferred starter file in the editor, and selects that file in the Exercise
   tree.

### Redownload

1. Redownload is available only for a recognized downloaded assignment.
2. A modal warning explains that all changes and additional files inside the
   assignment folder will be permanently deleted.
3. After the student chooses **Overwrite and Redownload**, the extension
   prepares a complete fresh copy before it moves the existing folder aside.
4. The platform checks access during the same starter-metadata and
   starter-file requests that a first download uses. A structured lock shows
   **Assignment is locked** with the platform message and stops before folder
   replacement.
5. The extension installs the new copy, and it deletes the replaced folder only
   after the new installation succeeds.
6. The refreshed preferred file opens in the editor and is selected in the
   Exercise tree.

## Rules

### Folder layout

- Only `programming-exercise` assignments can be downloaded.
- The assignment root belongs to one student; see
  [Initial Setup and Assignment Root](./initial-setup.md).
- Beneath the assignment root, the hierarchy is student email, course name,
  course-instance label, and assignment name. The extension normalizes each
  folder name to NFKC, lowercases it, replaces unsafe characters with `-`, and
  shortens it to 80 characters. A Windows reserved name such as `con` gets an
  `assignment-` prefix.
- A recognized download contains the starter files, `assignment-handout.md`,
  and `.aalto-opencs-assignment.json`.
- A first download never overwrites an existing assignment folder.

### Starter archive limits

| Limit | Value |
| --- | --- |
| Files in the archive | At most 500 |
| Compressed archive size | At most 20 MB |
| Extracted file content | At most 50 MB |

- Archive paths must be safe relative paths. The extension rejects absolute
  paths, traversal, unsupported path segments, case-insensitive duplicates,
  symbolic links, and conflicts with generated files.
- The archive cannot provide `.aalto-opencs-assignment.json` or
  `assignment-handout.md`, because the extension owns both files.

### Assignment metadata

The generated assignment metadata records:

- the assignment, course, course instance, content hash, and schema version;
- any validated submission-file allowlist;
- one closed public-test runner value, when the extension detects a supported
  Cross-Platform Development starter archive;
- otherwise, the closed local runtime value `python`, when the starter archive
  qualifies as a Python assignment; see
  [Local Assignment Running](./local-assignment-running.md).

Public-test runner detection uses the original starter archive. The supported
shapes are a root-level `main_test.dart`, Dart package tests under `test/`, and
Flutter tests under `test/`. Ambiguous or unsupported layouts receive no
runner. See [Local Public-Test Execution](./local-public-test-execution.md).

### Content hash

The content hash must stay the same across the starter download. If it changes
during the download, the extension does not install the assignment; see
[Assignment Content-Hash Verification](./assignment-content-hash-verification.md).

### Completed and locked assignments

- A completed assignment requires **Download Anyway** confirmation before the
  extension creates a new local copy.
- A platform lock returned as a structured HTTP 403 from the starter metadata
  or starter files stops the download before local installation or redownload
  folder replacement. **Assignment is locked** shows the platform message.
- The lock warning offers **Go to prerequisite** when incomplete prerequisite
  assignments are available. With several prerequisites, a chooser shows their
  names, UUID fallbacks, and available current and maximum points. Choosing
  one selects and reveals it in Course Parts; it never downloads the
  prerequisite.
- If the prerequisite is absent from the selected course instance, the
  extension asks the student to verify that course and course instance without
  changing the selection.
- Lock state is authoritative platform state. The extension does not persist
  or cache it, and the lock warning does not offer **Download Anyway** or
  **Open Current Exercise**.

### Opening the preferred file

- The extension chooses the preferred file by name, in this order:
  `index.html`, then `main.*`, `index.*`, and `app.*`. Among files of the same
  rank, the file with the shallowest path wins. The handout is the fallback
  when no supported source file exists.
- When the starter has no handout, the generated handout contains only the
  assignment name and "No assignment handout was provided."
- Opening a downloaded assignment never closes editor tabs or discards unsaved
  work from another assignment.

### Protecting student files

- Normal cleanup, sign-out, and state reset must preserve student assignment
  files. Only an explicit redownload confirmation authorizes replacement.
- Redownload replaces the complete assignment folder, including files the
  student created, after confirmation.
- A course-structure refresh alone does not update a downloaded assignment.

## Failures and Edge Cases

- Missing sign-in or a missing assignment stops the flow with guidance. During
  a first download, a missing assignment root opens the folder picker, and
  cancelling the picker stops the flow. During a redownload, a missing
  assignment root shows "This assignment has not been downloaded with the
  extension."
- The extension prepares a download in a hidden sibling folder named
  `.<name>.download-<uuid>`, and a redownload keeps the old copy in
  `.<name>.replace-<uuid>` until the new copy is installed. If the editor stops
  during this step, such a folder can stay behind.
- If an assignment folder already exists during a first download, the extension
  leaves it unchanged and the student can open it with **Open Current
  Exercise**.
- Invalid starter metadata, submission paths, archive contents, or content
  hashes stop installation and show the error.
- Cancelling the assignment-lock warning leaves the selected assignment and the
  local files unchanged.
- The extension removes temporary download folders after a failure when
  possible.
- If a redownload cannot be prepared, the existing assignment folder stays
  untouched.
- If replacing the old folder fails after it was moved aside, the extension
  restores the old folder before it reports the failure.
- If opening or revealing the preferred file fails after a successful download,
  the downloaded files stay in place.
- Only schema version 3 assignment metadata is recognized. It carries the
  content hash and the optional submission allowlist and public-test runner.
- Existing schema version 3 downloads without a public-test runner stay valid
  for editing and submission. However, public tests appear only after an
  explicit redownload derives the runner from the original archive.
- Folder-name sanitization can make display names differ from local folder
  names. Identity therefore comes from assignment metadata, not from the path
  alone.
- Redownload does not create a persistent backup or use the operating-system
  trash for the replaced assignment folder.
- If the active editor later shows a file under the assignment root but outside
  the current assignment, the Exercise tree shows a warning action that reopens
  the current assignment's preferred file.

## Not Covered

- Merging new starter files with student changes.
- Backing up overwritten work during redownload.
- Downloading non-programming assignments.
- Treating a matching folder name as proof of assignment identity.

## Related

- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  provides the course instance and the current assignment.
- [Submission File Selection](./submission-file-selection.md) uses the
  assignment metadata's allowlist when present.
- [Assignment Content-Hash Verification](./assignment-content-hash-verification.md)
  records a stable download content hash and detects downloads with mixed
  content hashes.
- [Assignment Handout View](./assignment-handout.md) renders the generated
  `assignment-handout.md`.
- [Local Assignment Running](./local-assignment-running.md) and
  [Syntax Checking](./syntax-checking.md) require a recognized current
  download.

## Open Questions

- Automated tests cover filesystem layout, metadata, archive safety, content
  hash races, non-overwrite, transactional replacement, real-platform download,
  Exercise-tree reveal, and mismatched-editor warnings. Not all
  student-visible recovery messages have focused Extension Host coverage.

## Code

- `src/features/assignments/assignmentController.ts`: download and redownload
  commands, confirmations, and the lock warning
- `src/features/assignments/assignmentDownloadService.ts`: the download flow
- `src/features/assignments/assignmentFileRepository.ts`: archive validation,
  extraction, metadata, and atomic installation
- `src/features/assignments/assignmentRepository.ts`: content hash, starter
  metadata, and starter archive requests
- `src/features/assignments/publicTestRunnerDetector.ts` and
  `src/features/assignments/localRuntimeDetector.ts`: runner and runtime
  detection
- `src/features/assignments/exerciseTreeProvider.ts`: the Exercise view
