/**
 * Every `Rules.fn(` a script calls on an imported rules object must be a function that object has. ESLint cannot see a missing member, and a
 * flow that swallows its errors hides one: the astral barrier window called `AB.warnText`, which was exported but not on the object, so no
 * crossing ever warned (found live 2026-12-25). Modules that need Foundry's own classes to load are skipped as targets, never as callers.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'module-calls';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export async function run(t) {
  installGlobals();
  installGame({ sr3e: {} });
  const files = [];
  const walk = d => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.m?js$/.test(e.name)) files.push(p); } };
  walk('scripts');
  const mods = new Map();
  const load = async file => { if (!mods.has(file)) mods.set(file, await import(pathToFileURL(file)).catch(() => null)); return mods.get(file); };
  let calls = 0; const missing = [];
  for (const file of files) {
    const src = readSource(file);
    for (const m of src.matchAll(/import\s*(?:\*\s*as\s+(\w+)|\{([^}]*)\})\s*from\s*'(\.[^']+)'/g)) {
      const mod = await load(path.resolve(ROOT, path.dirname(file), m[3]));
      if (!mod) continue;
      const names = m[1] ? [[m[1], mod]] : m[2].split(',').map(x => x.trim()).filter(Boolean).map(x => { const [a, b] = x.split(/\s+as\s+/); return [b ?? a, mod[a]]; });
      for (const [local, obj] of names) {
        if (!obj || (typeof obj !== 'object' && !/^class/.test(String(obj)))) continue;
        for (const c of src.matchAll(new RegExp(`(?<![\\w.$])${local}\\.(\\w+)\\(`, 'g'))) {
          calls++;
          if (typeof obj[c[1]] !== 'function') missing.push(`${file}:${src.slice(0, c.index).split('\n').length} ${local}.${c[1]}`);
        }
      }
    }
  }
  t.eq('no script calls a function its rules object lacks', missing, []);
  t.ok(`the sweep really read the calls (${calls})`, calls > 2500);
}
