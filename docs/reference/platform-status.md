# Platform Status Check

## Summary

The platform status check gives the student a simple public check of whether
the platform is reachable. It also helps other features tell platform
unavailability apart from a failure in one specific API request.

## What the Student Sees

- **Aalto OpenCS IDE: Check Platform Status** in the Command Palette.
- An information message **Aalto OpenCS platform is available.** or a warning
  message **Aalto OpenCS platform is unavailable.**

## Main Flow

1. The student runs **Check Platform Status**, or another feature asks
   whether the platform is available.
2. The extension sends a public request to the `/status` endpoint of the
   configured API.
3. The extension treats any successful JSON response as available and any
   error as unavailable.

## Rules

- The status request uses a public API client and never includes the
  student's session token.
- The status request times out after 10 seconds. It shares the request
  scheduler with the other API requests, so busy foreground work can delay it.
- The availability check does not read particular response fields. However,
  the shared API client must still be able to read the successful response as
  JSON.
- The student-facing result hides repository and network error details. It
  also does not show private URLs.
- A successful status response proves only that the public platform endpoint
  is reachable. It does not prove that enrolments, assignment downloads,
  submission callbacks, or graders work end to end.

## Failures and Edge Cases

- Timeouts, network failures, HTTP errors, and unreadable JSON responses all
  become the same unavailable result.
- A status failure does not sign the student out, clear caches, or change
  setup.

## Not Covered

- Diagnosing individual platform services.
- Checking grader health or callback delivery.
- Monitoring availability periodically.
- Replacing workflow-specific errors and retries.

## Related

- [Assignment Content-Hash Verification](./assignment-content-hash-verification.md)
  uses the status check to decide whether a failed content hash request means
  an unverified assignment or an unavailable platform.
- The course and submission views have their own network-first cache
  fallback, described in
  [Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md).
  They do not treat a successful status check as proof that their requests
  will succeed.

## Open Questions

- Unit and opt-in integration tests cover the public endpoint and error
  hiding. The command's two notifications do not have focused Extension Host
  coverage.

## Code

- `src/features/platformStatus/platformStatusController.ts`: the command and
  its two notifications.
- `src/features/platformStatus/platformStatusService.ts`: maps any error to
  unavailable.
- `src/features/platformStatus/platformStatusRepository.ts`: the public
  `/status` request.
