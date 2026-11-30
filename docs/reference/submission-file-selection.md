# Submission File Selection

## Summary

Submission file selection decides the exact local text files that the extension
uploads for a downloaded assignment. The extension shows that list to the
student and uploads nothing until the student confirms it. This is necessary
because the files can contain student source and other local text.

## What the Student Sees

Before upload, a modal dialog asks `Submit <assignment name>?`. The dialog
states the total file count and lists the first 20 relative paths, followed by
"...and N more." when there are more. The student must choose **Submit**
before the extension creates any request.

## Main Flow

1. The extension validates that the current assignment metadata matches the
   selected student, assignment, course, and course instance.
2. If the current assignment metadata declares submission files, those paths
   form an exact allowlist. Otherwise, the extension discovers eligible files
   recursively.
3. The extension reads every selected file, validates it as UTF-8 text, and
   enforces the total payload limits.
4. The extension sorts the relative paths and shows them in the confirmation
   dialog.
5. After the student chooses **Submit**, the extension uploads the files as a
   map from relative path to text.

## Rules

| Limit | Value |
| --- | --- |
| Files per submission | at most 500 |
| Total file content | at most 1 MiB (1,048,576 bytes) |
| Paths listed in the confirmation dialog | first 20 |

### Allowlist

- The platform provides the allowlist as `submission_files` with the starter
  archive, and the extension stores it in the assignment metadata. Therefore,
  the assignment metadata, not local discovery, decides the required paths.
- The allowlist must be non-empty and contain unique, safe, relative paths.
  Paths are compared case-insensitively.
- Every allowlisted path must resolve to an existing regular file beneath the
  assignment folder.
- A missing allowlisted file stops the submission. The extension does not
  silently omit it.
- The extension never infers or adds undeclared files when the current
  assignment metadata has an allowlist.

### Discovery without an allowlist

- The extension recursively collects every file in the assignment folder.
  Every collected file must be a safe UTF-8 text file. One binary file, one
  file with an unsafe name, or one symbolic link blocks the whole submission
  instead of being skipped.
- At the root of the assignment folder, it skips the assignment metadata, the
  generated handout, and `.DS_Store`.
- At any depth, it skips folders named `.git`, `.dart_tool`, `.vscode`,
  `node_modules`, `dist`, `build`, `coverage`, and `test`. Other hidden
  folders, such as `.idea`, are collected.

### All selections

- The extension does not follow or submit symbolic links. A symbolic link
  blocks the submission.
- The extension rejects absolute paths, traversal segments, empty segments,
  backslashes, unsupported characters, and extension-owned generated paths.
- The extension rejects binary data and invalid UTF-8 instead of transforming
  it.
- An empty selection cannot be submitted.
- The Python syntax check, the compact activity diff, the final confirmation,
  and the upload all reuse the same prepared contents. The Dart analyzer is
  the exception, since it reads the selected files from the assignment folder;
  see [Syntax Checking](./syntax-checking.md). The extension does not collect a
  different payload after confirmation.

## Failures and Edge Cases

- Invalid or mismatched assignment metadata blocks submission.
- An unsafe, missing, non-file, symbolic-link, binary, oversized, duplicate, or
  excessive selection shows an error and creates no submission.
- Cancelling the confirmation uploads nothing and does not record a `submit`
  activity entry.

## Not Covered

- Uploading binary assets.
- Following symbolic links outside or within the assignment folder.
- Automatically repairing missing required files.
- Selecting files based on the active editor.

## Related

- [Assignment Download and Redownload](./assignment-downloads.md) validates and
  stores the platform allowlist.
- [Syntax Checking](./syntax-checking.md) checks only the selected Python or
  Dart files from the prepared payload.
- [Assignment Activity History](./assignment-activity-history.md) records
  compact diffs from the same prepared files.
- [Submission and Grading](./submission-and-grading.md) uploads the confirmed
  map.

## Open Questions

- Repository tests cover discovery, exclusions, binary rejection, exact
  allowlists, missing paths, limits, and multipart transport. However, the
  complete confirmation-dialog presentation and cancellation flow do not have
  focused Extension Host coverage.
- The dialog lists at most 20 paths, while repository guidance asks for the
  exact file list to be shown. Therefore, either the dialog should list every
  path for large submissions, or the guidance should accept the 20-path
  preview.

## Code

- `src/features/submissions/submissionFileRepository.ts`: discovers, reads,
  and validates files and enforces the limits.
- `src/features/assignments/assignmentFileRepository.ts`: validates the
  platform allowlist and stores it in the assignment metadata.
- `src/features/submissions/submissionService.ts`: prepares the payload.
- `src/features/submissions/submissionController.ts`: shows the confirmation
  dialog and its 20-path preview.
