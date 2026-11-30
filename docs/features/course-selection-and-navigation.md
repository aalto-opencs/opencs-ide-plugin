# Course Selection and Assignment Navigation

## Purpose

Course selection chooses the platform course instance where the student's work
belongs. Course navigation then presents that course instance's assignments and
their current, downloaded, and completed states.

## Main Flow

1. A signed-in student with an assignment root chooses **Select Course**.
2. The extension refreshes the student's IDE-available enrolments from the
   platform and asks for a course, then loads and asks for one of that course's
   course instances.
3. The extension activates the chosen course instance on the platform and
   verifies that the refreshed enrolment reports it as active.
4. Only after verification does it save the per-student local selection.
5. Course Parts loads the selected course structure and shows assignments under
   their parts and chapters.
6. Selecting an assignment makes it the current assignment and refreshes the
   Exercise, Assignment Handout, Submissions, and applicable editor actions.
7. If the assignment is already downloaded, its preferred file opens and is
   selected in the Exercise tree so the editor and sidebar show the same
   assignment.

## Rules & Conditions

- Course choices come only from the signed-in student's IDE-available active
  enrolments; the extension does not show a separate public course catalog.
- A course instance must exist and be activated on the platform before the
  local selection is saved.
- Cancelling either picker or an end-date confirmation leaves the existing
  selection unchanged.
- Selecting another course clears the remembered current assignment.
- Course Parts lists only IDE-available assignments: assignments whose
  definition sets `available_in_ide: true`. The platform filters the course
  structure; the extension also keeps only items whose type is exactly
  `programming-exercise`.
- Parts and chapters with no listed assignments are omitted.
- When live course structure no longer lists the current assignment, the
  current assignment is cleared and the views refresh. Failed requests and
  cached data never clear it, and its local files are left untouched.
- Course Parts requires a signed-in student, assignment root, and saved
  course selection.
- Completion comes from the platform for the selected course instance. A
  chapter is complete only when all of its displayed assignments are complete;
  a part is complete only when all of its displayed chapters are complete.
- Downloaded state requires matching local assignment metadata, not merely a
  folder with the expected name.
- Selecting an undownloaded assignment does not open a file from a similarly
  named folder; its preferred file opens only after a recognized download is
  available.
- A saved selection is scoped to one student and must contain a valid positive
  course-instance identifier. Invalid persisted selections are ignored.

### Course-instance end dates

- Selecting a course instance that has ended or ends within 14 days requires
  an explicit **Continue** confirmation.
- After selection, non-modal reminders are shown at most once when the course
  instance enters the 14-day window and once when it enters the 7-day window.
- Before submission, a selection verified less than 24 hours ago can be reused
  while its known end time remains in the future.
- Otherwise, submission reloads enrolments and requires the selected course
  instance to still exist and remain the platform's active course instance.

## Outcomes

- Course Selection shows one row naming the selected course and course
  instance.
- Course Parts shows readable part, chapter, and assignment names, maximum
  points, accessibility labels, and current/downloaded/completed indicators.
- Selecting an assignment does not download it. The Exercise view instead
  offers the appropriate download or local-work actions for the current state.
- Previously opened assignment tabs remain available. If the student activates
  a file under another assignment, the Exercise view warns that a file from a
  different assignment is open and offers **Open Current Exercise**.

## Failure Behavior

- A signed-out student is asked to sign in, and no course request is made.
- No enrolments produces an informational empty state.
- A course with no IDE-available assignments shows **No assignments in this
  course are available in the IDE yet.**
- Cached enrolments can be displayed while offline, but the student cannot
  change the active course instance until the platform is reachable.
- If activation fails or refreshed enrolments do not confirm the chosen course
  instance, the local selection is not changed.
- If a saved selection is no longer present in enrolments, it is cleared and
  Course Parts reports that it is unavailable.
- Submission is blocked when the platform cannot verify a stale or ended
  selection, or when the selected course instance is no longer active.

## Offline Behavior

- Enrolments, selected-course structure, and completion states are cached per
  student after successful reads.
- Opening **Select Course** always requests current enrolments so a newly added
  platform enrolment appears immediately. Other views may still use the
  enrolment cache for startup rendering and offline fallback.
- Enrolments and selected-course structure stay fresh for five minutes.
  Assignment points and account course points stay fresh for 30 seconds.
- Course Parts and Account read coordinated per-student snapshots. Opening or
  refreshing a tree does not issue a platform request. Startup, sign-in, and
  explicit refresh commands own snapshot synchronization.
- Cached content remains visible while stale data revalidates. The view shows a
  refreshing message during revalidation and the cached/offline state after a
  failed request.
- Manual Course Parts refresh synchronizes enrolments, selected structure, and
  selected-course-instance points once. Repeated refreshes join one in-flight
  request.
- A failed refresh uses only structurally valid cached data and labels the view
  **Cached** with a message that names the failure, for example **Cannot reach
  the Aalto OpenCS platform. Check your connection. Showing cached data.**
- **Select Course** with only cached enrolments warns with the same reason
  before showing cached course choices.
- An expired session is not treated as offline; see
  [Authentication](./authentication.md).
- If neither live nor cached data is available, Course Parts shows an error row
  that can retry the refresh.
- Local tree expansion does not itself fetch new course structure; the root
  refresh establishes the tree used by its nested rows.

## Interactions With Other Features

- [Authentication and Account Management](./authentication.md) supplies the
  student scope for selections and caches.
- Assignment downloading and submissions use the selected course-instance ID.
- Submission results refresh completion indicators, but the platform remains
  authoritative.
- The detailed structure-refresh and assignment-content distinction is
  described in
  [Snapshot Synchronization and Request Budget](./synchronization-and-request-budget.md).

## Important Constraints

- Local course selection must remain aligned with the platform's active course
  instance; saving a selection without activating and verifying it can send
  work to the wrong course instance.
- Course-structure refresh does not establish that downloaded starter files or
  tests are current.

## Non-Goals

- Browsing courses in which the student has no IDE-available enrolment.
- Displaying quizzes or other non-programming content types.
- Calculating course completion or points locally.
- Automatically downloading an assignment when it becomes current.

## Open Questions

- Unit tests cover persistence, API contracts, navigation, completion,
  caching, and end-warning calculations. The complete interactive course and
  course-instance pickers, activation-verification, and pre-submission
  revalidation flows do not all have focused extension-host coverage.
