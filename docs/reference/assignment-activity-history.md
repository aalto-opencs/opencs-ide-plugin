# Assignment Activity History

## Summary

The extension records a compact activity log for each signed-in student and
assignment, and it sends a completed log separately after the platform accepts
a normal submission. The log gives the platform a bounded reconstruction of
the recent source changes that led to the submission. The extension records
local runs, public-test attempts, and confirmed submissions, while the
platform stores accepted activity logs as event metadata. Activity recording
supports the submission workflow, but it never decides grading, completion, or
points.

## What the Student Sees

Nothing. There is no activity-history viewer and no delivery-failure warning.

## Main Flow

1. Downloading an assignment starts its active log with a `load` entry. An
   existing download without an active log starts one lazily, immediately
   before its first tracked action, unless recording is disabled for the
   current attempt.
2. Before a supported local run or public-test action, the extension saves
   dirty documents, collects the submission files, and records their diffs
   from the preceding entry. The action stays recorded even when no file
   changed. Normal terminal execution then continues independently of
   activity-log delivery.
3. After the student confirms a submission, the extension records a `submit`
   entry whose reconstructed state exactly matches the prepared submission
   files. It then sends the normal submission request without activity data.
4. Once the platform returns a valid submission UUID, the extension freezes the
   active log as an immutable completed batch associated with that UUID. It
   starts a delivery of the student's pending batches to `/api/event-logs`,
   oldest first and at background priority, so the new batch waits behind any
   older pending batches. It also starts the next active log with the
   submitted files as its `load` entry. Submission and grading
   stay successful even if the activity-log request fails.

## Rules

### Log format

An activity log is an ordered JSON array. Its first entry is always a `load`
entry that contains the complete UTF-8 contents of every selected file:

```json
[
  {
    "action": "load",
    "files": { "lib/file.dart": "complete contents" },
    "timestamp": "2026-09-14T12:00:00.000Z"
  },
  {
    "action": "run",
    "diffs": { "lib/file.dart": [[0, "unchanged"], [-1, "old"], [1, "new"]] },
    "timestamp": "2026-09-14T12:01:00.000Z"
  }
]
```

Every later entry has an action of `run`, `public-test`, or `submit`, a
canonical ISO-8601 UTC timestamp, and a `diffs` map. Each path in `diffs` maps
to the raw `fast-diff` tuples that transform the file's contents at the
preceding entry into its contents at the current entry. Tuple operations are
delete (`-1`), equal (`0`), and insert (`1`). Unchanged files are omitted, and
an action with no source changes stays in the log with an empty `diffs` map. A
new file is diffed from an empty string, and a deleted file is diffed to an
empty string. Paths are relative to the assignment folder.

The log contains no terminal output, test output, grading data, or arbitrary
edit events, and the extension never sends it to the grader.

### File selection

The activity log captures exactly the same files as the submission, as
described in [Submission File Selection](./submission-file-selection.md). An
explicit `submission_files` allowlist decides the files. A legacy download
without that allowlist uses the submission fallback that discovers text files.
The log never captures files outside that set.

### Limits

| Limit | Value |
| --- | --- |
| Serialized activity-log request | at most 256 KiB (262,144 bytes) |
| Entries per log | no separate limit |
| Completed batches per student, across assignments | at most 10; the oldest is evicted first |
| Retry delays | about 5 seconds, 30 seconds, 2 minutes, and 10 minutes, then every 15 minutes |
| Retry jitter | ±10% of each delay |

The request size includes `eventType`, the submission UUID, the metadata field
names, and the activity log. Before the platform assigns the real submission
UUID, the extension accounts for a UUID of the same fixed length.

The extension does not compact an oversized log. Instead, if adding an action
would make the eventual request exceed the limit, it discards the active log
and disables recording for the rest of that assignment attempt. Later runs,
public tests, and the submission then continue normally without activity. A
successful submission or a fresh download starts a new attempt and enables
recording again. Therefore, activity loss never blocks submission or grading.

