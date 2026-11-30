# Snapshot Synchronization and Request Budget

## Purpose

Feature synchronizers own platform reads. Tree providers render local snapshots
and emit only rendering notifications. Opening, expanding, or refreshing a
tree never acts as a synchronous platform safety check.

## Snapshot behavior

- Startup and sign-in restore valid cached state first, then revalidate stale
  resources in the background. Synchronization does not wait for view visibility
  or add randomized delay.
- Course enrolments and course structure stay fresh for five minutes.
- Assignment points, account course progress, and submission history stay fresh
  for 30 seconds.
- Cached state without a freshness timestamp remains renderable but is stale.
- Stale cached state remains visible during revalidation. Views show a
  refreshing message during revalidation and the established Cached/offline
  state after a transient failure. The offline message names the reason: the
  platform cannot be reached, did not respond in time, or returned an HTTP 5xx
  error; any other failure reports that the data could not be refreshed.
- An expired session is not an offline state. It stops synchronization and
  starts the expired-session flow described in
  [Authentication](./authentication.md).
- Invalid cache data is ignored. No live or valid cached data produces an error
  row with a retry command.

## Targeted synchronization

- Assignment selection changes local state and synchronizes only that
  assignment's submission history.
- Assignment download and redownload update local downloaded state.
  Starter-archive, content-hash, and platform-status requests remain explicit
  download-flow requests; they do not trigger broad course or history
  refreshes.
- A verified course change synchronizes the new enrolment, structure,
  assignment points, and applicable current-assignment history. Old selection
  snapshots are invalidated only for their previous scopes.
- A passed submission forces one selected-course-instance assignment-points
  refresh. It does not refresh enrolments, structure, or unrelated course
  instances.
- Manual Course Parts refresh forces enrolments, selected structure, and
  selected-course-instance points. Manual Submissions refresh forces
  current-assignment history. Equivalent in-flight requests are coalesced.

## Submission request budget

One accepted submission has one adaptive status poller. It requests status
immediately, waits 2, 3, 5, and 8 seconds, then polls every 10 seconds through
five minutes. It waits 20 seconds once after five minutes, then polls every 30
seconds until a terminal result or cancellation.

Transient transport and HTTP 5xx failures retry after 10, 20, and 30 seconds.
A fourth consecutive failure stops polling and retains Pending for later
history recovery. Authentication failures, permanent failures, and malformed status
responses stop immediately.

History synchronization requests one current-assignment history response. It
merges all returned statuses, including Pending, and does not request each
Pending submission separately.

The shared request scheduler allows at most three concurrent API requests per
extension instance. Background synchronization uses at most two slots;
foreground workflow requests have priority. A representative five-minute
submission makes approximately 33 direct status requests before the long-delay
phase. Tree rebuilds add zero requests, and one history synchronization remains
one request regardless of Pending count. These budgets are covered by focused
course, submission-history, polling, and API-client tests.

## Assignment-content distinction

Course-structure freshness describes metadata used to render Course Parts. It
does not verify downloaded starter files, tests, or assignment content.
Content-hash checks remain part of assignment download and pre-submission
workflows.
