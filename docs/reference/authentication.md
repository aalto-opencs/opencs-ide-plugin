# Authentication and Account Management

## Summary

Authentication connects an editor installation to a student's OpenCS account.
The student signs in through the OpenCS website, so the extension never
places platform credentials or a session token in an extension URI. Account
management then lets the student see who is signed in, change the assignment
root, and sign out.

## What the Student Sees

- **Sign In with Browser** in the Authentication view, and **Aalto OpenCS
  IDE: Sign In** in the Command Palette.
- **Account** in the Course Selection view title, and **Aalto OpenCS IDE:
  Account** in the Command Palette. The account picker shows the student's
  email, **Change Assignment Folder**, and **Sign Out**.
- **Aalto OpenCS IDE: Show Current User** and **Aalto OpenCS IDE: Sign Out**
  in the Command Palette.
- Messages such as "Complete sign-in in your web browser.", "Signed in as
  <email>.", and "You have been signed out."

## Main Flow

### Browser sign-in

1. The student chooses **Sign In with Browser** or **Sign In**.
2. The extension creates a new PKCE verifier, challenge, and state value, then
   opens the platform's IDE sign-in page, `/en/auth/ide`, in the browser. The
   page URL carries the `state`, `code_challenge`, and `callback_uri`
   parameters.
3. The student authenticates with a sign-in method that the platform offers.
4. The platform redirects a one-time authorization code and the original state
   value to the extension's callback URI.
5. The extension accepts the callback only when it belongs to the active
   attempt and its state value matches.
6. The extension sends the code and the PKCE verifier to
   `POST /auth/ide/exchange`, which returns a session that contains a token, a
   numeric student identifier, and an email address.
7. The extension stores the session in the editor's secret storage, tells the
   student which email signed in, and refreshes its setup and working views.
8. The extension then synchronizes the selected course and the submission
   history, and sends queued activity logs.

The sequence below shows the same steps. The browser only carries the
one-time code, never the session token.

```mermaid
sequenceDiagram
  actor Student
  participant Ext as Extension
  participant Browser
  participant Platform as OpenCS platform
  Student->>Ext: Sign In with Browser
  Ext->>Ext: Create PKCE verifier, challenge, and state
  Ext->>Browser: Open /en/auth/ide?state&code_challenge&callback_uri
  Browser->>Platform: Student signs in
  Platform->>Browser: Redirect to callback URI with code and state
  Browser->>Ext: /auth/callback?code&state
  Ext->>Ext: Check that state matches the pending attempt
  Ext->>Platform: POST /auth/ide/exchange (code, verifier)
  Platform-->>Ext: Token, student identifier, email
  Ext->>Ext: Save session in secret storage
  Ext-->>Student: Signed in as (email)
```

### Account actions

1. A signed-in student opens **Account** from the Course Selection view.
2. The account picker shows the student's email, the current assignment root
   path, and, when available, the points for the selected course instance.
3. The student can choose **Change Assignment Folder**, choose **Sign Out**,
   or close the picker without changing anything.

### Sign-out

1. The student chooses **Sign Out** from Account or the Command Palette.
2. The extension removes the stored session.
3. The extension removes the queued activity log entries that belong to that
   student.
4. The extension refreshes its context and views, shows a confirmation
   message, and returns to the signed-out setup state.

## Rules

### Sign-in attempt

| Rule | Value |
| --- | --- |
| Longest wait for the callback | 5 minutes |
| Repeated **Sign In** is ignored within | 3 seconds of opening the browser |
| Callback path | `/auth/callback` |
| Callback URI | the running editor's URI scheme and the extension identifier `aalto-opencs.aalto-opencs-ide` |

- The extension handles a callback only while a sign-in attempt is pending.
- The callback's state must exactly match the pending attempt. A missing code
  after a matching state makes the attempt fail.
- Repeating **Sign In** within three seconds does not open another page.
  Instead, the extension reports that sign-in is already opening.
- Repeating **Sign In** after three seconds cancels the earlier pending
  attempt and starts a new one. A callback from the cancelled attempt cannot
  complete the new attempt.
- The browser callback contains the authorization code and the state, not the
  resulting session token.
- The extension exchanges the authorization code with the same PKCE verifier
  that produced the challenge sent to the browser.

### Session

- A usable session requires a non-empty token, a finite numeric student
  identifier, and a non-empty email address.
- The IDE exchange response intentionally contains only the token, the
  student identifier, and the email. The extension does not require the
  student's first or last name.
- The extension saves a session only after a successful authorization-code
  exchange. However, it does not check the exchange response before it saves
  it. If the response is incomplete, the extension shows "Signed in as
  undefined.", and the next session read removes the invalid session.
- The session survives ordinary editor restarts and extension updates.
  Therefore, a returning student with a valid stored session stays signed in.
- The extension treats invalid JSON or a structurally invalid value in secret
  storage as signed out, and removes it.
- A complete uninstall followed by a reinstall clears extension-owned session
  and state data that survived the uninstall. Downloaded assignment files stay
  untouched.
- The session token belongs only in secret storage. Per-student selections and
  caches belong in extension global state, not in secret storage.

### Student scope

