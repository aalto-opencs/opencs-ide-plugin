# Data Storage

## Summary

The extension stores data in four places on the student's computer: the
editor's secret storage, the editor's global state, the extension's own
storage folder, and the assignment folder that the student chooses. All other
data comes from the platform API when the extension needs it. This page lists
what each place holds, who it belongs to, and what removes it.

```mermaid
flowchart LR
  platform[("OpenCS platform API")]
  subgraph editor["Editor storage"]
    secrets["Secret storage<br/>session"]
    state["Global state<br/>selections, caches,<br/>history, activity logs"]
    marker["Extension storage folder<br/>installation marker"]
  end
  subgraph disk["File system"]
    folder["Assignment folder<br/>starter files, handout,<br/>assignment metadata"]
    temp["Temporary folder<br/>Python syntax check copy"]
  end
  platform -- "session, courses,<br/>history, results" --> secrets
  platform --> state
  platform -- "starter archive" --> folder
  folder -- "submission files,<br/>activity logs" --> platform
  folder -. "copied, then deleted" .-> temp
```

## What the Student Sees

The student does not see storage directly. They see its effects:

- They stay signed in after the editor restarts.
- Course Parts and Submissions show cached data while the platform is
  unreachable.
- Downloaded assignments are ordinary folders under the assignment root.

## Rules

### Secret storage

Secret storage is the editor's encrypted store, which uses the operating
system's credential store where one is available.

| Key | Contents |
| --- | --- |
| `aaltoOpenCsIde.authSession.v2` | The session: token, numeric student identifier, and email address |
| `aaltoOpenCsIde.installationMarker.v1` | The installation marker; see [Reinstall](#reinstall) |

The session token is stored only here. It never goes into global state, the
assignment folder, settings, or logs.

### Global state

Global state is the editor's key-value store for the extension. It belongs to
the computer, not to the workspace, and the extension does not sync any key
between computers.

| Key | Contents | Scope |
| --- | --- | --- |
| `aaltoOpenCsIde.assignmentDownloadRoot.v2` | The assignment root path | Per student |
| `aaltoOpenCsIde.courseSelection.v1` | The selected course instance, its end time, and which end-date reminders were shown | Per student |
| `aaltoOpenCsIde.courseCache.v1.*` | Cached enrolments, course structure, points, and when each was last confirmed | Per student |
| `aaltoOpenCsIde.currentAssignment.v1` | The remembered current assignment | Per student |
| `aaltoOpenCsIde.submissionHistory.v1` | The newest 50 submissions with their grading results | One list; each entry names its student |
| `aaltoOpenCsIde.assignmentActivity.v2.*` | Active activity logs and completed batches waiting for delivery | Per student |
| `aaltoOpenCsIde.pythonCommand` | The saved Python command | Shared by every student on the computer |
| `aaltoOpenCsIde.assignmentHandoutViewEnabled.v1` | Whether the Assignment Handout view was enabled | Shared |
| `aaltoOpenCsIde.installationMarker.v1` | The installation marker | Shared |

Global state is not trusted. The extension validates every value when it
reads it, and it ignores or removes a value with the wrong structure.

### Extension storage folder

The extension storage folder (`globalStorageUri`) holds only the
`installation-v1` marker file. The editor deletes this folder when the
extension is uninstalled, which is how the extension detects a reinstall.

### Assignment folder

The assignment folder is outside editor storage and belongs to the student.
Beneath the assignment root, each assignment folder contains:

- the starter files and the student's own files;
- `assignment-handout.md`, generated from the starter handout;
- `.aalto-opencs-assignment.json`, the assignment metadata: the assignment and
  course identifiers, the content hash, and, when they apply, the submission
  file allowlist, the public-test runner, and the local runtime.

The folder path contains the student's email address; see
[Assignment Download and Redownload](./assignment-downloads.md#folder-layout).
During a download, the extension also creates hidden `.download-` and
`.replace-` folders next to the assignment folder and removes them when the
download finishes.

### Temporary folder

The Python syntax check copies the selected source files into a new folder
under the operating system's temporary directory, named `aalto-opencs-syntax-*`.
The extension deletes it when the check finishes.

### What the extension does not store

- No log file, output channel, or telemetry. The extension does not record
  tokens, student identifiers, or student source in any log.
- No workspace state, so nothing depends on which folder is open in the
  editor.
- No settings in release builds. Development builds add two URL settings; see
  [Development Tools](./development-tools.md).

### What removes data

| Event | Removes | Keeps |
| --- | --- | --- |
| Sign-out | The session, and the student's activity logs and pending batches | Every other global-state key, and all assignment folders |
| Expired session | The session | Everything else, including activity logs, so delivery resumes after the next sign-in |
| **Redownload Assignment** after confirmation | The old copy of that assignment folder | Everything else |
| **Reset All Extension Test Data** (development builds) | Sessions, assignment roots, course selections and caches, current assignments, submission history, and activity logs | Assignment folders, the Python command, and the handout view preference |
| Reinstall | Every secret-storage and global-state key | Assignment folders |

### Reinstall

The editor removes the extension storage folder on uninstall, but it can keep
secret storage and global state. Therefore, at every start the extension reads
the `installation-v1` marker file:

1. If the marker says `initialized`, this is an ordinary start or update, and
   nothing is removed.
2. If the marker file is missing, but the installation marker exists in secret
   storage or global state, an earlier installation existed. The extension
   writes `cleanup-pending`, removes every secret-storage and global-state key,
   and then writes `initialized`.
3. If no marker exists anywhere, this is the first installation.

The `cleanup-pending` value lets an interrupted cleanup finish at the next
start.

## Failures and Edge Cases

- A corrupt or structurally invalid session counts as signed out and is
  removed the next time the extension reads it.
- Submission history is one shared list, so the 50-entry limit can remove the
  oldest entries of another student on the same computer.
- If the editor stops during a download, a hidden `.download-` or `.replace-`
  folder can stay next to the assignment folder.
- A moved or deleted assignment root stays saved until the student chooses
  another one.

## Not Covered

- Deleting or moving assignment folders. Student files are never removed by
  cleanup.
- Encrypting global state. It holds course data and submission results, not
  credentials.
- Storing data on the platform. Grading, points, completion, and submissions
  live on the platform; see
  [Submission and Grading](./submission-and-grading.md).

## Related

- [Authentication and Account Management](./authentication.md) describes the
  session and sign-out.
- [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md)
  explains how cached snapshots are refreshed.
- [Assignment Activity History](./assignment-activity-history.md) describes
  the activity-log limits and delivery.

## Code

- `src/features/auth/sessionRepository.ts`: the session in secret storage.
- `src/lifecycle/extensionLifecycleService.ts`: the installation marker and
  reinstall cleanup.
- `src/features/assignments/assignmentFolderRepository.ts`,
  `src/features/courses/courseSelectionRepository.ts`,
  `src/features/courses/courseCacheRepository.ts`,
  `src/features/assignments/currentAssignmentRepository.ts`,
  `src/features/submissions/submissionHistoryRepository.ts`, and
  `src/features/assignmentActivity/assignmentActivityRepository.ts`: global
  state.
- `src/features/assignments/assignmentFileRepository.ts`: the assignment
  folder and assignment metadata.
- `src/features/localExecution/pythonSyntaxCheckService.ts`: the temporary
  folder.
