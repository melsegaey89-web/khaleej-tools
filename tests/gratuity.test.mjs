// Tests for the end-of-service gratuity calculator.
// Covers the required cases: end before start, empty/negative salary, leap year, under 1 year,
// plus resignation factors, cap, part-time pro-rata, UAE out-of-scope tracks, and that every
// language page's scripts parse (regression: fr/hi/zh/fil shipped broken JS).
import { loadPage, tick, ok, eq, summary, REPO } from './harness.mjs';
import GratuityCore from '../assets/gratuity-core.js';
import fs from 'node:fs';
import path from 'node:path';

// Real shipped country rules, extracted from the Arabic page.
const html = fs.readFileSync(path.join(REPO, 'gratuity/index.html'), 'utf8');
const cSrc = html.match(/const COUNTRIES = (\[[\s\S]*?\n\]);\n/)[1];
const COUNTRIES = new Function('return ' + cSrc)();
const C = id => COUNTRIES.find(c => c.id === id);
const D = s => new Date(s + 'T00:00:00Z');

console.log('GratuityCore with shipped rules');
eq(COUNTRIES.length, 21, 'shipped dataset has 21 countries');

// required: end before start
eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2024-01-01'), end: D('2021-01-01') }).status, 'invalid', 'end before start -> invalid');
eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2024-01-01'), end: D('2024-01-01') }).status, 'invalid', 'end == start -> invalid');
// required: empty / negative salary
eq(GratuityCore.compute({ c: C('AE'), salary: NaN, start: D('2021-01-01'), end: D('2024-01-01') }).status, 'invalid', 'empty salary -> invalid');
eq(GratuityCore.compute({ c: C('AE'), salary: 0, start: D('2021-01-01'), end: D('2024-01-01') }).status, 'invalid', 'zero salary -> invalid');
eq(GratuityCore.compute({ c: C('AE'), salary: -5000, start: D('2021-01-01'), end: D('2024-01-01') }).status, 'invalid', 'negative salary -> invalid (was a bug: computed negative gratuity)');
// required: leap year
{
  const r = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2020-02-29'), end: D('2021-02-28') });
  eq(r.status, 'belowmin', 'leap: 2020-02-29..2021-02-28 is under one year');
  const r2 = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2020-02-29'), end: D('2021-03-01') });
  eq(r2.status, 'ok', 'leap: 2020-02-29..2021-03-01 reaches one year');
  ok(Math.abs(r2.years - 1) < 0.003, 'leap: one year fraction correct', r2.years);
  const r3 = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2023-01-01'), end: D('2024-01-01') });
  eq(r3.years, 1, 'year spanning no Feb 29: exactly 1');
  const r4 = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2024-01-01'), end: D('2025-01-01') });
  eq(r4.years, 1, 'year spanning Feb 29: exactly 1');
}
// required: under 1 year
{
  const r = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2024-01-01'), end: D('2024-04-01') });
  eq(r.status, 'belowmin', 'under 1 year (3 months) -> below minimum');
}
// known-good calculations
eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01') }).amount, 10500, 'AE 3y x 5000 = 10,500 (21d/yr)');
eq(GratuityCore.compute({ c: C('AE'), salary: 10000, start: D('2014-01-01'), end: D('2024-01-01') }).amount, 85000, 'AE 10y x 10000 = 85,000 (21d then 30d)');
eq(GratuityCore.compute({ c: C('AE'), salary: 20000, start: D('1984-01-01'), end: D('2024-01-01') }).amount, 486666.67, 'AE 40y: capped at 2 years total wage (730 days of daily wage)');
{
  // unpaid leave excluded; negative unpaid input clamped to 0 (was a bug: negative added service)
  const a = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), unpaidDays: 0 });
  const b = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), unpaidDays: -30 });
  eq(a.amount, b.amount, 'negative unpaid days clamped to 0');
  const c30 = GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), unpaidDays: 30 });
  ok(c30.amount < a.amount, '30 unpaid days reduce gratuity');
}
{
  // Saudi resignation factors: <2y 0, 2-5y 1/3, 5-10y 2/3, >=10y full
  const sa = y => GratuityCore.compute({ c: C('SA'), salary: 9000, start: D(`${2024 - y}-01-01`), end: D('2024-01-01'), resign: true });
  eq(sa(1).status, 'belowmin', 'SA resign 1y -> below minimum (2y)');
  eq(sa(3).amount, 9000 / 30 * 15 * 3 / 3, 'SA resign 3y -> 1/3 factor');
  eq(sa(7).amount, (5 * 15 + 2 * 30) * 9000 / 30 * (2 / 3), 'SA resign 7y -> 2/3 factor');
  eq(sa(12).amount, (5 * 15 + 7 * 30) * 9000 / 30, 'SA resign 12y -> full');
}
{
  // UAE part-time pro-rata (Cabinet Resolution 1/2022, Art. 30)
  eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), partPct: 50 }).amount, 5250, 'AE part-time 50% halves gratuity');
  eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), partPct: 0 }).status, 'invalid-part', 'part-time 0% rejected');
  eq(GratuityCore.compute({ c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01'), partPct: 150 }).status, 'invalid-part', 'part-time 150% rejected');
}
{
  // UAE out-of-scope tracks
  const base = { c: C('AE'), salary: 5000, start: D('2021-01-01'), end: D('2024-01-01') };
  eq(GratuityCore.compute({ ...base, ae: { employer: 'government', pension: 'expat' } }).reason, 'ae-government', 'UAE government employer -> out of scope');
  eq(GratuityCore.compute({ ...base, ae: { employer: 'difc', pension: 'expat' } }).reason, 'ae-difc', 'DIFC -> out of scope (DEWS)');
  eq(GratuityCore.compute({ ...base, ae: { employer: 'adgm', pension: 'expat' } }).reason, 'ae-adgm', 'ADGM -> out of scope');
  eq(GratuityCore.compute({ ...base, ae: { employer: 'private', pension: 'gpssa' } }).reason, 'ae-pension', 'GPSSA-covered national -> out of scope');
  eq(GratuityCore.compute({ ...base, ae: { employer: 'private', pension: 'expat' } }).status, 'ok', 'private expat -> normal calculation');
}
{
  // Philippines branches
  const ph = { c: C('PH'), salary: 30000, start: D('2020-01-01'), end: D('2024-01-01') };
  eq(GratuityCore.compute({ ...ph, phReason: 'redund' }).amount, 120000, 'PH redundancy 4y -> 1 month/yr');
  eq(GratuityCore.compute({ ...ph, phReason: 'retr' }).amount, 60000, 'PH retrenchment 4y -> 1/2 month/yr');
  eq(GratuityCore.compute({ ...ph, phReason: 'resign' }).status, 'zero', 'PH resignation -> no statutory pay');
  const short = GratuityCore.compute({ c: C('PH'), salary: 30000, start: D('2024-01-01'), end: D('2024-03-01'), phReason: 'redund' });
  eq(short.amount, 30000, 'PH 2 months -> one-month minimum');
}

console.log('root page integration (real shipped page, fake DOM)');
function drive(inputs) {
  const { els, document } = loadPage('gratuity/index.html', { assets: ['assets/gratuity-core.js'] });
  const $ = id => document.getElementById(id);
  $('country').value = inputs.country || 'AE';
  $('salary').value = inputs.salary;
  $('startDate').value = inputs.start;
  $('endDate').value = inputs.end;
  $('unpaid').value = inputs.unpaid || '0';
  $('termType').value = inputs.term || 'employer';
  $('aeEmployer').value = inputs.employer || 'private';
  $('aePension').value = inputs.pension || 'expat';
  $('workType').value = inputs.work || 'full';
  $('ptPct').value = inputs.pct || '50';
  $('calc').onclick();
  return { els, $ };
}
{
  let { $ } = drive({ salary: '5000', start: '2024-01-01', end: '2021-01-01' });
  ok($('breakdown').textContent.includes('أدخل'), 'page: end before start shows input error');
  eq($('amount').textContent, '—', 'page: invalid input shows dash, not 0');
  ({ $ } = drive({ salary: '', start: '2021-01-01', end: '2024-01-01' }));
  ok($('breakdown').textContent.includes('أدخل'), 'page: empty salary shows input error');
  ({ $ } = drive({ salary: '-5000', start: '2021-01-01', end: '2024-01-01' }));
  ok($('breakdown').textContent.includes('أدخل'), 'page: negative salary shows input error');
  ({ $ } = drive({ salary: '5000', start: '2024-01-01', end: '2024-04-01' }));
  ok($('breakdown').textContent.includes('الحد الأدنى'), 'page: under 1 year shows minimum-service message');
  eq($('amount').textContent, '0', 'page: under 1 year amount 0 with explanation');
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01' }));
  eq($('amount').textContent, '10,500 درهم', 'page: AE 3y x 5000 renders 10,500 درهم', $('amount').textContent);
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01', employer: 'difc' }));
  eq($('amount').textContent, '—', 'page: DIFC shows dash');
  ok($('breakdown').textContent.includes('DEWS'), 'page: DIFC warning explains DEWS');
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01', employer: 'government' }));
  ok($('breakdown').textContent.includes('gpssa.gov.ae'), 'page: government warning points to GPSSA');
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01', pension: 'gpssa' }));
  ok($('breakdown').textContent.includes('57/2023'), 'page: pension-covered warning cites pension law');
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01', employer: 'adgm' }));
  ok($('breakdown').textContent.includes('ADGM'), 'page: ADGM warning');
  ({ $ } = drive({ salary: '5000', start: '2021-01-01', end: '2024-01-01', work: 'part', pct: '50' }));
  eq($('amount').textContent, '5,250 درهم', 'page: AE part-time 50% renders 5,250 درهم', $('amount').textContent);
  ok($('breakdown').textContent.includes('الدوام الجزئي'), 'page: part-time factor line shown');
}

console.log('all language pages parse, include core, and have the UAE block');
for (const f of ['gratuity', 'en/gratuity', 'ur/gratuity', 'fr/gratuity', 'hi/gratuity', 'zh/gratuity', 'fil/gratuity']) {
  const s = fs.readFileSync(path.join(REPO, f, 'index.html'), 'utf8');
  ok(s.includes('/assets/gratuity-core.js'), `${f}: includes gratuity-core`);
  ok(s.includes('id="aeWrap"'), `${f}: has UAE questions block`);
  const inline = [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  let parses = true;
  for (const sc of inline) { try { new Function(sc); } catch (e) { parses = false; console.error('   ', f, e.message); } }
  ok(parses, `${f}: all inline scripts parse (fr/hi/zh/fil shipped broken before this fix)`);
  ok(!s.includes('&amp;&amp;'), `${f}: no HTML entities inside JS`);
}

summary('gratuity');
