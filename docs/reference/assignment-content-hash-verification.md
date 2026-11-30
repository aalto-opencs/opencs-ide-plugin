# Assignment Content-Hash Verification

## Summary

Content-hash verification detects when the platform's assignment definition
changes during a download or after the student downloaded the assignment. It
warns the student instead of silently replacing local work.

## What the Student Sees

- A download whose content hash changes midway stops with **The assignment
  changed while it was downloading. Try again.**
- Before submission, a changed content hash shows **{assignment} has changed
  since you downloaded it.**, and an unverified content hash shows **The
  version of {assignment} cannot be verified.** Both warnings recommend
  redownload and offer **Submit Anyway**.
- When the platform is unavailable, submission stops with **Aalto OpenCS
  platform is unavailable. Try again later.**

## Main Flow

### Download

1. The extension requests the assignment content hash before the starter
   metadata and starter files.
2. After both are downloaded, the extension requests the content hash again.
3. If the two content hashes match, the extension stores the content hash in
   the current assignment metadata and continues the installation.
4. If the two content hashes differ, the extension stops the installation,
   because the downloaded starter data may span two content hashes.

### Submission

1. Before preparing files, the extension compares the content hash in the
   current assignment metadata with the latest platform content hash.
2. A matching content hash continues without a prompt.
3. A changed or unverified content hash recommends redownload and requires an
   explicit **Submit Anyway** confirmation.
4. A confirmed submission continues with the student's current files.
   Cancelling changes nothing.

## Rules

- The authenticated assignment `HEAD` response must provide a strong, quoted,
  lowercase, 32-character hexadecimal ETag, for example
  `"0123456789abcdef0123456789abcdef"`. A weak ETag that starts with `W/`
  fails. The current assignment metadata
  stores the validated content hash.
- A changed content hash is only advisory before submission, because
  redownload would replace student work. Redownload therefore stays explicit.
- The content-hash check never changes the local assignment folder.
- The content hash represents the platform's assignment definition. The
  extension does not infer which part changed: starter files, handout, public
  tests, hidden tests, or grader.
- The platform still grades the submitted files normally. The submission
  request does not include the content hash, and the platform does not validate
  it.

The result of the pre-submission check depends on two requests: the content
hash request and the public platform-status request.

| Content hash request | Platform-status request | Result |
| --- | --- | --- |
| Succeeds and matches | Not sent | Submission continues without a prompt. |
| Succeeds and differs | Not sent | Changed: **Submit Anyway** is required. |
| Fails | Succeeds | Unverified: **Submit Anyway** is required. |
| Fails | Fails | The platform is unavailable, and submission is blocked. |

Course-structure refresh and content-hash checking are separate. An unchanged
assignment UUID does not prove that the starter files, handout, or tests are
unchanged.

## Failures and Edge Cases

- An invalid or missing ETag fails the download with the error "invalid
  assignment version".
- A download without a valid content hash in its assignment metadata, such as
  a download made by an older extension version, does not count as a
  download. Submitting it shows "Download this assignment with the extension
  before submitting it."
- A content-hash change during download stops before local installation and
  asks the student to retry.
- When the platform is unavailable before submission, the extension stops the
  submission and asks the student to try later.
- When the content-hash check fails while the platform stays healthy, the
  extension never proceeds silently. **Submit Anyway** is required.
- An expired session during the content-hash check does not count as
  unverified. The extension stops and shows the expired-session message with
a **Sign In** action instead; see
  [Expired session](./authentication.md#expired-session).

## Not Covered

- Merging changed starter content automatically.
- Blocking every submission because of an old or unavailable content hash.
- Detecting local student edits.
- Treating a course-structure refresh as content-hash verification.

## Related

- [Assignment Download and Redownload](./assignment-downloads.md) records the
  content hash and protects against downloads with mixed content hashes.
- [Submission and Grading](./submission-and-grading.md) owns the advisory
  warning and the final decision.
- [Platform Status Check](./platform-status.md) separates an unavailable
  platform from an unavailable content-hash response.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  refreshes course structure independently.
- [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md)
  explains why course-structure freshness does not verify assignment content.

## Open Questions

- Tests cover the matching, changed, legacy, healthy-but-unverified,
  unavailable, invalid-hash, and download-race states.
- The product meaning of a content-hash change when only hidden tests or the
  grader configuration change remains a platform policy decision.

## Code

- `src/features/assignments/assignmentVersionService.ts`: the pre-submission
  check and its four results
- `src/features/assignments/assignmentRepository.ts`: the `HEAD` request and
  ETag validation
- `src/features/assignments/assignmentDownloadService.ts`: the two content
  hash reads around the starter download
- `src/features/submissions/submissionController.ts`: the **Submit Anyway**
  warning
- `src/features/platformStatus/platformStatusService.ts`: the platform-status
  fallback
