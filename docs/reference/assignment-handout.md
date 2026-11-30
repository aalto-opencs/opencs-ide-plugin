# Assignment Handout View

## Summary

The Assignment Handout view shows the current downloaded assignment's local
Markdown handout beside the student's code. It renders the handout without
letting handout content run scripts.

## What the Student Sees

- **Show Assignment Handout** in the Course Parts and Exercise view titles,
  when the current assignment is downloaded.
- On first use, a modal dialog asks the student to choose a location and
  select **New Secondary Side Bar Entry**, and offers **Choose Location**.
- The Assignment Handout view, with an **Assignment Handout** heading above
  the rendered handout.

## Main Flow

1. A student with a downloaded current assignment chooses **Show Assignment
   Handout** from Course Parts or Exercise.
2. On first use, the extension explains that the student must choose a view
   location. After the student confirms with **Choose Location**, the
   extension runs the editor's view-placement action.
3. Once the editor has resolved the view, later uses focus it directly.
4. The extension reads `assignment-handout.md` from the recognized assignment
   folder, converts it to HTML, and shows it under the **Assignment Handout**
   heading.
5. Creating, editing, or deleting the local handout refreshes the visible
   view.

## Rules

### Content

- The view uses the signed-in student's assignment root and current
  assignment.
- The view follows the remembered current assignment, not the active editor
  file.
- Showing the handout requires matching assignment metadata.
- The view renders the local downloaded handout, not a live platform handout.
- A valid local handout uses the editor's theme-aware handout stylesheet.
- Student edits to `assignment-handout.md` can change the display. However, the
  generated handout is never part of the submission payload.

### Security

| Content | Behavior |
| --- | --- |
| Raw HTML in Markdown | Disabled; shown as escaped text |
| Webview scripts | Disabled |
| Styles | Only the extension's stylesheet, allowed by the content security policy |
| Images | Only from approved webview, HTTPS, or image-data sources, allowed by the content security policy |
| Safe relative local image paths | Resolved within the assignment folder |
| Absolute, traversal, malformed, or unsupported-scheme local paths | Blocked |
| HTTP and HTTPS links | Open in a new context without opener access |

### View state

- The extension stores the enabled-view preference globally, so the student is
  not asked to choose a location on every use. The preference is set whenever
  the view opens, including when the student opens it without the first-use
  placement.
- When the assignment state changes during an asynchronous refresh, an older
  read does not replace the newer view content.
- Closing or disposing the view stops its filesystem watcher.
- Sign-in, assignment root, course, assignment, download, and redownload
  changes refresh the visible handout through the shared UI refresh.

## Failures and Edge Cases

| Situation | Message |
| --- | --- |
| Signed out | **Sign in to view an assignment handout.** |
| No current assignment or no assignment root | **Select an assignment from Course Parts.** |
| The assignment is not recognized as downloaded | **Download this exercise to view its assignment handout.** |
| The handout file is missing | **The local assignment handout is missing. Redownload the exercise to restore it.** |
| Any other read failure | **The assignment handout could not be read.** |

- Cancelling the first-use placement leaves the handout hidden and does not
  mark the view as enabled.
- The view omits unsafe Markdown resources instead of fetching or running
  them.

## Not Covered

- Running scripts or raw HTML from assignment content.
- Editing the handout in the webview.
- Treating the rendered handout as proof that the starter content is current.
- Rendering a handout before the assignment is downloaded.

## Related

- [Assignment Download and Redownload](./assignment-downloads.md) generates and
  restores the local handout.
- [Course Selection and Assignment Navigation](./course-selection-and-navigation.md)
  determines the current assignment.

## Open Questions

- Rendering tests cover raw-HTML escaping, local-image safety, and
  external-link isolation. First-use placement, the watcher lifecycle, state
  messages, stale-read suppression, and missing-file recovery lack focused
  Extension Host coverage.

## Code

- `src/features/assignments/assignmentHandoutViewProvider.ts`: the webview,
  first-use placement, Markdown rendering, and the file watcher
- `src/features/assignments/assignmentFileRepository.ts`: checks that the
  assignment is a recognized download
- `media/assignment-handout.css`: the theme-aware handout stylesheet
