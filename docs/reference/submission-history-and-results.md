# Submission History and Result Details

## Summary

Submission history keeps the platform results for the selected course in the
editor and lets the student inspect failures for the current assignment. The
history stays visible when a later refresh is temporarily offline. However,
the cached history is only an offline display aid, and the platform remains
authoritative.

## What the Student Sees

- The Submissions view shows the history of the current assignment only.
- The two newest submissions appear directly, while older submissions are
  grouped under **Past Submissions**. This keeps the two newest results easy
  to reach while older attempts stay available in a collapsed group.
- Result labels are **Pending**, **Passed**, **Failed**, and
  **Grading error**. A failed result with failed tests adds their count, for
  example **Failed (2 tests)**.
- Expanding a failed or genuine grader-error row shows detail entries. Each
  entry opens as selectable Markdown text in an editor.
- **Refresh Submissions** in the view title refreshes the history manually.

## Main Flow

1. The Submissions view immediately renders the validated local snapshot for
   the current student, course instance, and assignment.
2. At startup, after sign-in, after the student selects an assignment, and
   after an assignment link opens, the
   submission-history coordinator synchronizes only that assignment, and only
   when its snapshot is stale.
3. One history response updates every returned submission status, including
   pending statuses, and replaces the rendered snapshot. The extension does not
   send individual status requests for pending entries.
4. The view shows the updated rows.

## Rules

### Scope

- History is scoped by student, course slug, course instance, assignment, and
  submission identifier.
- Synchronization covers only the current assignment in the selected course
  instance. The visible view shows only the remembered current assignment.
- Refreshing history for one selected course does not replace cached history
  for other students or course instances. However, the shared 50-entry limit
  below can remove their oldest entries.

### Synchronization

| Rule | Value |
| --- | --- |
| Freshness of a successful history response | 30 seconds |
| Cached history entries kept | newest 50, shared across students and course scopes |

- The freshness timestamp is persisted with the scope, so a restart does not
  discard valid freshness.
- Equivalent concurrent synchronizations share one history request.
- A manual refresh bypasses freshness but still joins a matching request that
  is already in progress.
- Synchronization adds or updates entries with matching submission
  identifiers. It does not remove cached entries that are absent from a later
  response.
- The extension collapses duplicate submission identifiers and sorts entries
  by submission time, newest first.
- Pending entries returned by history are merged as returned. History
  synchronization does not follow them with individual status requests.
- Tree rendering, repeated child reads, and tree refresh events never start
  platform requests.
- The extension structurally validates persisted history before showing it.

The shared freshness and request-budget rules are described in
[Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md).

### Result details

- Only failed tests appear as child rows. Passing-test counts contribute to the
  summary.
- Failed-test details include the assignment, submission time, test name,
  passed/failed summary, and the returned error output when available.
- When structured test results are present, the extension hides aggregate
  runner fields such as `testErrors` and `testErrorsOutput`, so they do not
  duplicate the individual failed-test details.
- Grader errors stay visible for an error status or when no test list was
  returned. Grader-error details keep readable strings and format structured
  platform error data.
- The extension shows detailed grader output to the student but never logs it.
- Previously synchronized results survive ordinary extension restarts.

## Failures and Edge Cases

- If synchronization fails, valid cached rows stay visible and the view names
  the failure, for example **The Aalto OpenCS platform is not responding.
  Showing cached data.**
- An expired session instead starts the sign-in-again flow described in
  [Authentication](./authentication.md#expired-session).
- If no cached rows exist, the view shows a **No submissions for this exercise**
  row together with the failure message, until a later successful refresh.
- The extension rejects invalid platform history or status data instead of
  persisting it.
- A failed test with no returned details stays visible and explains that no
  error details were returned.
- Opening a detail document does not change the submission or grading state.
- Switching the current assignment changes the visible rows without deleting
  stored history for other assignments.
- Switching course instances separates histories, even when assignment
  identifiers are shared.
- An accepted submission can stay pending across restarts. A later normal or
  manual history synchronization then updates it.
- Signing out hides all history by removing the active student scope. However,
  it keeps the cached submission history for that student for reuse.

## Not Covered

- Synchronizing every enrolled course in the background.
- Showing submissions from other assignments while a current assignment is
  selected.
- Editing, deleting, or regrading platform submissions.
- Inferring points from test counts.

## Related

- [Submission and Grading](./submission-and-grading.md) adds new pending
  entries and updates them during immediate polling.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  supplies the selected course instance and current assignment.
- [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md)
  explains freshness, offline snapshots, and request coalescing.

## Open Questions

- Automated tests cover persistence, 30-second freshness, coalescing, forced
  refresh, scope isolation, offline recovery, zero-request tree rendering, and
  one history request for multiple pending entries. However, broad Extension
  Host coverage of view focus, editor navigation, and accessibility
  announcements is still limited.
- It is undecided whether a successful platform synchronization should remove
  cached entries that the platform no longer returns for that course scope.

## Code

- `src/features/submissions/submissionHistorySyncService.ts`: freshness,
  coalescing, and current-assignment synchronization.
- `src/features/submissions/submissionHistoryRepository.ts`: persisted,
  scoped history and the 50-entry limit.
- `src/features/submissions/submissionTreeProvider.ts`: the Submissions view
  rows, labels, and offline message.
- `src/features/submissions/submissionDetailsProvider.ts`: Markdown detail
  documents.
- `src/features/submissions/submissionResult.ts`: result summaries.
