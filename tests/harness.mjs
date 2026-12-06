// Minimal fake-DOM harness: runs a page's real inline scripts under node.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeEl(id) {
  return {
    id, tagName: 'DIV', children: [], style: {}, value: '', innerHTML: '', hidden: true,
    _text: '', onclick: null, onchange: null,
    get textContent() { return this._text; },
    set textContent(v) { this._text = String(v); },
    appendChild(c) { this.children.push(c); c.parentNode = this; if (this.value === '' && c.value !== undefined && c.value !== '') this.value = c.value; return c; },
    addEventListener() {}, setAttribute() {},
    _find(pred, out) { if (pred(this)) out.push(this); this.children.forEach(c => c._find && c._find(pred, out)); return out; },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      if (sel === 'optgroup') return this._find(e => e.tagName === 'OPTGROUP', []);
      const m = sel.match(/^option\[value="(.+)"\]$/);
      if (m) return this._find(e => e.tagName === 'OPTION' && e.value === m[1], []);
      return [];
    },
  };
}

// Runs assets scripts (listed) + all inline <script> blocks of the page. Returns element registry.
export function loadPage(file, { assets = [], fetchImpl } = {}) {
  const els = {};
  const document = {
    documentElement: { lang: '', dir: '' },
    getElementById(id) { return els[id] || (els[id] = makeEl(id)); },
    createElement(tag) { const e = makeEl(tag); e.tagName = tag.toUpperCase(); return e; },
    querySelectorAll() { return []; },
  };
  const intervals = [];
  const sandbox = {
    document,
    localStorage: { getItem() { return null; }, setItem() {} },
    setInterval(fn) { intervals.push(fn); return intervals.length; },
    clearInterval() {},
    fetch: fetchImpl || (() => Promise.reject(new Error('no fetch stub'))),
    console,
  };
  const html = fs.readFileSync(path.join(REPO, file), 'utf8');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const code = assets.map(a => fs.readFileSync(path.join(REPO, a), 'utf8')).join('\n') + '\n' + inline.join('\n;\n');
  new Function(...Object.keys(sandbox), code)(...Object.values(sandbox));
  return { els, document, intervals };
}

export const tick = (ms = 20) => new Promise(r => setTimeout(r, ms));

let passed = 0, failed = 0;
export function ok(cond, name, extra) {
  if (cond) { passed++; console.log('  ok -', name); }
  else { failed++; console.error('  FAIL -', name, extra === undefined ? '' : `| got: ${extra}`); }
}
export function eq(got, want, name) { ok(got === want, name, got); }
export function summary(suite) {
  console.log(`${suite}: ${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
