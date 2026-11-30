# Initial Setup and Assignment Root

## Summary

Initial setup guides each student through sign-in and through choosing an
assignment root before the working views appear. The assignment root is the
local folder where the extension creates course and assignment folders.

## What the Student Sees

- The Authentication view with **Sign In with Browser** while signed out.
- The Assignment Folder view with **Choose Assignment Folder** while signed
  in without a saved assignment root.
- A modal that explains the folder, with **Choose Assignment Folder** and
  **Choose Later**.
- A folder picker with the button **Use Assignment Folder**.
- After a cancelled picker, a modal "Assignment folder not selected" with
  **Select Folder** and **Choose Later**.
- **Aalto OpenCS IDE: Select Assignment Folder** in the Command Palette, and
  **Change Assignment Folder** in Account.

## Main Flow

1. After the extension initializes, a signed-out student sees the
   Authentication view.
2. After a successful sign-in, the Assignment Folder view appears when that
   student has no saved assignment root.
3. **Choose Assignment Folder** explains what the folder contains and opens a
   folder-only picker.
4. The extension stores the selected assignment root for that student,
   refreshes all UI state, and opens its view container.
5. The Course Selection, Course Parts, Exercise, Assignment Handout, and
   Submissions views appear. When no course is saved, Course Selection shows a
   **Select Course** button. The extension does not open the course picker on
   its own.

## Rules

- Setup is complete when a valid session and a saved assignment root exist.
  Selecting a course is the next step, in the working views.
- The extension scopes assignment roots by the platform student identifier,
  so switching accounts does not expose another student's saved selection.
- The folder picker accepts one folder and no files.
- Cancelling the picker opens a modal choice to select a folder again or to
  choose later.
- Choosing later leaves course work unavailable until the student selects a
  folder.
- Account can reopen the same folder selection flow after setup.
- The selected path becomes the parent of the per-student, course,
  course-instance, and assignment folders.
- Ordinary restarts restore the saved assignment root for the same student.
- Sign-out hides the working views but keeps the student's assignment root for
  the next sign-in.

### Changing the assignment root

- Changing the assignment root changes where future downloads and
  downloaded-state checks happen. It does not move, merge, or delete files in
  the previous assignment root.
- Changing the stored assignment root is not permission to migrate or remove
  the old one.
- The extension keeps the existing course and current-assignment selections
  when the assignment root changes. However, it treats an assignment as
  downloaded only if matching assignment metadata exists under the new
  assignment root.

## Failures and Edge Cases

- A signed-out student cannot select an assignment root. The extension first
  shows the explanation dialog. After **Choose Assignment Folder**, it shows
  "Sign in before selecting an assignment folder.", followed by the
  "Assignment folder not selected" dialog, which offers **Select Folder** again.
- A successful selection shows "Assignment download folder updated."
- Downloading an assignment without an assignment root skips the explanation
  dialog and opens the folder picker directly.
- Cancelling or declining folder selection changes no state.
- A stored path that was moved or deleted stays selected until the student
  chooses another assignment root. File operations then report their normal
  errors.
- The UI refresh treats file or metadata read failures as not downloaded,
  instead of making setup incomplete.
- Assignment files are student-owned files outside extension storage.
  Clearing extension state, signing out, or uninstall detection must not
  delete them.
- A complete uninstall followed by a reinstall clears extension-owned setup
  state that survived the uninstall, but keeps assignment files outside
  extension storage.
- A temporary fresh-profile development launch starts without the normal
  editor profile's saved extension setup.

## Not Covered

- Creating a platform account or enrolment during folder setup.
- Selecting a course automatically.
- Validating or importing arbitrary existing folders without matching
  assignment metadata.
- Synchronizing assignment roots between editor installations.

## Related

- [Authentication and Account Management](./authentication.md) sets the
  student scope and provides the Account entry point.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  becomes available after sign-in and folder selection.
- [Assignment Download and Redownload](./assignment-downloads.md) creates its
  folders under the selected assignment root.

## Open Questions

- Repository and lifecycle tests cover per-student persistence and reinstall
  preservation. The retry loop, view transitions, missing-root behavior, and
  the Account-driven change of assignment root lack focused Extension Host
  coverage.

## Code

- `src/features/assignments/assignmentController.ts`: the folder modals and
  the folder picker.
- `src/features/assignments/assignmentFolderRepository.ts`: per-student
  storage of the assignment root.
- `src/commands/registerCommands.ts`: the **Select Assignment Folder** command
  and the `aaltoOpenCsIde.setupComplete` context that shows the working views.
