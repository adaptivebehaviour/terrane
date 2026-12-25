#!/usr/bin/env node
// create-game's layout check. Run from the project root: `node .claude/skills/create-game/check-layout.mjs`.
//
// Reports what would size or arrange components inside the `Stage` outside the `game` layout system:
// Tailwind responsive and orientation prefixes, `@media` queries, viewport reads in components,
// fixed sizes and positions set on a layout container's children, scrolling, and screens with no
// layout container. Each finding is a line `<file>:<line>: <message>`. Exits 1 when there are findings.
// It has no dependencies, and it reads only the project's own source (`src/` and `collection/src/`,
// or the same under `frontend/` in a composite project).

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const root = process.argv[2] ?? process.cwd();
const halves = [root, join(root, 'frontend')].filter((half) => existsSync(join(half, 'package.json')));
const sourceDirs = halves.flatMap((half) => [join(half, 'src'), join(half, 'collection', 'src')]).filter((dir) => existsSync(dir));
const SKIP = new Set(['node_modules', 'vendor', 'dist', 'build', 'out', '.next', '.vite']);
const CODE = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.html']);

const findings = new Set();
const report = (file, line, message) => findings.add(`${relative(root, file).replaceAll('\\', '/')}:${line}: ${message}`);

function files(dir) {
  const result = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) result.push(...files(path));
    else result.push(path);
  }
  return result;
}

// A Tailwind variant that depends on the viewport or the orientation, at the start of a class name.
const RESPONSIVE = /(^|[\s"'`{(])((?:max-|min-)?(?:sm|md|lg|xl|2xl)|(?:max|min)-\[[^\]\s]+\]|portrait|landscape|@(?:xs|sm|md|lg|xl|[2-7]xl)|@\[[^\]\s]+\]):[!a-z-\[]/g;
const VIEWPORT_READS = [
  [/@media\b/, '`@media` query: use threshold rules on measures instead'],
  [/\bmatchMedia\s*\(/, '`matchMedia`: use threshold rules on measures instead'],
  [/\b(?:innerWidth|innerHeight|outerWidth|outerHeight)\b/, 'reads the window size: use threshold rules on measures instead'],
  [/\buseIsPortrait\b|\bOrientationGate\b/, 'orientation check in a component: leave `direction` unset or use a rule on `offered.aspect`'],
];

function checkCode(file) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((text, index) => {
    for (const match of text.matchAll(RESPONSIVE)) {
      report(file, index + 1, `responsive prefix \`${match[2]}:\`: sizes and arrangements inside the Stage come from the layout system`);
    }
    for (const [pattern, message] of VIEWPORT_READS) {
      if (pattern.test(text)) report(file, index + 1, message);
    }
  });
}

// Sizes and positions a layout container sets on its children itself.
const SIZE_KEYS = new Set([
  'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight', 'flex', 'flexGrow', 'flexShrink', 'flexBasis',
  'position', 'top', 'right', 'bottom', 'left', 'inset', 'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'gridTemplateColumns', 'gridTemplateRows', 'gridColumn', 'gridRow',
]);
// Filling the slot the container gives is allowed.
const ALLOWED_SIZE = new Set(['100%', 'auto']);

function lineOf(lines, id) {
  const index = lines.findIndex((text) => text.includes(`"id"`) && text.includes(`"${id}"`));
  return index + 1 || 1;
}

// A `layout` is a layout container, and so is a `scene` unless its `layout` prop is `false`.
function isLayoutContainer(node) {
  if (!node || typeof node !== 'object') return false;
  return node.factory === 'layout' || (node.factory === 'scene' && node.props?.layout !== false);
}

// A record as it is used: an id names a record in the same file, and `extends` takes the record's
// factory and props (and its items, when the use gives none), through the whole chain.
function resolve(node, records, seen = new Set()) {
  if (typeof node === 'string') {
    return records.has(node) && !seen.has(node) ? resolve(records.get(node), records, new Set([...seen, node])) : undefined;
  }
  if (!node || typeof node !== 'object' || Array.isArray(node)) return node;
  if (typeof node.extends !== 'string' || seen.has(node.extends)) return node;
  const base = resolve(node.extends, records, seen);
  if (!base) return node;
  return {
    ...node,
    factory: node.factory ?? base.factory,
    props: { ...base.props, ...node.props },
    items: Array.isArray(node.items) && node.items.length > 0 ? node.items : base.items,
  };
}

function checkTree(file, node, lines, parent, records, path = new Set()) {
  if (Array.isArray(node)) {
    for (const child of node) checkTree(file, child, lines, parent, records, path);
    return;
  }
  const named = typeof node === 'string' ? node : undefined;
  node = resolve(node, records);
  if (!node || typeof node !== 'object') return;
  if (named !== undefined) {
    if (path.has(named)) return;
    path = new Set([...path, named]);
  }
  const where = lineOf(lines, named ?? node.id);
  const styling = node.props?.styling ?? {};
  for (const [key, value] of Object.entries(styling)) {
    if (/^overflow/.test(key) && /auto|scroll/.test(String(value))) {
      report(file, where, `\`${node.id}\` scrolls (\`${key}: ${value}\`): the page never scrolls; give lower-priority content less room instead`);
    }
    if (isLayoutContainer(parent) && SIZE_KEYS.has(key) && !ALLOWED_SIZE.has(String(value))) {
      report(file, where, `\`${node.id}\` sets \`${key}\` in its styling: its layout container sizes and places it (use share, sizing, min/max props or rules)`);
    }
  }
  if (node.factory === 'proportional-component') {
    report(file, where, `\`${node.id}\` uses \`proportional-component\`, which is now \`layout\` (and a scene is a layout container itself)`);
  }
  const items = Array.isArray(node.items) ? node.items : [];
  for (const item of items) checkTree(file, item, lines, node, records, path);
}

function checkJson(file) {
  const text = readFileSync(file, 'utf8');
  if (!text.includes('"factory"')) return;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return;
  }
  // A `records.json` is a list of records that name one another in `items` by their ids.
  const records = new Map(
    (Array.isArray(data) ? data : []).filter((entry) => entry && typeof entry.id === 'string').map((entry) => [entry.id, entry]),
  );
  checkTree(file, data, text.split(/\r?\n/), undefined, records);
}

if (sourceDirs.length === 0) {
  console.error(`No src/ or collection/src/ folder found under ${root}. Run this from the project root.`);
  process.exit(2);
}
for (const dir of sourceDirs) {
  for (const file of files(dir)) {
    const extension = extname(file);
    if (extension === '.json') checkJson(file);
    else if (CODE.has(extension)) checkCode(file);
  }
}

if (findings.size === 0) {
  console.log('create-game layout check: no findings.');
} else {
  console.log([...findings].join('\n'));
  console.log(`\ncreate-game layout check: ${findings.size} finding(s).`);
  process.exit(1);
}
