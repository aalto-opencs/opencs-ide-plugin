# Writing Documentation

This page explains where each page belongs, how long a page can be, which
terms to use, and how to write. Student guides are not part of this
repository. Students use the
[OpenCS IDE extension guide](https://opencs.aalto.fi/en/information/opencs-ide-extension)
on the OpenCS website, so the pages here are for people who build and maintain
the extension.

## Where a page belongs

Each page has one type, and the type decides its folder and its template. This
helps readers because each kind of question always has the same kind of page.

| Reader question | Page type | Folder | Template |
| --- | --- | --- | --- |
| "What exactly does this feature do?" | Reference | `docs/features/` | [reference.md](./templates/reference.md) |
| "Why does it work this way?" | Explanation | `docs/explanation/` (create it with the first page) | [explanation.md](./templates/explanation.md) |
| "What did we decide, and why?" | Decision record | `docs/adr/` | [adr.md](./templates/adr.md) |
| "How do I build, run, or test this?" | How-to | `docs/contributing/` | — |
| "What does this term mean?" | Glossary | [`CONTEXT.md`](../../CONTEXT.md) | — |

Link every new page from [`docs/index.md`](../index.md) or from the index of
its folder. Otherwise readers cannot find it.

## How long a page can be

A page should answer one question. Therefore, when a page starts to answer two
questions, split it into two pages.

- Aim for under 200 lines. When a page grows past 300 lines, turn it into a
  folder with an `index.md` and one page for each subtopic.
- Write each fact in one page only, and link to that page from the others.
  For example, polling timings belong in the synchronization page, while the
  submission page links to them. This helps because copies drift apart.
- Keep an index page to one sentence for each child page.

## Terminology

Use the terms defined in [`CONTEXT.md`](../../CONTEXT.md), and do not use the
synonyms it lists under _Avoid_. The main reason is that a reader who sees two
words assumes two concepts. For example, if one page says "backend" and
another says "platform", a reader may think they are different systems.

The terms that are most often mixed up are:

| Use | Do not use |
| --- | --- |
| assignment | exercise |
| course instance | course version, version |
| assignment root (the folder the student chooses) | download folder |
| assignment folder (one downloaded assignment) | exercise folder |
| the platform | the backend, the server |
| the extension | the plugin, the IDE |
| the editor (VS Code or VSCodium) | the IDE, the host |
| student | user |
| activity log | IDE action log, action log |
| content hash | revision, content version |

These rules apply to running text. However, UI labels must match the UI
exactly, even when they use another word. For example, write
**Submit Current Exercise** and **Select Course and Version** as they appear.

## Writing style

Write in simple, natural, direct, and precise English. The tone is
professional, but not formal.

- Use simple words when possible, and technical terms when necessary.
- Use one term for one concept. Do not switch to a synonym to avoid
  repetition, because repeated words and sentence structures make similar
  concepts easier to compare.
- Start with the main idea. Then explain what it is, how it works, why it
  works, and what it means for the reader.
- When a page covers several concepts or approaches, introduce them together
  first. Then explain them in the same order.
- Make each sentence build on the previous sentence, and each paragraph build
  on the previous paragraph. Sections should also follow from each other.
- Use familiar linking words such as since, because, however, while, also,
  therefore, and for example.
- Prefer sentence structures such as "The first approach is...", "The main
  benefit is that...", "The main drawback is that...", "This helps...",
  "This allows...", and "For example, if...".
- Keep wording minimal but complete. Remove filler, but keep reasoning,
  evidence, limitations, and intermediate steps.
- Avoid unnecessary introductions and conclusions, exaggerated claims,
  artificial contrasts, and complicated vocabulary.

Formatting follows the same goal of easy reading:

- Write UI labels in bold, exactly as the UI shows them.
- Write commands, settings, file names, and identifiers in code format.
- Use a table for numbers, timings, and lists of options.
- Show a working example whenever a reader has to type something.
- Link only to tracked files. `AGENTS.md` and `docs/agents/` are not tracked,
  so public pages must not link to them.

## Keeping pages current

A page is only useful while it matches the code. Therefore:

- Update the reference page in the same pull request as the behavior change.
- Add a line to `CHANGELOG.md` for every change that students can notice.
- When the code and a page disagree, the code is the source of truth. Fix the
  page, or record the conflict under **Open Questions** when the code looks
  wrong.
