# Feature Documentation

## Authentication and Account Management

[Authentication and Account Management](./authentication.md)

Describes browser PKCE sign-in, secure session handling, account actions, and
sign-out behavior.

## Initial Setup and Assignment Root

[Initial Setup and Assignment Root](./initial-setup.md)

Describes setup-state transitions, per-student assignment-root selection, and
the preservation boundary for external student files.

## Platform Assignment Deep Links

[Platform Assignment Deep Links](./assignment-deep-links.md)

Describes identifier validation, resumable sign-in, enrolment confirmation,
course-instance resolution, and safe assignment selection.

## Course Selection and Assignment Navigation

[Course Selection and Assignment Navigation](./course-selection-and-navigation.md)

Describes active course-instance selection, assignment navigation,
completion state, end warnings, and offline course data.

## Snapshot Synchronization and Request Budget

[Snapshot Synchronization and Request Budget](./synchronization-and-request-budget.md)

Describes local snapshot rendering, freshness windows, targeted synchronization,
progressive polling, transient failures, Pending recovery, and request budgets.

## Assignment Download and Redownload

[Assignment Download and Redownload](./assignment-downloads.md)

Describes assignment-folder layout, safe starter archive extraction, download
identity, workspace opening, and explicit replacement of student work.

## Assignment Handout View

[Assignment Handout View](./assignment-handout.md)

Describes first-use placement, local Markdown rendering, live refresh, state
messages, and Webview content safety.

## Assignment Content-Hash Verification

[Assignment Content-Hash Verification](./assignment-content-version.md)

Describes download-time content hash stability and advisory pre-submission
checks.

## Submission File Selection

[Submission File Selection](./submission-file-selection.md)

Describes manifest-based and fallback file collection, validation, payload
limits, and exact-file confirmation.

## Submission and Grading

[Submission and Grading](./submission-and-grading.md)

Describes submission validation, confirmation, upload, grading polling, and
authoritative outcomes.

## Submission History and Result Details

[Submission History and Result Details](./submission-history-and-results.md)

Describes platform history synchronization, offline caching,
current-assignment filtering, and failed-test or grader-error inspection.

## Platform Status Check

[Platform Status Check](./platform-status.md)

Describes the public unauthenticated availability check and its intentionally
limited meaning.

## Assignment Activity History

[Assignment Activity History](./assignment-activity-history.md)

Describes how local run and confirmed-submit snapshots are retained and sent
with an assignment submission.

## Syntax Checking

[Syntax Checking](./python-syntax-checking.md)

Describes the local, non-executing syntax check available for Python and
Cross-Platform Development assignments and its role in the submission flow.

## Local Python Assignment Running

[Local Python Assignment Running](./local-python-assignment-running.md)

Describes when the current assignment can be run locally, where the action is
available, and how execution and run activity behave.

## Local Public-Test Execution

[Local Public-Test Execution](./local-public-test-execution.md)

Describes Dart and Flutter public-test runners derived from starter archives,
local-only execution, workspace trust, debounce behavior, and advisory activity.

## Development Tools

[Development Tools](./development-tools.md)

Describes launch profiles, completion simulation, state reset, and
production-bundle exclusion.
