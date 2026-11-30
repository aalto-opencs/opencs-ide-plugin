# Local Platform

A local platform lets you run the extension and the integration tests without
the production platform. It runs IntroCS, the OpenCS platform, together with
the executor and grader service in Docker. This page explains what the local
platform needs, how to start it, how to check that it is ready, and how to
stop it.

## What it needs

The local platform needs three things:

- Docker with Compose v2.
- A checkout of the IntroCS repository. Set `AALTO_OPENCS_INTROCS_DIR` to its
  path if the start script does not find it.
- A checkout of the `executor-and-grader` repository next to the IntroCS
  checkout, so that `../executor-and-grader` from IntroCS points to it.

Node.js is also needed for `--with-test-course`, as described below.

## Start the platform

Run the start script from this repository:

```bash
./scripts/start-local-platform.sh
```

The script starts the platform in the foreground. Add `--detach` (or `-d`) to
start it in the background. Run `./scripts/start-local-platform.sh --help` for
all options.

Every start deletes the local database and creates a new one. This keeps each
start predictable. However, it also means that local submissions and other
platform data do not survive a restart.

After the platform API is ready, the script creates the IntroCS demo
accounts with `scripts/add-demo-users.sh` from IntroCS. Lines that it prints during this
step start with `[setup]`.

The platform then runs on these addresses:

| Service | Address |
| --- | --- |
| Website | `http://localhost:7799` |
| API | `http://localhost:8842/api` |
| Executor and grader service | `http://localhost:9080/docker-exec-api` |

To connect the extension to it, use the settings described in
[Development](./development.md#settings).

## Add the integration-test course

The integration tests use a dedicated test course. Start the platform with
`--with-test-course` to include it:

```bash
./scripts/start-local-platform.sh --with-test-course
```

This option adds three steps. First, it adds the
`docker-compose.with-test-course.yml` overlay from the IntroCS checkout.
Second, it reads the platform's active courses with Node.js and adds
`test-course` to them. Third, after the demo accounts exist, it runs
`scripts/configure-test-course-for-ide.sh` from IntroCS. That script makes the
loaded courses available in the extension and enrols both demo accounts in
every course instance. To enrol other local students, run it again with their email
addresses as arguments.

## Build grader images

The grader runs each submission in the Docker image that the assignment names
as its grader image. Therefore, build that image before you test a real
submission. The images are built from the `docker-graders` repository:

```bash
cd docker-graders
./<grader-name>/build.sh
```

The assignment's metadata on the platform names the grader. A healthy executor
service does not mean that the image exists, so check the image separately.

## Check that it is ready

Check both services before you run integration tests:

```bash
curl --fail http://localhost:8842/api/status
curl --fail http://localhost:9080/docker-exec-api/api/health
```

These checks show that the services respond. However, a complete submission
also needs an enrolment, an available assignment, the right grader image, and
working result callbacks.
[Testing](./testing.md#real-grader-submission) lists them.

## Stop the platform

Stop the platform with the same Compose files that started it. For example, if
you started it with the test course, run this from the IntroCS checkout:

```bash
docker compose \
  -f docker-compose-with-executor.yml \
  -f docker-compose.with-test-course.yml \
  down
```

Do not add `-v` for an ordinary stop, because it also removes the persisted
Docker volumes.
