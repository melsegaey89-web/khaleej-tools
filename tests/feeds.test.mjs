// Tests for the live price feeds (gold + crypto pages) and FeedCore.
// Covers: provider down, empty/invalid payload, unsupported currency, and that 0 is never displayed.
import { loadPage, tick, ok, eq, summary, REPO } from './harness.mjs';
import FeedCore from '../assets/feed-core.js';
import fs from 'node:fs';
import path from 'node:path';

console.log('FeedCore unit tests');
ok(!FeedCore.validPrice(0), 'validPrice(0) is false');
ok(!FeedCore.validPrice(null), 'validPrice(null) is false');
ok(!FeedCore.validPrice(''), 'validPrice("") is false');
ok(!FeedCore.validPrice('abc'), 'validPrice("abc") is false');
ok(!FeedCore.validPrice(-5), 'validPrice(-5) is false');
ok(FeedCore.validPrice(0.5), 'validPrice(0.5) is true');
eq(FeedCore.fxRate({ AED: 3.6725 }, 'XXX'), null, 'fxRate: unknown currency -> null (unsupported, handled)');
eq(FeedCore.fxRate(null, 'AED'), null, 'fxRate: missing rates object -> null');
eq(FeedCore.fxRate({ AED: 0 }, 'AED'), null, 'fxRate: zero rate -> null');
eq(FeedCore.fxRate({ AED: 3.6725 }, 'AED'), 3.6725, 'fxRate: normal rate');
eq(FeedCore.goldPayload({ price: 0 }, { rates: { USD: 1 } }), null, 'goldPayload: price 0 rejected');
eq(FeedCore.goldPayload({}, { rates: { USD: 1 } }), null, 'goldPayload: empty provider object rejected');
eq(FeedCore.goldPayload({ price: 4100 }, {}), null, 'goldPayload: empty fx object rejected');
eq(FeedCore.goldPayload({ price: 4100 }, { rates: { USD: 1 } }).price, 4100, 'goldPayload: valid payload');
eq(FeedCore.priceText(null), '—', 'priceText(null) shows dash, never 0');
eq(FeedCore.priceText(0), '—', 'priceText(0) shows dash, never 0');

const GOLD_OK = {
  'api.gold-api.com': { price: 4150.25, updatedAt: '2026-12-06T00:00:00Z' },
  'open.er-api.com': { result: 'success', rates: { USD: 1, AED: 3.6725, EGP: 53.9 } },
};
const fetchWith = table => url => {
  for (const k of Object.keys(table)) if (String(url).includes(k)) {
    const v = table[k];
    if (v && v.__fail) return Promise.reject(new Error('network down'));
    return Promise.resolve({ ok: true, json: async () => v });
  }
  return Promise.reject(new Error('unexpected url ' + url));
};

