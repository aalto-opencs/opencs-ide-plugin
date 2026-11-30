# Submission and Grading

## Purpose

Submission sends a confirmed downloaded-assignment payload to the platform,
follows its grading state, and presents the platform's authoritative outcome.

## Main Flow

1. The student chooses **Submit** for the current or selected downloaded
   assignment.
2. The extension verifies that the selected course instance remains active and
   that the assignment content hash can be checked.
3. It prepares the exact submission files and performs the applicable local
   syntax check (Python, or Dart and Flutter).
4. The student reviews the file list and explicitly confirms submission.
5. The extension records a compact submit diff and uploads only the payload,
   course-instance ID, and assignment ID.
6. After a valid submission UUID returns, the extension freezes activity,
   seeds next active log from submitted files, and queues completed activity
   separately as `ide-action-log`. Delivery starts immediately and retries
   transient failures silently. Delivery failure does not affect grading.
7. The returned submission is stored locally as pending. One status poller
   observes the accepted submission immediately, then waits 2, 3, 5, and 8
   seconds. It uses 10-second intervals during the first five minutes, waits
   20 seconds once, then uses 30-second intervals. It stops on a terminal
   result, cancellation, or repeated transient failure.
8. The final state refreshes Submissions and, after a pass, assignment points
   for the selected course instance.

## Rules & Conditions

- Submission requires a signed-in student, selected course instance, current
  assignment, assignment root, and matching assignment metadata.
- The selected course instance must still be active on the platform when its
  cached validation is stale or its known end time has passed.
- Assignment content-hash verification is advisory when a comparison cannot be
  made while the platform is otherwise available: the student may explicitly
  **Submit Anyway**. Platform unavailability blocks the flow. An expired
  session also stops the flow without offering **Submit Anyway**.
- A changed hash warns that the starter content changed and recommends
  redownload, but does not force replacement of student work.
- Python assignments and Cross-Platform Development assignments run the
  syntax-check decision flow before final confirmation. Other assignments
  retain the normal flow.
- Upload begins only after final confirmation.
- A valid platform submission identifier is required before activity freezes
  and separate activity-log delivery starts.
- The platform alone determines correctness, tests, points, and completion.

## Outcomes

- Pending, passed, failed, and grader-error results are retained in local
  submission history and displayed in the Submissions view.
- A passed result notifies the student and refreshes assignment points for the
  selected course instance. Course structure and enrolments are not refreshed.
- A failed result reports the test summary and makes detailed failures
  available from submission history.
- When a processed result includes structured test results, the view shows
  individual failed-test details without repeating aggregate runner output as
  a separate grader error.
- A grader error is distinct from an incorrect solution.
- Cancellation or repeated transient polling failures leave the accepted
  submission pending for later synchronization rather than declaring failure.
- Network failures and HTTP 5xx responses retry after 10, 20, and 30 seconds;
  a fourth consecutive failure stops polling.
- Authentication failures, other permanent HTTP failures, and malformed
  grading responses stop polling immediately.

## Failure Behavior

- Missing setup, mismatched assignment metadata, invalid files, failed course
  validation, or unavailable required content-hash checks stop before upload.
- Closing a warning or confirmation cancels without submitting.
- Upload errors display the platform or transport message and retain active
  activity for a later submission attempt.
- If the session expires at any point, the submit command shows no error of
  its own. The single sign-in-expired message described in
  [Authentication](./authentication.md#expired-session) replaces it.
- An invalid submission response is not acknowledged as success.
- Polling failures do not delete the accepted pending submission; later refresh
  can recover its platform state.
- Malformed grading responses are rejected instead of being displayed as a
  trustworthy result.

## Interactions With Other Features

- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  validates the active course instance and displays completion.
- [Submission File Selection](./submission-file-selection.md) prepares the
  payload.
- [Assignment Content-Hash Verification](./assignment-content-version.md)
  determines whether submission can continue directly, requires confirmation,
  or is blocked by platform unavailability.
- [Syntax Checking](./python-syntax-checking.md) can pass, warn, be
  bypassed explicitly, or cancel before final confirmation.
- [Assignment Activity History](./assignment-activity-history.md) sends a
  completed log separately after acceptance.
- [Local Public-Test Execution](./local-public-test-execution.md) may add
  advisory `public-test` diffs to active activity.
- [Submission History and Result Details](./submission-history-and-results.md)
  retains and displays the outcome.

## Important Constraints

- Tree refresh is not a synchronous platform safety check. Submission performs
  its own course, assignment metadata, content-hash, and file validation.
- Local execution and syntax checking never mark an assignment complete.
- Student source and grader details must not be logged.

## Non-Goals

- Running the grader locally or predicting hidden-test results.
- Calculating points or completion in the extension.
- Treating local syntax success as submission success.
- Automatically resubmitting after a failed upload.

## Open Questions

- Service and repository tests cover upload transport, polling, status parsing,
  and representative result formats, and an opt-in integration test covers a
  real failing submission. The complete controller prompt sequence and every
  notification branch do not have focused extension-host coverage.
