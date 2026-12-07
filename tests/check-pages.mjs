import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['index.html', 'FCLE_Study_Tool.html', 'FCLE_Flashcards.html', 'FCLE_Timeline.html'];
const pages = new Map(files.map(file => [file, readFileSync(new URL('../' + file, import.meta.url), 'utf8')]));

for (const [file, html] of pages) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length, `${file}: expected an inline script`);
  for (const [, source] of scripts) new Script(source, { filename: file });
  console.log(`${file}: JavaScript syntax OK`);
}

// Optional comparison keeps a layout-only review separate from study-content edits.
const args = process.argv.slice(2);
if (args.length) {
  assert.equal(args.length, 2, 'Usage: node tests/check-pages.mjs [--compare-to REF]');
  assert.equal(args[0], '--compare-to');
  const ref = args[1];
  assert.ok(!ref.startsWith('-'), 'Expected a Git reference');
  const blocks = [
    ['FCLE_Study_Tool.html', 'const EXTRA =', 'function loadTopicProgress'],
    ['FCLE_Study_Tool.html', 'const FINALS =', 'function openModal'],
    ['FCLE_Flashcards.html', 'const SOURCE_CARDS =', 'const CARDS ='],
    ['FCLE_Timeline.html', 'const EVENTS =', 'function studyHref'],
  ];
  for (const [file, start, end] of blocks) {
    const before = execFileSync('git', ['show', `${ref}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 5_000_000 });
    const extract = html => {
      const from = html.indexOf(start);
      const to = html.indexOf(end, from);
      assert.ok(from >= 0 && to > from, `${file}: content boundaries not found`);
      return html.slice(from, to);
    };
    assert.equal(extract(pages.get(file)), extract(before), `${file}: study content changed in ${start}`);
    console.log(`${file}: ${start} content unchanged from ${ref}`);
  }
}
