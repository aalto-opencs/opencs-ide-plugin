# Snapshot Synchronization and Request Budget

## In Short

The extension reads platform data through feature synchronizers, not through
the views. Each synchronizer keeps a validated snapshot, decides when the
snapshot is stale, and refreshes it in the background. The views only render
the latest snapshot. Therefore, opening, expanding, or refreshing a tree never
sends a platform request, and it never acts as a synchronous safety check.

This design also gives the extension a fixed request budget: one status poller
per submission, at most three concurrent API requests, and freshness windows
that stop repeated refreshes from repeating the same reads.

## How It Works

### Snapshots and freshness windows

Each snapshot records when the platform last confirmed it. While a snapshot is
fresh, the extension uses it without a request. Once the freshness window
passes, the next read revalidates it.

| Data | Freshness window |
| --- | --- |
| Course enrolments | 5 minutes |
| Course structure | 5 minutes |
| Assignment points | 30 seconds |
| Account course progress | 30 seconds |
| Submission history | 30 seconds |

Cached state without a freshness timestamp still renders, but the extension
treats it as stale. Invalid cache data is ignored.

### Startup and revalidation

Startup and sign-in first restore valid cached state, then revalidate stale
data in the background. Synchronization does not wait for a view to become
visible, and it does not add a randomized delay.

Stale cached state stays visible while it revalidates. During revalidation, the
view shows a refreshing message, for example **Refreshing course data...** or
**Refreshing submissions...**.

### Offline and cached state

When revalidation fails with cached data available, the view keeps the cached
data and names the reason in its message. The message ends with **Showing
cached data.** Course Parts also labels itself **Cached**, while the
Submissions view does not.

| Failure | Message |
| --- | --- |
| The platform cannot be reached | **Cannot reach the Aalto OpenCS platform. Check your connection.** |
| The platform did not respond in time | **The Aalto OpenCS platform is not responding.** |
| The platform returned an HTTP 5xx error | **The Aalto OpenCS platform has a server problem.** |
| Any other failure | **Could not refresh data from the Aalto OpenCS platform.** |

When neither live data nor valid cached data is available, Course Parts shows
"Course data is unavailable. Refresh to retry." with a **Retry** row. The
Submissions view instead shows a **No submissions for this exercise** row
together with the failure message.

An expired session is not an offline state. It stops synchronization and shows the
expired-session message with a **Sign In** action, as described in
[Expired session](../reference/authentication.md#expired-session).

### Targeted synchronization

Each command synchronizes only the data it affects. This keeps one student
action from triggering broad course or history refreshes.

| Event | What the extension synchronizes |
| --- | --- |
| Selecting an assignment | Local state, and that assignment's submission history only |
| Downloading or redownloading an assignment | Local downloaded state only. The content-hash, starter-archive, and platform-status requests belong to the download flow and do not trigger course or history refreshes. |
| A verified course change | The new enrolment, structure, assignment points, and the applicable current-assignment history. Old selection snapshots are invalidated only for their previous scopes. |
| A passed submission | One forced refresh of the selected course instance's assignment points. It does not refresh enrolments, structure, or other course instances. |
| Manual Course Parts refresh | Forced refresh of enrolments, the selected structure, and the selected course instance's points |
| Manual Submissions refresh | Forced refresh of the current assignment's history |

A manual refresh bypasses the freshness window. However, equivalent requests
already in flight are coalesced, so repeated refreshes join one request.

### Submission status polling

One accepted submission has one adaptive status poller. The poller requests the
status immediately, then waits between requests as follows.

| Phase | Wait before the next request |
| --- | --- |
| First four waits | 2, 3, 5, and 8 seconds |
| Until five minutes have passed | 10 seconds |
| Once, after five minutes | 20 seconds |
| After that | 30 seconds |

Polling stops at a terminal result or when the student cancels.

Transient failures, meaning HTTP 5xx responses and every error that is not an
HTTP response except an invalid status response, retry
after 10, 20, and 30 seconds. A fourth consecutive transient failure stops
polling and keeps the submission Pending, so a later history synchronization
can recover its result. Authentication failures, permanent failures, and
malformed status responses stop polling immediately.

History synchronization requests one current-assignment history response. It
merges all returned statuses, including Pending, and does not request each
Pending submission separately.

### Request scheduler and budget

A shared request scheduler limits concurrent API requests for each extension
instance. Foreground workflow requests have priority over background
synchronization.

| Limit or cost | Value |
| --- | --- |
| Concurrent API requests | At most 3 |
| Concurrent background synchronization requests | At most 2 of those 3 |
| Status requests for a representative five-minute submission, before the long-delay phase | About 33 |
| Requests added by a tree rebuild | 0 |
| Requests for one history synchronization | 1, regardless of the number of Pending submissions |

Focused course, submission-history, polling, and API-client tests cover these
budgets.

## Why

[ADR 0002](../adr/0002-coordinate-plugin-api-synchronization.md) records this
decision. The main problem was that tree providers made their own platform
reads. Since views refresh often and overlap, the same enrolment, structure,
points, history, and pending-status requests repeated. Moving reads into
synchronizers removes that duplicate work. A generic HTTP rate limit alone was
rejected because it only queues duplicate requests instead of removing them.

The synchronizers also own freshness, request priority, and the polling
lifecycle, so these become explicit application behavior instead of side
effects of rendering. This preserves the offline cache and the repository
boundaries. It also allows a future extension-specific aggregate endpoint to
replace several repository reads without changing the code that consumes the
snapshots.

Among platform reads, the polling policy is the only place that retries
ordinary failures. Activity-log delivery is a write, and it has its own retry
schedule, described in
[Assignment Activity History](../reference/assignment-activity-history.md). The retry
limit lets polling survive short outages without retrying forever. Since the
platform keeps the authoritative Pending state, the next history
synchronization recovers the result.

The main limitation is that course-structure freshness describes only the
metadata that Course Parts renders. It does not verify downloaded starter
files, tests, or other assignment content. Content-hash checks stay part of the
download and pre-submission workflows; see
[Assignment Content-Hash Verification](../reference/assignment-content-hash-verification.md).

## Related

- [ADR 0002: Coordinate extension API synchronization](../adr/0002-coordinate-plugin-api-synchronization.md)
  records the decision and its consequences for tests.
- [Course Selection and Assignment Navigation](../reference/course-selection-and-navigation.md)
  describes what Course Parts and **Select Course** show from cached data.
- [Submission and Grading](../reference/submission-and-grading.md) uses the
  status poller.
- [Submission History and Results](../reference/submission-history-and-results.md)
  shows the synchronized history.
- [Authentication and Account Management](../reference/authentication.md)
  handles expired sessions.

