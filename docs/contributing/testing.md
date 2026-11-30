# Testing

The extension has four kinds of tests: Node-only tests, Extension Host tests,
UI tests, and integration tests. They differ in what they start, how long
they take, and what they need. This page explains each kind in that order,
then explains how to tell a real pass from a run that did not test anything.

| Kind | Command | What it starts | When to run it |
| --- | --- | --- | --- |
| Node-only tests | `npm run test:sandbox` | Node.js only | While you work, for fast feedback |
| Extension Host tests | `npm test` | A VS Code window with the extension | Before a pull request |
| UI tests | `npm run test:ui` | A VS Code window driven by ExTester | When you change the UI |
| Integration tests | `./scripts/run-integration-tests.sh` | A VS Code window connected to a local platform | When you change platform communication |

## Node-only tests

Node-only tests are the fastest kind, because they run without VS Code. A test
file belongs here when it does not import the VS Code API. Name such a file
`src/test/<name>.node.test.ts`, so `npm run test:sandbox` finds it.

## Extension Host tests

Extension Host tests run inside a VS Code window, so they can use the VS Code
API. `npm test` runs every `src/test/*.test.ts` file in this window, which
includes the Node-only tests.

## UI tests

UI tests click through views and webviews, which Extension Host tests cannot
do. They use [ExTester](https://github.com/redhat-developer/vscode-extension-tester)
and install a test build into a fresh editor profile under the system temp
directory. Therefore, they never change your own editor. Only the failure
screenshots of the latest run are kept.

The student workflow test covers sign-in, the assignment root, course
selection, download, submission, and grading. It runs against a fake platform
on local port 47123, and `OPENCS_UI_TEST_PLATFORM_PORT` changes the port.
Sign-in uses the real browser flow with a stand-in browser, so no real browser
opens.

CI runs the UI tests on Linux as an advisory job. This means a failure shows
red but does not block merging.
[ADR 0006](../adr/0006-run-extester-ui-tests-as-an-advisory-linux-ci-job.md)
explains why.

## Integration tests

Integration tests run the extension against a real platform on your computer.
They are the only tests that use real platform responses. However, they need
the most setup, so they are opt-in.

1. Start the local platform with the integration-test course, as described in
   [Local Platform](./local-platform.md):

   ```bash
   ./scripts/start-local-platform.sh --with-test-course
   ```

2. Copy `.env.test.example` to `.env.test.local` and fill in the values. Git
   ignores `.env.test.local`, since it holds the test student's password. The
   example file groups the variables by test and explains each group.
3. Run the tests:

   ```bash
   ./scripts/run-integration-tests.sh
   ```

The tests sign in to the platform with the test student's email and password,
then get a session through the same PKCE code exchange that the extension
uses. The test student also needs an active enrolment in the course instance
that the tests use. Without it, the assignment, history, points, and
grading tests do not test anything meaningful.

### Real grader submission

One integration test creates a real submission and waits for the grading
result. It is off by default because it changes data on the local platform.
`AALTO_OPENCS_IDE_TEST_ENABLE_GRADER_SUBMISSION=true` turns it on.

Before you turn it on, check that:

- the platform API and the executor and grader service are healthy;
- the grader image that the assignment needs has been built;
- the test student has the required enrolment;
- the target assignment is available; and
- the grader can send results back to the platform.

A healthy grader endpoint is not enough on its own. For example, the endpoint
reports healthy even when the grader image is missing.

## Telling a real pass from a skipped run

A test command can exit successfully without testing anything. For example,
if `.env.test.local` is incomplete, integration tests skip instead of fail.
Therefore, a run passes only when both of these are true:

- tests actually ran, which the passing count shows; and
- the command exited successfully.

Also check the pending count. Many pending tests usually mean missing
configuration, not a real pass.

### Extension Host start failures

Some failures happen before any test runs, because VS Code itself does not
start. These are environment failures, not test failures, so do not change
application code to hide them.

The first failure is `ENOENT` on macOS. Some downloaded VS Code builds contain
the executable at `Contents/MacOS/Code`, while the test runner starts
`Contents/MacOS/Electron`. When this happens, the Extension Host cannot start.

The second failure is `SIGABRT` on macOS. The Extension Host is a GUI
application, so it needs normal access to the macOS window system. When a
sandboxed or restricted shell blocks that access, the process stops with
`SIGABRT`. Rerun the tests from a normal terminal.

## The pinned VS Code version

`npm test`, the UI tests, and the integration tests all use the VS Code version
in `package.json` under `config.vscodeTestVersion`. This keeps every test run
on the same editor. The version must stay inside the range that ExTester
supports.

Change the version only on purpose, not as part of unrelated work. Before you
change it, check that the downloaded VS Code works with the test runner on
macOS, since the `ENOENT` failure above depends on the build.

## Changing tests

When observable behavior changes, update the tests that describe it, and add
tests for new behavior. Test what a student or another feature can observe,
not internal details. This allows refactoring without rewriting tests.

Do not weaken or delete a test only to make the suite pass. If a test seems
to disagree with the documented behavior, check the documentation, the code,
and the test before you decide which one is wrong.
