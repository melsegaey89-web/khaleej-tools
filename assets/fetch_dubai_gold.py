import re, json, sys, datetime, urllib.request
req = urllib.request.Request('https://dubaicityofgold.com/', headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'Referer': 'https://www.google.com/'})
html = urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'replace')
i = html.find('Suggested Retail')
if i < 0:
    sys.exit('marker not found')
txt = re.sub(r'<[^>]+>', ' ', html[i:i + 6000])
txt = re.sub(r'\s+', ' ', txt)
m = re.findall(r'(\d\d)K Gold AED ([\d,]+\.\d\d)', txt)
rates = {}
for k, v in m:
    rates.setdefault(int(k), float(v.replace(',', '')))
d = re.search(r'([A-Z][a-z]{2} \d\d, \d{4})', txt)
ok = set(rates) == {24, 22, 21, 18, 14} and rates[24] > rates[22] > rates[21] > rates[18] > rates[14] and 50 < rates[14] and rates[24] < 5000
if not ok or not d:
    sys.exit('parse failed: %r %r' % (rates, d and d.group(1)))
out = {'source': 'Dubai Jewellery Group', 'source_url': 'https://dubaicityofgold.com/', 'unit': 'AED per gram', 'kind': 'suggested retail (sell) price, jewellery', 'rate_date': d.group(1), 'rates': rates}
try:
    old = json.load(open('assets/dubai-gold.json'))
except Exception:
    old = {}
same = all(old.get(k) == out[k] for k in ('rate_date', 'rates'))
out['fetched_at'] = old['fetched_at'] if same and 'fetched_at' in old else datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
json.dump(out, open('assets/dubai-gold.json', 'w'), indent=1)
print('ok', rates, d.group(1))
