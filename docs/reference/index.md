# Feature Reference

Each page here describes exactly how one feature behaves. The pages follow the
student workflow, from sign-in to grading results, so related features are
next to each other.

## Getting started

| Page | What it covers |
| --- | --- |
| [Authentication and Account Management](./authentication.md) | Browser sign-in, the stored session, session expiry, account actions, and sign-out. |
| [Initial Setup and Assignment Root](./initial-setup.md) | The setup views and how the student chooses the assignment root. |
| [Platform Status Check](./platform-status.md) | The public check that tells whether the platform can be reached. |

## Finding an assignment

| Page | What it covers |
| --- | --- |
| [Course Selection and Assignment Navigation](./course-selection-and-navigation.md) | Choosing a course instance, browsing course parts, completion, and end-date warnings. |
| [Platform Assignment Deep Links](./assignment-deep-links.md) | Opening an assignment in the editor from a link on the platform website. |

## Working on an assignment

| Page | What it covers |
| --- | --- |
| [Assignment Download and Redownload](./assignment-downloads.md) | The assignment folder layout, safe extraction of starter files, and replacing a copy. |
| [Assignment Handout View](./assignment-handout.md) | How the handout is rendered next to the code. |
| [Local Assignment Running](./local-assignment-running.md) | Running a Python or Cross-Platform Development assignment, and choosing the Python command. |
| [Syntax Checking](./syntax-checking.md) | Local syntax checks for Python and Dart/Flutter assignments. |
| [Local Public-Test Execution](./local-public-test-execution.md) | Running an assignment's public tests in a terminal. |

## Submitting and grading

| Page | What it covers |
| --- | --- |
| [Submission File Selection](./submission-file-selection.md) | Which files are uploaded, and the limits on them. |
| [Assignment Content-Hash Verification](./assignment-content-hash-verification.md) | Checking whether the starter content changed since download. |
| [Submission and Grading](./submission-and-grading.md) | Confirming, uploading, and following grading until a result arrives. |
| [Submission History and Result Details](./submission-history-and-results.md) | Earlier submissions, failed tests, and grader errors. |
| [Assignment Activity History](./assignment-activity-history.md) | The activity log that is sent with each submission. |

## Lookup and development

| Page | What it covers |
| --- | --- |
| [Data Storage](./data-storage.md) | What the extension stores on the computer, where, and what removes it. |
| [Commands, Views, and Settings](./commands-settings-views.md) | Every contributed command, view, welcome button, and setting, generated from `package.json`. |
| [Development Tools](./development-tools.md) | Launch profiles and test tools that exist only in development builds. |

How the extension keeps these views up to date without sending too many
requests is explained in
[Snapshot Synchronization and Request Budget](../explanation/synchronization-and-request-budget.md).
