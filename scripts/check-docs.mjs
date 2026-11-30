// Checks the tracked Markdown documentation:
// - relative links point to tracked files, and anchors exist;
// - no page mentions an intentionally ignored file that is private;
// - prose uses the project's terms instead of avoided synonyms;
// - the generated reference page matches package.json.
// Pages longer than the line budget produce a warning, not a failure.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { referencePath, renderReference } from './docs-reference.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const lineBudget = 300;

// Ignored paths that docs may mention because contributors need them.
const mentionableIgnoredPaths = new Set([
  'out', 'dist', 'node_modules', '.vscode-test', '.env.test.local', 'release',
  '.DS_Store',
]);

// Terms checked in prose. UI labels in bold and code spans are skipped, and
// matching is case-sensitive so capitalized UI names such as the Exercise
// view are allowed.
const avoidedTerms = [
  [/\bexercises?\b/, 'assignment'],
  [/\bbackends?\b/, 'platform'],
  [/\bplugins?\b/, 'extension'],
  [/\busers?\b/, 'student'],
  [/\brevisions?\b/, 'content hash'],
  [/\binterpreters?\b/, 'Python command'],
  [/\blog ?ins?\b/, 'sign-in'],
  [/\bcourse versions?\b/, 'course instance'],
  [/\baction logs?\b/, 'activity log'],
  [/\b(?:download|local) metadata\b/, 'assignment metadata'],
  [/\bbehaviours?\b/, 'behavior'],
];

// Student-facing or historical pages keep their own wording.
const terminologyExempt = new Set([
  'CHANGELOG.md',
  'README.marketplace.md',
  // Repository automation policy, which uses the general meaning of these words.
  '.github/DEPENDABOT_AUTOMERGE.md',
]);

const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const trackedSet = new Set(tracked);
const pages = tracked.filter((file) => file.endsWith('.md') && existsSync(file));

const errors = [];
const warnings = [];

// Blanks out code and HTML comments but keeps line breaks, so line numbers
// still match the source. An unclosed comment runs to the end of the page.
function stripCode(markdown) {
  const blank = (text) => text.replace(/[^\n]/g, ' ');
  return markdown
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, blank)
    .replace(/<!--[\s\S]*?(?:-->|$(?![\s\S]))/g, blank)
    .replace(/`[^`\n]*`/g, (span) => ' '.repeat(span.length));
}

function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

const anchorCache = new Map();
function anchors(file) {
  if (!anchorCache.has(file)) {
    const seen = new Map();
    const result = new Set();
    for (const line of stripCode(readFileSync(file, 'utf8')).split('\n')) {
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      if (!heading) {
        continue;
      }
      const base = slug(heading[1]);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      result.add(count === 0 ? base : `${base}-${count}`);
    }
    anchorCache.set(file, result);
  }
  return anchorCache.get(file);
}

function isTrackedPath(target) {
  return trackedSet.has(target) ||
    tracked.some((file) => file.startsWith(`${target}/`));
}

function ignoredPrivatePaths() {
  return readFileSync('.gitignore', 'utf8')
    .split('\n')
    .map((line) => line.trim().replace(/\/$/, ''))
    .filter((entry) =>
      entry && !entry.startsWith('#') && !entry.includes('*') &&
      !mentionableIgnoredPaths.has(entry));
}

const privatePatterns = ignoredPrivatePaths().map((entry) => ({
  entry,
  pattern: new RegExp(
    `(^|[^\\w./-])${entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`,
  ),
}));

for (const page of pages) {
  const source = readFileSync(page, 'utf8');
  const lines = source.split('\n');
  const prose = stripCode(source).split('\n');

  if (lines.length > lineBudget && page !== referencePath) {
    warnings.push(
      `${page}: ${lines.length} lines; consider splitting it (budget ${lineBudget}).`,
    );
  }

  lines.forEach((line, index) => {
    const location = `${page}:${index + 1}`;

    for (const { entry, pattern } of privatePatterns) {
      if (pattern.test(line)) {
        errors.push(`${location}: mentions ignored path "${entry}".`);
      }
    }

    for (const match of prose[index].matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|command:)/.test(target)) {
        continue;
      }
      const [filePart, anchor] = target.split('#');
      const resolved = filePart
        ? path.posix.normalize(path.posix.join(path.posix.dirname(page), filePart))
          .replace(/\/$/, '')
        : page;
      if (!isTrackedPath(resolved)) {
        errors.push(`${location}: link target "${target}" is not a tracked file.`);
      } else if (anchor && resolved.endsWith('.md') &&
          !anchors(resolved).has(anchor)) {
        errors.push(`${location}: anchor "#${anchor}" does not exist in ${resolved}.`);
      }
    }

    if (terminologyExempt.has(page)) {
      return;
    }
    const plain = prose[index]
      .replace(/\*\*[^*]+\*\*/g, '')
      .replace(/\]\([^)]*\)/g, ']')
      .replace(/https?:\/\/\S+/g, '');
    for (const [pattern, preferred] of avoidedTerms) {
      const found = plain.match(pattern);
      if (found) {
        errors.push(`${location}: use "${preferred}" instead of "${found[0]}".`);
      }
    }
  });
}

const expectedReference = await renderReference();
if (!existsSync(referencePath) ||
    readFileSync(referencePath, 'utf8') !== expectedReference) {
  errors.push(`${referencePath} is out of date; run npm run docs:reference.`);
}

for (const warning of warnings) {
  console.warn(`warning: ${warning}`);
}
for (const error of errors) {
  console.error(`error: ${error}`);
}
console.log(
  `Checked ${pages.length} pages: ${errors.length} errors, ${warnings.length} warnings.`,
);
process.exitCode = errors.length > 0 ? 1 : 0;
