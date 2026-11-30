# Platform Assignment Deep Links

## Purpose

Assignment deep links let an OpenCS platform page select the corresponding
assignment in the extension while preserving authentication, enrolment,
course-instance, and download safety rules.

## Main Flow

1. The editor receives an `/assignments/open` URI containing a course slug and
   assignment UUID.
2. If the student is signed out, the extension runs normal browser sign-in and
   resumes only after it succeeds.
3. The extension loads live enrolments and resolves the course's active course
   instance on the platform.
4. It loads live course structure and verifies that the UUID identifies an
   assignment in that course.
5. It saves the course instance and assignment as the student's current
   selection, refreshes the UI, opens the Aalto OpenCS IDE view, and reveals the
   assignment in Course Parts.
6. The student is told to download the selected assignment from the Exercise
   view.

### Enrolment flow

If the student has no enrolment for the linked course:

1. The extension requires explicit **Enrol and Open** confirmation.
2. It loads available course instances and asks the student to choose when
   there is more than one.
3. It uses the platform operation that sets the active course instance, which
   creates the enrolment when needed.
4. It reloads enrolments and saves local selections only after the platform
   confirms the chosen course instance as active.

## Rules & Conditions

- The `course` parameter must be a lowercase, hyphen-separated slug.
- The `exercise` parameter must be a valid UUID.
- Only the exact `/assignments/open` route is handled as an assignment link.
- Resolution uses live enrolments and course structure rather than offline
  cache, stale local selections, or names supplied by the link.
- An existing enrolment must have a valid active course instance.
- A linked assignment must be listed in the specified course's IDE course
  structure and have type `programming-exercise`. An assignment that is not
  IDE-available is reported as not available in the IDE for that course.
- When one course instance is available, it is selected without a
  course-instance picker after enrolment confirmation. Multiple course
  instances require a choice and show their date ranges when available.
- Successful resolution updates both the selected course instance and current
  assignment for the signed-in student. It also refreshes course caches when
  possible.

## Outcomes

- A valid link focuses the extension and selects and reveals the linked
  assignment.
- The link never downloads, redownloads, opens, submits, or overwrites assignment
  files automatically.
- Cancelling sign-in, enrolment confirmation, or course-instance selection
  leaves the link unresolved without changing local assignment files.

## Failure Behavior

- Invalid parameters show a generic invalid-link message and make no API
  request.
- Failed or cancelled sign-in stops the link flow.
- Missing enrolment, missing active course instance, unavailable course
  instances, failed enrolment verification, missing assignments, and
  non-programming content produce specific errors.
- Network and platform errors are shown and do not create an unverified local
  course or assignment selection.
- Failure to reveal the row after successful selection does not download or
  mutate student files.

## Interactions With Other Features

- [Authentication and Account Management](./authentication.md) supplies the
  resumable sign-in flow.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  owns the selected course instance and current assignment state.
- [Assignment Download and Redownload](./assignment-downloads.md) remains an
  explicit later student action.

## Important Constraints

- Link parameters are identifiers only; names, course-instance choices,
  enrolment, and assignment type must be resolved from the platform.
- Local selection must never be saved before the platform confirms the active
  course instance or enrolment.

## Non-Goals

- Deep-linking directly to a local file or submission result.
- Automatically choosing among multiple course instances without student input.
- Opening non-programming content in the extension.
- Bypassing assignment prerequisites or submission validation.

## Open Questions

- Service tests cover enrolled selection, enrolment through activation, and URI
  routing. Invalid parameter messages, browser-sign-in continuation, picker
  cancellation, view focus, and reveal failure lack focused extension-host
  coverage.