A successful sign-in sets the student scope. The extension scopes assignment
roots, course selections, current assignments, course caches, submission
history, and activity log entries by the authenticated student identifier.
After sign-in, the UI moves to Assignment Folder setup when that student has
no saved assignment root. When the student already has saved setup state, the
working views can appear immediately.

### Authenticated requests

- Every authenticated platform request reads the current session token again
  right before it sends the request. Therefore, signing in or out takes effect
  without reactivating the extension.
- The extension sends the token as the raw `Authorization` header value. It
  does not prepend `Bearer`.
- Public platform status requests do not include the student's session token.

### Expired session

1. The platform rejects an authenticated request with HTTP 401 and
   `invalidToken: true` when the session has expired or is otherwise invalid.
   Other 401 responses, such as missing roles, are ordinary request failures.
2. The extension removes the stored session only when it still holds the token
   that the platform rejected. This way, a request from before a fresh sign-in
   cannot sign the student out again.
3. The views return to the signed-out setup state. One error message says that
   the sign-in has expired, with a **Sign In** action that starts browser
   sign-in.
4. Parallel requests that fail with the same expired session produce one
   message. The commands that sent the requests do not show a second error.
   This also applies to requests that a running download or submission sends
   after the session was already cleared. Submission stops instead of offering
   to submit an assignment whose content hash is unverified.
5. Unlike **Sign Out**, expiry keeps queued activity log entries, course
   selections, and caches, so they resume after the same student signs in
   again.
6. The extension never reports an expired session as the platform being
   offline, and cached course or submission data does not hide it.

### Account information

- Opening Account while signed out starts the normal sign-in flow instead of
  showing an empty account picker.
- The account identifies the student by email only.
- Course points appear only when a course instance is selected and its points
  can be loaded.
- **Change Assignment Folder** continues into the normal flow for
  [choosing the assignment root](./initial-setup.md).
- Cancelling the account picker has no effect.

### Sign-out

- Signing out is not a destructive cleanup. It does not delete downloaded
  student files, course selections, assignment root selections,
  current-assignment state, or the persisted caches. It only clears the
  in-memory synchronization state for enrolments, course structure, and
  submission history.
- Signing out removes the session immediately.
- The platform stays responsible for authenticating the student and for the
  single-use and expiry behavior of authorization codes.

## Failures and Edge Cases

- If the browser cannot be opened, the attempt ends and the extension reports
  that the platform sign-in page could not be opened.
- If no valid callback arrives within five minutes, the attempt ends and the
  extension asks the student to try again.
- The extension ignores a callback with the wrong state, a stale state, an
  unrelated path, or no pending attempt, and does not exchange its code.
- A matching callback without a code ends the attempt, and the extension
  reports an invalid browser response.
- If the code exchange or session storage fails, the extension shows the error
  and sign-in stays unsuccessful.
- Starting a new sign-in ends the earlier attempt as unsuccessful before the
  new one finishes.
- **Show Current User** and **Sign Out** report that the student is not signed
  in when no valid session exists. Signing out in that state does not clear
  another student's data.
- The account picker hides a failed points request. The email and the account
  actions stay available.
- A valid session can coexist with saved selections and caches from earlier
  use by the same student, since sign-out intentionally preserves those values
  and downloaded files.
- The extension cleans corrupt secret storage the next time it reads the
  session. Therefore, the UI moves to signed out instead of using partial
  identity data.
- Session tokens, authorization codes, PKCE verifiers, student identifiers,
  and student source must never be logged.

## Not Covered

- Collecting a platform password inside the extension.
- Placing a session token in a browser callback or ordinary persisted state.
- Requiring a student's first or last name for extension workflows.
- Revoking or deleting the student's platform account during local sign-out.
- Clearing downloaded work or all reusable per-student state during sign-out.

## Related

- [Initial Setup and Assignment Root](./initial-setup.md) follows sign-in
  when the student has no saved assignment root.
- [Assignment Activity History](./assignment-activity-history.md) is cleared
  for the signing-out student because it can contain source snapshots.
- [Platform Assignment Deep Links](./assignment-deep-links.md) can start
  browser sign-in and resume the linked-assignment flow only after sign-in
  succeeds.
- Sign-in and sign-out trigger the shared UI refresh, so the authentication,
  setup, course, assignment, handout, submission, and local-execution state do
  not keep the previous session's visible state.

## Open Questions

- Automated tests cover the code exchange, session persistence and
  validation, sign-out storage removal, retry-state isolation, reinstall
  cleanup, and the real platform exchange contract. The browser-open failure,
  the five-minute timeout, the missing-code callback, the account picker,
  account points, sign-out activity cleanup, and the full UI transition flows
  do not have focused automated coverage.

## Code

- `src/features/auth/authController.ts`: browser sign-in, callback handling,
  and sign-in messages.
- `src/features/auth/authService.ts`: sign-in, sign-out, and session expiry.
- `src/features/auth/sessionRepository.ts`: session storage and validation.
- `src/features/auth/authRepository.ts`: authorization-code exchange.
- `src/features/account/accountController.ts`: the account picker.
- `src/infrastructure/apiClient.ts`: the `Authorization` header and expired
  session detection.
