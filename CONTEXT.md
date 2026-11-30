# Aalto OpenCS IDE

The Aalto OpenCS IDE supports the student workflow from choosing an assignment through local work, submission, and grading feedback.

## Language

### Products and places

**Aalto OpenCS IDE**:
This editor extension. In running text, call it "the extension".
_Avoid_: OpenCS IDE, the plugin, the IDE

**Editor**:
VS Code or VSCodium, where the extension runs. A desktop editor runs on the student's computer; a web editor runs in a browser and cannot run local commands.
_Avoid_: IDE, host, IDE host

**OpenCS platform**:
The Aalto learning platform that owns authentication, enrolments, course structure, submissions, grading, points, and completion. In running text, call it "the platform".
_Avoid_: the backend, the server

### People and courses

**Student**:
The person who uses the extension.
_Avoid_: user

**Course instance**:
One running offering of a course that a student is enrolled in and selects to work on. The UI calls it a version, as in **Select Course and Version**.
_Avoid_: course version, version, instance (on its own)

**Assignment**:
A programming task in a course that a student downloads, works on locally, and submits. UI labels that say "Exercise" refer to the same thing.
_Avoid_: exercise, programming exercise

**IDE-available assignment**:
An assignment whose own definition opts it into the extension with `available_in_ide: true`. Only these assignments are listed, and only within courses that are themselves available in the extension; this controls listing, not access.

**Prerequisite assignment**:
An assignment the platform requires before another assignment can be accessed. It is not necessarily the immediately preceding assignment.

### Local files

**Assignment root**:
The folder the student chooses for all downloads. The UI calls it the assignment folder, as in **Choose Assignment Folder**.
_Avoid_: download folder, root folder

**Assignment folder**:
The folder that holds one downloaded assignment, inside the assignment root.
_Avoid_: exercise folder, assignment directory

**Starter archive**:
The archive the platform provides for an assignment. Its contents are the starter files.
_Avoid_: starter (on its own), starter zip

**Assignment metadata**:
The `.aalto-opencs-assignment.json` file that the extension writes into each assignment folder to record where the download came from.
_Avoid_: download metadata, local metadata

**Content hash**:
The platform's hash of an assignment's starter content. It changes when the starter content changes, so the extension uses it to tell whether a download is still current.
_Avoid_: revision, content version

### Working and submitting

**Session**:
The stored result of a successful sign-in, including the token sent to the platform. A session can expire.
_Avoid_: login, token (when meaning the whole session)

**Sign in**:
The browser-based way a student connects the extension to their platform account. Use "sign-in" as the noun.
_Avoid_: log in, login

**Python assignment**:
A downloaded assignment whose starter archive contained a root-level `main.py`, regardless of course. Run and Check Syntax treat it as Python.
_Avoid_: Introduction to Programming assignment (when meaning any Python course instance)

**Python command**:
The command the extension uses to start Python 3 on the student's computer for Run and Check Syntax. It belongs to the computer, and it comes from detection or the student's choice, never from the platform.
_Avoid_: Python setting, interpreter, interpreter path

**Public tests**:
Assignment-provided tests available to students before submission. Their local result provides feedback but does not determine points or authoritative completion.
_Avoid_: Visible tests, starter tests

**Hidden tests**:
Grader-only tests that are not distributed to students and run only as part of platform grading.
_Avoid_: Private tests

**Activity log**:
The compact record of how a student's code changed each time they ran it, ran public tests, or submitted. The extension sends it to the platform after a submission, as an event of type `ide-action-log`.
_Avoid_: IDE action log, action log, event log
