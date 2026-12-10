import re, os, html
os.chdir(os.environ.get("GITHUB_WORKSPACE", "/tmp/kt"))
LANGS = ("ur", "fil", "zh", "hi", "fr")
KEEP = {"", "home", "about", "contact", "privacy", "terms", "disclaimer", "services", "noon", "sigo-studio",
  "trademark-services", "care-plans", "prayer", "gold", "crypto", "search", "compare", "explorer",
  "site-map", "site-monitoring", "games", "directory", "apps", "cv", "courses", "wateen", "gratuity",
  "social-media", "tender-alerts", "secret-code", "alley-detective", "perfume-tycoon", "hype-restaurant",
  "podcast-ai-guests", "podcast-ai-guests-2", "podcast-ai-guests-3", "assets", "tests"}
NOIDX = '<meta name="robots" content="noindex,follow">'
AD = re.compile(r'<script async src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js\?client=ca-pub-8085205781930266" crossorigin="anonymous"></script>\s*')
def words(h):
 b = re.sub(r'<(script|style|nav|header|footer)[\s\S]*?</\1>', '', h)
 return len(html.unescape(re.sub(r'<[^>]+>', ' ', b)).split())
done = set(); stats = {"lang": 0, "thin": 0}
for d, dirs, fs in os.walk("."):
 if d.startswith("./.git") or d.startswith("./tests"):
  continue
 for f in fs:
  if f != "index.html":
   continue
  p = os.path.join(d, f)
  t = open(p, encoding="utf-8", errors="surrogateescape").read()
  if 'http-equiv="refresh"' in t or re.search(r'<meta[^>]+name="robots"[^>]+noindex', t, re.I):
   continue
  parts = [x for x in p[2:].split("/")][:-1]
  lang = parts[0] if parts and parts[0] in LANGS + ("en",) else None
  sec = parts[1] if lang and len(parts) > 1 else (parts[0] if parts and not lang else "")
  kind = None
  if lang in LANGS:
   kind = "lang"
  elif sec not in KEEP and not (lang is None and parts == []) and words(t) < 200:
   kind = "thin"
  if not kind:
   continue
  t2 = AD.sub("", t)
  t2 = t2.replace("</title>", "</title>\n" + NOIDX, 1) if "</title>" in t2 else t2.replace("<head>", "<head>\n" + NOIDX, 1)
  if NOIDX not in t2:
   continue
  open(p, "w", encoding="utf-8", errors="surrogateescape").write(t2)
  done.add("https://itsworldly.com/" + "/".join(parts) + ("/" if parts else ""))
  stats[kind] += 1
# sitemaps
removed = 0
for n in os.listdir("."):
 if re.fullmatch(r"sitemap-\d+\.xml", n):
  s = open(n, encoding="utf-8").read()
  def drop(m):
   global removed
   loc = re.search(r"<loc>([^<]*)</loc>", m.group(0)).group(1).strip()
   if loc in done or loc.rstrip("/") + "/" in done:
    removed += 1
    return ""
   return m.group(0)
  s2 = re.sub(r"<url>[\s\S]*?</url>\s*", drop, s)
  def dl(m):
   h = m.group(1)
   return "" if (h in done or h.rstrip("/") + "/" in done) else m.group(0)
  s2 = re.sub(r'<xhtml:link [^>]*href="([^"]*)"[^>]*/>\s*', dl, s2)
  if s2 != s:
   open(n, "w", encoding="utf-8").write(s2)
for n in sorted(os.listdir(".")):
 if re.fullmatch(r"sitemap-\d+\.xml", n) and "<loc>" not in open(n, encoding="utf-8").read():
  os.remove(n)
  idx = open("sitemap.xml", encoding="utf-8").read()
  idx = re.sub(r"<sitemap><loc>https://itsworldly\.com/" + re.escape(n) + r"</loc></sitemap>\s*", "", idx)
  open("sitemap.xml", "w", encoding="utf-8").write(idx)
  print("removed empty", n)
print(stats, "sitemap entries removed:", removed)
