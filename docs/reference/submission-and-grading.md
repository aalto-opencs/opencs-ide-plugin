# Submission and Grading

## Summary

Submission sends the confirmed files of a downloaded assignment to the
platform, follows the grading state, and shows the result. The platform alone
decides correctness, tests, points, and completion, so the extension only
presents the platform's result.

## What the Student Sees

- **Submit Current Exercise** in the editor title submits the current
  downloaded assignment.
- **Submit Assignment** on a downloaded assignment in the Course Parts view
  submits that assignment.
- A content-hash warning can offer **Submit Anyway**.
- The final confirmation dialog lists the files and offers **Submit**.
- The Submissions view shows the pending submission and, later, its result.

## Main Flow

1. The student chooses to submit the current or selected downloaded
   assignment.
2. The extension verifies that the selected course instance is still active
   and that the assignment content hash can be checked.
3. The extension prepares the exact submission files and runs the applicable
   local syntax check (Python, or Dart and Flutter).
4. The student reviews the file list and explicitly confirms the submission.
5. The extension records a compact `submit` diff in the activity log. It then
   sends a multipart `POST /submissions` request with only three fields:
   `exerciseUuid` (the assignment ID), `courseSlug`, and `data` (the files as
   JSON).
6. After the platform returns a valid submission UUID, the extension freezes
   the activity log and sends it separately as `ide-action-log`. Activity-log
   delivery never affects grading; see
   [Assignment Activity History](./assignment-activity-history.md) for
   delivery and retry.
7. The extension stores the returned submission locally as pending. One status
   poller then follows it on an adaptive schedule until a terminal result,
   cancellation, or repeated transient failure. The schedule and its retries
   are described in
   [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md).
8. The final state refreshes the Submissions view and focuses it. After a
   pass, it also refreshes the assignment points for the selected course
   instance.

```mermaid
sequenceDiagram
  actor Student
  participant Ext as Extension
  participant Platform as OpenCS platform
  Student->>Ext: Submit Current Exercise
  Ext->>Platform: Check course instance and content hash
  Ext->>Ext: Prepare files and run syntax check
  Ext-->>Student: Confirmation dialog with the file list
  Student->>Ext: Submit
  Ext->>Ext: Record submit entry in the activity log
  Ext->>Platform: POST /submissions
  Platform-->>Ext: Submission UUID
  Ext->>Platform: Send activity log (separately, background)
  loop Until a terminal result
    Ext->>Platform: Read grading status
    Platform-->>Ext: Pending, passed, failed, or grader error
  end
  Ext-->>Student: Result in the Submissions view
```

## Rules

### Before upload

- Submission requires a signed-in student, a current assignment, an
  assignment root, and matching assignment metadata.
- When a course instance is selected, the extension shows the course-instance
  end warning before it starts the submission.
- The extension checks that the selected course instance is still active on
  the platform when its cached validation is stale or its known end time has
  passed.
- Content-hash verification is advisory when the extension cannot make a
  comparison while the platform is otherwise available. In that case, the
  student may explicitly choose **Submit Anyway**. However, platform
  unavailability blocks the flow, and an expired session also stops the flow
  without offering **Submit Anyway**.
- A changed content hash warns that the starter files changed and recommends
  redownload. It does not force replacement of student work.
- Python assignments and Cross-Platform Development assignments run the
  syntax-check decision flow before the final confirmation. Other assignments
  keep the normal flow.
- Upload begins only after the final confirmation.
- Tree refresh is not a synchronous platform safety check. Therefore,
  submission performs its own course, assignment metadata, content-hash, and
  file validation.

### After upload

- The activity log freezes, and its separate delivery starts, only after the
  platform returns a valid submission identifier.
- The extension keeps pending, passed, failed, and grader-error results in the
  local submission history and shows them in the Submissions view.
- A passed result refreshes the assignment points for the selected course
  instance. It does not show a notification, and it does not refresh course
  structure or enrolments.
- A failed result shows its test summary and detailed failures in the
  Submissions view. It does not show a notification.
- When a processed result includes structured test results, the view shows
  individual failed-test details. It does not repeat the aggregate runner
  output as a separate grader error.
- A grader error is distinct from an incorrect solution.
- Cancellation or repeated transient polling failures leave the accepted
  submission pending for later synchronization instead of declaring failure.
- Local execution and syntax checking never mark an assignment complete.
- The extension never logs student source or grader details.

## Failures and Edge Cases

- Missing setup, mismatched assignment metadata, invalid files, failed course
  validation, or an unavailable required content-hash check stops the flow
  before upload.
- A signed-out student who chooses a submit action sees no message, because
  the course validation stops the flow silently before the sign-in check.
- Closing a warning or the confirmation cancels without submitting.
- Upload errors show the platform or transport message. The extension keeps
  the active activity log for a later submission attempt. Since the `submit`
  entry is recorded before the upload, that log also keeps the entry of the
  failed attempt.
- If the session expires at any point, the submit command shows no error of
  its own. The single sign-in-expired message described in
  [Authentication](./authentication.md#expired-session) replaces it.
- The extension does not treat an invalid submission response as success.
- Polling failures do not delete the accepted pending submission, since a
  later refresh can recover its platform state.
- The extension rejects malformed grading responses instead of showing them as
  a trustworthy result.

## Not Covered

- Running the grader locally or predicting hidden-test results.
- Calculating points or completion in the extension.
- Treating local syntax success as submission success.
- Automatically resubmitting after a failed upload.

## Related

- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  validates the active course instance and shows completion.
- [Submission File Selection](./submission-file-selection.md) prepares the
  files.
- [Assignment Content-Hash Verification](./assignment-content-hash-verification.md)
  decides whether submission continues directly, requires confirmation, or is
  blocked by platform unavailability.
- [Syntax Checking](./syntax-checking.md) can pass, warn, be bypassed
  explicitly, or cancel before the final confirmation.
- [Assignment Activity History](./assignment-activity-history.md) sends the
  completed activity log separately after the platform accepts the submission.
- [Local Public-Test Execution](./local-public-test-execution.md) may add
  advisory `public-test` diffs to the active activity log.
- [Submission History and Result Details](./submission-history-and-results.md)
  keeps and shows the result.
- [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md)
  describes the polling schedule, retries, and request budget.

## Open Questions

- Service and repository tests cover upload transport, polling, status
  parsing, and representative result formats, and an opt-in integration test
  covers a real failing submission. However, the complete controller prompt
  sequence and every notification branch do not have focused Extension Host
  coverage.

## Code

- `src/features/submissions/submissionController.ts`: submit commands,
  warnings, and the final confirmation.
- `src/features/submissions/submissionService.ts`: prepares and uploads the
  submission and runs the status poller.
- `src/features/submissions/submissionRepository.ts`: platform requests for
  submissions, status, and activity logs.
- `src/features/submissions/submissionResult.ts`: summarizes and formats
  grading results.
- `src/features/assignments/assignmentVersionService.ts`: content-hash
  verification before submission.
