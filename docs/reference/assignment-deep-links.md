# Platform Assignment Deep Links

## Summary

An assignment deep link lets an OpenCS platform page select the matching
assignment in the extension. The extension still applies the usual rules for
sign-in, enrolment, course instances, and downloads, so a link never changes
student files on its own.

## What the Student Sees

- The editor opens from a platform link and focuses the **Aalto OpenCS IDE**
  view container, with the linked assignment revealed in Course Parts.
- A progress notification "Opening assignment from Aalto OpenCS".
- The message "<assignment name> is selected. Download it from the Exercise
  view." The message is the same when the assignment is already downloaded.
- When the assignment is already downloaded, its preferred file opens in an
  editor.
- When the student is not enrolled, a modal "You are not enrolled in this
  course." with **Enrol and Open**, and, when several course instances exist,
  a picker titled **Select a course version for enrolment**.

## Main Flow

1. The editor receives an `/assignments/open` URI that contains a course slug
   and an assignment UUID.
2. If the student is signed out, the extension runs the normal browser sign-in
   and continues only after it succeeds.
3. The extension loads live enrolments and finds the course's active course
   instance on the platform.
4. The extension loads the live course structure and checks that the UUID
   identifies an assignment in that course.
5. The extension saves the course instance and the assignment as the
   student's current selection, refreshes the UI, opens the **Aalto OpenCS
   IDE** view container, and reveals the assignment in Course Parts.
6. The extension tells the student to download the selected assignment from
   the Exercise view.

### Enrolment flow

If the student has no enrolment in the linked course:

1. The extension asks for explicit **Enrol and Open** confirmation.
2. The extension loads the available course instances and asks the student to
   choose when there is more than one.
3. The extension uses the platform operation that sets the active course
   instance. This operation creates the enrolment when needed.
4. The extension reloads enrolments and saves local selections only after the
   platform confirms the chosen course instance as active.

## Rules

| Parameter | Requirement |
| --- | --- |
| `course` | a lowercase, hyphen-separated slug |
| `exercise` | a valid UUID |

- The extension handles only the exact `/assignments/open` route as an
  assignment link.
- Link parameters are identifiers only. The extension resolves names, course
  instance choices, enrolment, and assignment type from the platform.
- Resolution uses live enrolments and course structure, not the offline cache,
  stale local selections, or names in the link.
- An existing enrolment must have a valid active course instance.
- A linked assignment must be listed in the course's IDE course structure and
  have type `programming-exercise`. The extension reports an assignment that
  is missing from the structure as not available in the IDE for that course.
- When one course instance is available, the extension selects it without a
  picker after the enrolment confirmation. When several are available, the
  student must choose one, and the picker shows their date ranges when
  available.
- A successful resolution updates both the selected course instance and the
  current assignment for the signed-in student. It also refreshes the course
  caches when possible.
- The extension never saves a local selection before the platform confirms the
  active course instance or the enrolment.
- A link never downloads, redownloads, submits, or overwrites assignment
  files. When the assignment is already downloaded, the link opens its
  preferred file, as described in
  [Opening the preferred file](./assignment-downloads.md#opening-the-preferred-file).

## Failures and Edge Cases

- Invalid parameters show a generic invalid-link message, and the extension
  sends no API request.
- A failed or cancelled sign-in stops the link flow.
- Cancelling the enrolment confirmation or the course instance picker leaves
  the link unresolved without changing local assignment files.
- A missing enrolment opens the "You are not enrolled in this course." dialog
  instead of an error.
- A missing active course instance, no available course instances, a failed
  enrolment check, a missing assignment, and non-programming content each
  produce a specific error. For example, non-programming content shows "Only
  programming assignments can be opened in the IDE."
- The extension shows network and platform errors and does not create an
  unverified local course or assignment selection.
- If the extension cannot reveal the row after a successful selection, it
  still does not download or change student files.

## Not Covered

- Deep-linking directly to a local file or a submission result.
- Choosing among several course instances without student input.
- Opening non-programming content in the extension.
- Bypassing assignment prerequisites or submission validation.

## Related

- [Authentication and Account Management](./authentication.md) provides the
  sign-in flow that the link resumes after.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  owns the selected course instance and the current assignment.
- [Assignment Download and Redownload](./assignment-downloads.md) stays an
  explicit later student action.

## Open Questions

- Service tests cover enrolled selection, enrolment through activation, and URI
  routing. Invalid parameter messages, the sign-in continuation, picker
  cancellation, view focus, and reveal failure lack focused Extension Host
  coverage.

## Code

- `src/infrastructure/extensionUriRouter.ts`: routes `/assignments/open` and
  `/auth/callback` URIs.
- `src/features/assignments/assignmentDeepLinkController.ts`: parameter
  checks, sign-in, the enrolment modal, and the course instance picker.
- `src/features/assignments/assignmentDeepLinkService.ts`: live resolution,
  enrolment, and saving the selection.
