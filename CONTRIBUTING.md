# Contributing

Please use a pull request, describe the purpose of the change, and include
relevant validation. Follow the development instructions in
[docs/contributing/development.md](docs/contributing/development.md) and the
testing guide in [docs/contributing/testing.md](docs/contributing/testing.md).

## Documentation

Update the documentation in the same pull request as the behavior it
describes. This keeps the pages and the code from drifting apart. Each page
has one purpose, and the purpose decides its folder:

| Page | Folder | Template |
| --- | --- | --- |
| Exact behavior of one feature | `docs/reference/` | [reference](docs/contributing/templates/reference.md) |
| Why something works the way it does | `docs/explanation/` (create it with the first page) | [explanation](docs/contributing/templates/explanation.md) |
| A design decision | `docs/adr/` | [ADR](docs/contributing/templates/adr.md) |
| Building, running, or testing | `docs/contributing/` | — |

Link every new page from [`docs/index.md`](docs/index.md). Aim for pages
under 200 lines, and split a page into a folder with an `index.md` once it
passes 300 lines. Write each fact in one page only and link to it from the
others, since copies drift apart.

`docs/reference/commands-settings-views.md` is generated from
`package.json`. Run `npm run docs:reference` after changing contributed
commands, views, or settings. Also add a line to `CHANGELOG.md` for every
change that students can notice.

`npm run docs:check` runs in CI and fails when:

- a relative link points to a file that is not tracked, or to a missing
  heading;
- a page mentions a private file that `.gitignore` excludes;
- running text uses an avoided term, for example `exercise` instead of
  `assignment` or `backend` instead of `platform`. The full list is in
  `scripts/check-docs.mjs`. UI labels in bold and
  code spans are not checked, so quote labels exactly as the UI shows them;
- the generated reference page does not match `package.json`.

It also warns, without failing, about pages over 300 lines.

## Licensing your contributions

By intentionally submitting an original contribution for inclusion in the
MIT-licensed parts of this project, you license that contribution under the
MIT License provided in [LICENSE](LICENSE).

This applies to every contributor, regardless of role or affiliation, including
maintainers, employees, students, contractors, and external contributors. It
applies to pull requests, direct commits, web editor changes, and contributions
intentionally submitted for inclusion through other channels.

You are responsible for ensuring that you have the right to contribute the
material under MIT. By contributing, you represent that:

- You own the necessary rights or have permission from the relevant rights
  holders to submit the contribution under MIT.
- You have obtained any required employer, client, or other third-party
  authorization.
- Your contribution does not violate confidentiality obligations or other
  restrictions that prevent its inclusion and distribution.
- You have identified any incorporated third-party material, disclosed its
  license, and preserved its required copyright and license notices.

Do not submit material if you cannot make these representations. The same
responsibility applies when you use code-generation or other assistance tools.

## Course content and third-party material

The MIT contribution terms apply only within the scope described in LICENSE.
They do not license excluded course materials (including skill lessons),
assignments, exams, reference solutions, or hidden tests.

Do not introduce course content into MIT-licensed locations. Changes to excluded
content during migration remain subject to the separate course-content
arrangements. Moving, copying, or generating content does not change its license.

Third-party material retains its applicable license. Disclose its source and
license for review; submitting it does not relicense it under MIT.

## Ownership and review

Contributing does not transfer copyright ownership. Contributors and other
applicable rights holders retain ownership while granting the licenses above.

No separate contributor license agreement or Signed-off-by trailer is required.
Maintainers review licensing questions as part of ordinary contribution review.