### Delivery and retry

Besides the immediate send after submission, the extension flushes pending
batches, oldest first, at startup with a valid session, after sign-in, and
after every successful submission. Retries continue only while the extension
is open and the student is signed in. Delivery failures are handled like
this:

| Failure | Behavior |
| --- | --- |
| Network failure, timeout, any other error that is not an HTTP response, HTTP 408, HTTP 429, HTTP 5xx | Retryable. The current flush stops, so later batches keep their order, and the extension retries silently with the delays above. |
| HTTP 401 | Delivery pauses. It resumes at the next delivery, which starts at startup, after sign-in, or after a submission. |
| Other HTTP errors, for example 400, 403, 404, 409, or 413 for malformed, forbidden, missing, conflicting, or oversized batches | Permanent. The extension discards the batch. |

Completed batches are immutable. A stored batch with an invalid structure is
ignored when the extension reads it, whatever its size. A valid batch whose
serialized request exceeds 256 KiB is discarded instead of rewritten or sent.

### Storage

Active and completed logs live in the extension global state, scoped per
student, and a completed batch stays there when delivery fails. The logs never
live in the assignment folder or in secret storage, and the extension never
writes captured source contents or diffs to diagnostic logs. There is no
compatibility migration for the earlier development-only local snapshot
format, because it was never deployed to production.

### Platform storage and validation

The extension sends:

```json
{
  "eventType": "ide-action-log",
  "data": {
    "submissionUuid": "platform submission UUID",
    "log": [
      { "action": "load", "files": {}, "timestamp": "2026-09-14T12:00:00.000Z" },
      { "action": "submit", "diffs": {}, "timestamp": "2026-09-14T12:01:00.000Z" }
    ]
  }
}
```

The `/api/event-logs` endpoint applies a dedicated schema. It verifies that
the submission exists and belongs to the signed-in student, that it is not an
exam submission, that the log begins with exactly one `load` entry, that later
entries contain supported actions and valid diffs, that paths are safe, that
the final entry is `submit`, and that the complete HTTP request does not
exceed 256 KiB.

The platform stores each accepted request in the existing `event_log` table,
with the signed-in student's `user_id`, the `ide-action-log` event type,
metadata that contains the submission UUID and the raw activity array, and the
platform receipt time in `created_at`.

## Failures and Edge Cases

- When the session expires, the extension cancels in-flight delivery for that
  student but keeps the active log and the undelivered batches. Delivery
  resumes after the same student signs in again.
- If recording was disabled because the previous attempt exceeded the request
  limit, a successful submission clears that state and starts the next attempt
  from the submitted files.
- Invalid activity cannot roll back or invalidate the already accepted
  submission.
- The generic `event_log` storage does not enforce idempotency or one row per
  submission.
- Signing out deletes that student's active and completed local logs,
  including undelivered batches. Resetting all extension state in development
  deletes the local activity of all students.

## Not Covered

- Recording every edit, syntax check, terminal output, grader output, or
  arbitrary editor interaction.
- Synchronizing an active log before a submission exists.
- Reconstructing a complete or permanent edit history.
- Using activity to infer correctness, completion, or scores.
- A student-facing activity-history viewer or API.

## Related

- [Submission File Selection](./submission-file-selection.md) decides the
  captured files.
- [Submission and Grading](./submission-and-grading.md) records the `submit`
  entry and starts delivery after the platform accepts the submission.
- [Local Assignment Running](./local-assignment-running.md) and
  [Local Public-Test Execution](./local-public-test-execution.md) add `run`
  and `public-test` entries.

## Code

- `src/features/assignmentActivity/assignmentActivityRepository.ts`: active
  logs, completed batches, and the 10-batch limit in global state.
- `src/features/assignmentActivity/assignmentActivityDeliveryService.ts`:
  delivery, retry delays, and failure classification.
- `src/features/assignmentActivity/assignmentActivityRequest.ts`: size check.
- `src/features/submissions/submissionRepository.ts`: sends the request.