console.log('gold page integration (root Arabic page, real shipped scripts)');
{
  // provider returns empty object -> must show an error, never a 0 row
  const { els } = loadPage('gold/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith({ 'api.gold-api.com': {}, 'open.er-api.com': GOLD_OK['open.er-api.com'] }) });
  await tick();
  eq((els.times || { innerHTML: '' }).innerHTML, '', 'gold: empty provider payload renders no rows');
  ok(els.err.innerHTML.includes('تعذر'), 'gold: empty provider payload shows error');
}
{
  // provider down -> error, no rows
  const { els } = loadPage('gold/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith({ 'api.gold-api.com': { __fail: true }, 'open.er-api.com': GOLD_OK['open.er-api.com'] }) });
  await tick();
  eq((els.times || { innerHTML: '' }).innerHTML, '', 'gold: provider down renders no rows');
  ok(els.err.innerHTML.includes('تعذر'), 'gold: provider down shows error');
}
{
  // valid payload -> 5 karat rows, none is 0
  const { els } = loadPage('gold/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith(GOLD_OK) });
  await tick();
  const rows = els.times.innerHTML.split('<tr>').length - 1;
  eq(rows, 5, 'gold: valid payload renders 5 karat rows');
  ok(!els.times.innerHTML.includes('>0<') && !els.times.innerHTML.includes(' 0 '), 'gold: no zero cells with valid payload');
  // unsupported currency -> explicit message, not a USD price mislabeled
  els.currency.value = 'XXX';
  els.currency.onchange();
  eq(els.times.innerHTML, '', 'gold: unsupported currency clears rows');
  ok(els.err.textContent.includes('مزود أسعار الصرف'), 'gold: unsupported currency shows explicit message');
  // supported currency converts: 4150.25/31.1035*3.6725 = 489.93 for 24K
  els.currency.value = 'AED';
  els.currency.onchange();
  ok(els.times.innerHTML.includes('490.03'), 'gold: AED conversion correct', els.times.innerHTML.slice(0, 120));
}
{
  // price exactly 0 from provider -> rejected, error shown
  const { els } = loadPage('gold/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith({ 'api.gold-api.com': { price: 0 }, 'open.er-api.com': GOLD_OK['open.er-api.com'] }) });
  await tick();
  eq((els.times || { innerHTML: '' }).innerHTML, '', 'gold: price 0 renders no rows');
  ok(els.err.innerHTML.includes('تعذر'), 'gold: price 0 shows error');
}

const CG_OK = [{
  name: 'Bitcoin', symbol: 'btc', current_price: 91234.56, price_change_percentage_24h: 1.5,
}, {
  name: 'Broken', symbol: 'brk', current_price: null, price_change_percentage_24h: null,
}];
const CP_OK = [{ name: 'Bitcoin', symbol: 'btc', quotes: { USD: { price: 91234.56, percent_change_24h: 1.5 } } }];

console.log('crypto page integration (root Arabic page, real shipped scripts)');
{
  // null price from provider -> dash, never 0
  const { els } = loadPage('crypto/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith({ 'api.coingecko.com': CG_OK }) });
  await tick();
  ok(els.times.innerHTML.includes('91,234.56'), 'crypto: valid price rendered');
  ok(els.times.innerHTML.includes('>—<'), 'crypto: null price renders as dash');
  ok(!els.times.innerHTML.includes('>0<'), 'crypto: no zero price cell');
}
{
  // both providers down -> error message
  const { els } = loadPage('crypto/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith({ 'api.coingecko.com': { __fail: true }, 'api.coinpaprika.com': { __fail: true } }) });
  await tick();
  ok(els.err.innerHTML.includes('تعذر'), 'crypto: all providers down shows error');
  eq(els.times.innerHTML, '', 'crypto: all providers down renders no rows');
}
{
  // coingecko down -> paprika fallback converts via FX; unsupported FX currency -> error
  const table = { 'api.coingecko.com': { __fail: true }, 'api.coinpaprika.com': CP_OK, 'open.er-api.com': { rates: { USD: 1, AED: 3.6725 } } };
  const { els } = loadPage('crypto/index.html', { assets: ['assets/feed-core.js'], fetchImpl: fetchWith(table) });
  await tick();
  ok(els.times.innerHTML.includes('91,234.56'), 'crypto: paprika fallback renders (usd)');
  els.currency.value = 'xxx'; // not in er-api rates
  els.currency.onchange();
  await tick();
  // refresh failure must not wipe good rows or replace them with zeros: old data stays
  ok(els.times.innerHTML.includes('91,234.56'), 'crypto: unsupported currency keeps last good rows, never zeros');
  ok(!els.times.innerHTML.includes('>0<'), 'crypto: no zero price cell after failed refresh');
}

console.log('all language variants parse and include feed-core');
for (const f of ['gold', 'en/gold', 'ur/gold', 'fr/gold', 'hi/gold', 'zh/gold', 'fil/gold',
                 'crypto', 'en/crypto', 'ur/crypto', 'fr/crypto', 'hi/crypto', 'zh/crypto', 'fil/crypto']) {
  const s = fs.readFileSync(path.join(REPO, f, 'index.html'), 'utf8');
  ok(s.includes('/assets/feed-core.js'), `${f}: includes feed-core`);
  const inline = [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  let parses = true;
  for (const sc of inline) { try { new Function(sc); } catch { parses = false; } }
  ok(parses, `${f}: all inline scripts parse`);
}

summary('feeds');
