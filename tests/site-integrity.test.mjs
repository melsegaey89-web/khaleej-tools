// Site-wide integrity tests: links, sitemaps, search index, density math, JSON-LD, a11y basics.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; } else { fail++; console.log('FAIL:', name); } };
const LANGS = ['en', 'ur', 'fil', 'hi', 'fr', 'zh'];
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.git') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const htmls = walk(REPO).filter(f => f.endsWith('index.html'));
const exists = new Set(walk(REPO).map(f => '/' + path.relative(REPO, f).split(path.sep).join('/')));
const pageExists = u => {
  u = decodeURIComponent(u.split('#')[0].split('?')[0]);
  if (!u.startsWith('/')) return true;
  if (exists.has(u)) return true;
  if (u.endsWith('/')) return exists.has(u + 'index.html');
  return exists.has(u + '/index.html') || exists.has(u);
};
// 1. internal links
let broken = 0;
for (const f of htmls) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(?:href|action)="(\/[^"]*)"/g)) if (!pageExists(m[1])) { broken++; if (broken < 4) console.log('broken link', m[1], 'in', f); }
}
ok(broken === 0, 'internal links resolve (' + broken + ' broken)');
// 2. sitemaps
const smIndex = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
const subs = [...smIndex.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
let smUrls = 0, smBad = 0, smEmpty = 0;
for (const s of subs) {
  const f = path.join(REPO, s.replace(/^https?:\/\/(www\.)?itsworldly\.com\//, ''));
  const urls = [...fs.readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  if (!urls.length) { smEmpty++; console.log('empty sitemap', f); }
  smUrls += urls.length;
  for (const u of urls) {
    const rel = u.replace(/^https?:\/\/(www\.)?itsworldly\.com/, '');
    if (!pageExists(rel)) { smBad++; if (smBad < 4) console.log('sitemap url missing:', u); }
  }
}
ok(smEmpty === 0, 'no empty sub-sitemaps');
ok(smBad === 0, 'all ' + smUrls + ' sitemap urls resolve (' + smBad + ' bad)');
// 3. search index
for (const pre of ['', ...LANGS.map(l => l + '/')]) {
  const t = fs.readFileSync(path.join(REPO, pre + 'search/index.html'), 'utf8');
  const arr = JSON.parse(t.match(/window\.WIDX=(\[[\s\S]*?\]);/)[1]);
  ok(arr.length >= 163, pre + 'search index has ' + arr.length + ' entries');
  const bad = arr.filter(e => !pageExists(e.u.replace(/^https?:\/\/(www\.)?itsworldly\.com/, '')));
  ok(bad.length === 0, pre + 'search index urls resolve');
}
// 4. density math on all country profiles
const wdSrc = fs.readFileSync(path.join(REPO, 'countries/index.html'), 'utf8');
const WD = JSON.parse(wdSrc.match(/WD=(\{[\s\S]*?\});/)[1]);
let dBad = 0, dN = 0;
const num = s => parseFloat(s.replace(/,/g, ''));
for (const pre of ['', ...LANGS.map(l => l + '/')]) {
  for (const slug of Object.keys(WD)) {
    const t = fs.readFileSync(path.join(REPO, pre + 'countries/' + slug + '/index.html'), 'utf8');
    const pop = t.match(/<div class="stat"><b>([\d,.]+)<\/b><span>[^<]*2024[^<]*<\/span>/);
    const area = t.match(/data-facts="2"><b>([\d,.]+)<\/b>/);
    const dens = t.match(/<div class="stat"><b>([\d,.]+)<\/b><span>(الكثافة السكانية|Population density|کثافتِ آبادی|Densidad ng populasyon|जनसंख्या घनत्व|Densité de population|人口密度)/);
    dN++;
    if (!pop || !area || !dens) { dBad++; console.log('missing fields', pre, slug); continue; }
    const expect = (num(pop[1]) / num(area[1])).toFixed(1);
    if (num(dens[1]).toFixed(1) !== expect) { dBad++; console.log('density mismatch', pre, slug, dens[1], '!=', expect); }
  }
}
ok(dBad === 0, 'density math consistent in all ' + dN + ' profiles');
// 5. JSON-LD on profiles and fuel pages
let ldBad = 0, ldN = 0;
for (const f of htmls) {
  const rel = path.relative(REPO, f).split(path.sep).join('/');
  if (!/^(|en\/|ur\/|fil\/|hi\/|fr\/|zh\/)(countries|fuel-prices)\//.test(rel)) continue;
  const t = fs.readFileSync(f, 'utf8');
  ldN++;
  const m = t.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) { ldBad++; continue; }
  try { JSON.parse(m[1]); } catch { ldBad++; }
}
ok(ldBad === 0, 'JSON-LD present+parses on ' + ldN + ' data pages');
// 6. viewport + lang on real pages
let vpBad = 0;
for (const f of htmls) {
  const t = fs.readFileSync(f, 'utf8');
  if (t.includes('http-equiv="refresh"')) continue;
  if (f.endsWith('assets/index.html')) continue;
  if (!t.includes('name="viewport"') || !t.includes('<html lang=')) { vpBad++; console.log('a11y meta missing:', f); }
}
ok(vpBad === 0, 'viewport+lang on all real pages');
// 6b. no blank pages
let blank = 0;
for (const f of htmls) {
  if (f.endsWith('assets/index.html')) continue;
  if (fs.readFileSync(f, 'utf8').trim().length < 200) { blank++; console.log('blank page:', f); }
}
ok(blank === 0, 'no blank pages');
// 7. search normalization present
const cjs = fs.readFileSync(path.join(REPO, 'assets/countries.js'), 'utf8');
ok(cjs.includes('function wnorm'), 'search normalization (wnorm) in countries.js');
console.log(fail ? `\n${fail} FAILURES, ${pass} passed` : `ALL ${pass} CHECKS PASSED`);
process.exit(fail ? 1 : 0);
