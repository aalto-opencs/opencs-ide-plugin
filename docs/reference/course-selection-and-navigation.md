# Course Selection and Assignment Navigation

## Summary

Course selection chooses the platform course instance where the student's work
belongs. Course navigation then shows that course instance's assignments and
whether each one is current, downloaded, or completed.

## What the Student Sees

- **Select Course** in the Course Selection and Course Parts views, and
  **Select Course and Version** in the Course Selection view title, open the
  course and course-instance pickers.
- The Course Selection view shows one row naming the selected course and
  course instance.
- The Course Parts view shows readable part, chapter, and assignment names,
  maximum points, accessibility labels, and current, downloaded, and completed
  indicators.
- The Exercise view offers the download or local-work actions that fit the
  current assignment's state. If the student activates a file under another
  assignment, it warns that a file from a different assignment is open and
  offers **Open Current Exercise**.

## Main Flow

1. A signed-in student with an assignment root chooses **Select Course**.
2. The extension refreshes the student's IDE-available enrolments from the
   platform and asks for a course. It then loads that course's course
   instances and asks for one.
3. The extension activates the chosen course instance on the platform and
   checks that the refreshed enrolment reports it as active.
4. Only after this check does the extension save the local selection for this
   student.
5. Course Parts loads the selected course structure and shows assignments under
   their parts and chapters.
6. Selecting an assignment makes it the current assignment and refreshes the
   Exercise, Assignment Handout, and Submissions views and the editor actions
   that apply.
7. If the assignment is already downloaded, its preferred file opens and is
   selected in the Exercise tree, so the editor and the sidebar show the same
   assignment.

Selecting an assignment does not download it. Previously opened assignment
tabs stay open.

## Rules

### Course selection

- Course choices come only from the signed-in student's IDE-available active
  enrolments. The extension does not show a separate public course catalog.
- A course instance must exist and be activated on the platform before the
  extension saves the local selection.
- Cancelling either picker or an end-date confirmation leaves the existing
  selection unchanged.
- Every successful selection clears the remembered current assignment, even
  when the student selects the same course instance again.
- When the enrolments are not fresh and the platform cannot be reached, the
  course picker uses the cached enrolments. Choosing a course from that list
  then shows **Connect to the platform before changing the course version.** and
  saves nothing.
- The course-instance picker lists every course instance of the chosen course,
  sorted by name, and marks the platform's active one as "Active version".
- A saved selection belongs to one student and must contain a valid positive
  course-instance identifier. The extension ignores invalid saved selections.

### Course-instance end dates

| Situation | Behavior |
| --- | --- |
| The selected course instance has ended or ends within 14 days | Selection requires an explicit **Continue** confirmation. |
| The course instance enters the 14-day window | One non-modal reminder, shown at most once |
| The course instance enters the 7-day window | One non-modal reminder, shown at most once |
| Before submission, no course instance is selected | The check passes. |
| Before submission, the selection was verified less than 24 hours ago and its end time is in the future or unknown | The selection is reused. |
| Before submission, in any other case | The extension reloads enrolments and requires the selected course instance to still exist and to still be the platform's active course instance. |

### Course Parts

- Course Parts requires a signed-in student, an assignment root, and a saved
  course selection.
- Course Parts lists only IDE-available assignments, meaning assignments whose
  definition sets `available_in_ide: true`. The platform filters the course
  structure, and the extension also keeps only items whose type is exactly
  `programming-exercise`.
- Parts and chapters with no listed assignments are omitted.
- Completion comes from the platform for the selected course instance. A
  chapter is complete only when all of its displayed assignments are complete.
  A part is complete only when all of its displayed chapters are complete.
- When live course structure no longer lists the current assignment, the
  extension clears the current assignment and refreshes the views. Failed
  requests and cached data never clear it, and its local files stay untouched.

### Downloaded state

- Downloaded state requires matching local assignment metadata, not only a
  folder with the expected name.
- Selecting an assignment that is not downloaded does not open a file from a
  folder with a similar name. Its preferred file opens only after a recognized
  download is available.

### Cached course data

The extension caches enrolments, the selected course structure, and completion
states per student after each successful read. Course Parts and Account
render these snapshots, so opening or refreshing a tree does not send a
platform request. Startup, sign-in, and explicit refresh commands own
synchronization. Freshness windows, revalidation, coalesced manual refreshes,
and the cached-state messages are described in
[Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md).

The course-specific rules are:

- Opening **Select Course** always requests current enrolments, so a newly
  added platform enrolment appears immediately. Other views may still use the
  enrolment cache for startup rendering and offline fallback.
- Manual Course Parts refresh synchronizes enrolments, the selected structure,
  and the selected course instance's points once.
- Expanding a tree row does not fetch new course structure. The root refresh
  establishes the tree that its nested rows use.

## Failures and Edge Cases

- A signed-out student who runs **Select Course** sees the error "Sign in
  before selecting a course.", and the extension makes no course request.
- No enrolments shows **No course enrolments were found for your account.** in
  the course picker, and "No course enrolments found." in Course Parts.
- A course with no IDE-available assignments shows **No assignments in this
  course are available in the IDE yet.**
- When a refresh fails, Course Parts uses only structurally valid cached data
  and labels the view **Cached**, with a message that names the failure, for
  example **Cannot reach the Aalto OpenCS platform. Check your connection.
  Showing cached data.**
- **Select Course** with only cached enrolments warns with the same reason,
  followed by **Showing cached course choices.**, before showing the cached
  course choices. The student can see cached enrolments while offline, but
  cannot change the active course instance until the platform is reachable.
- If neither live nor cached data is available, Course Parts shows
  **Course data is unavailable. Refresh to retry.** as a row that retries the
  refresh.
- An expired session is not treated as offline; see
  [Expired session](./authentication.md#expired-session).
- If activation fails, or refreshed enrolments do not confirm the chosen course
  instance, the local selection does not change.
- If a saved selection is no longer present in enrolments, the extension clears
  it and Course Parts reports that it is unavailable.
- Submission is blocked when the platform cannot verify a stale or ended
  selection, or when the selected course instance is no longer active.

## Not Covered

- Browsing courses in which the student has no IDE-available enrolment.
- Displaying quizzes or other non-programming content types.
- Calculating course completion or points locally.
- Downloading an assignment automatically when it becomes current.

The local course selection must stay aligned with the platform's active course
instance. Saving a selection without activating and verifying it could send
work to the wrong course instance. Also, a course-structure refresh does not
show that downloaded starter files or tests are current.

## Related

- [Authentication and Account Management](./authentication.md) supplies the
  student scope for selections and caches.
- [Assignment Download and Redownload](./assignment-downloads.md) and
  [Submission and Grading](./submission-and-grading.md) use the selected
  course-instance ID.
- Submission results refresh completion indicators, but the platform remains
  authoritative.
- [Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md)
  explains snapshot refresh and why course-structure refresh is separate from
  assignment content.

## Open Questions

- Unit tests cover persistence, API contracts, navigation, completion,
  caching, and end-warning calculations. The complete interactive course and
  course-instance pickers, activation verification, and pre-submission
  revalidation flows do not all have focused Extension Host coverage.

## Code

- `src/features/courses/courseController.ts`: course pickers, activation
  check, and end-date warnings
- `src/features/courses/courseTreeProvider.ts`: the Course Parts view
- `src/features/courses/courseSelectionTreeProvider.ts`: the Course Selection
  view
- `src/features/courses/courseSelectionRepository.ts`: the saved per-student
  selection
- `src/features/courses/courseSyncService.ts` and
  `src/features/courses/courseEnrolmentSyncService.ts`: course snapshots
