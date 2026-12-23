"""トップの TOOLS（index.html）を正として、
1) トップの「一覧で見る」の中身（#lbody）を静的なHTMLで書き出す（検索エンジンが読める）
2) 各ツールページの「同じ星座のツール」（section.related）を作り直す
新しいツールを TOOLS に足したら `python3 scripts/build_links.py` を実行して push する。"""
import re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
top = (ROOT / "index.html").read_text()
groups = re.findall(r'\{id:"(\w+)",\s*name:"([^"]+)"', top)
gname = dict(groups)
tools = []
for m in re.finditer(r'\{g:"(\w+)",[^\n]*?n:"([^"]+)",\s*d:"([^"]+)",\s*u:"([^"]+)"', top):
    tools.append(dict(g=m.group(1), n=m.group(2), d=m.group(3), u=m.group(4)))
assert len(tools) >= 20, len(tools)
e = html.escape

# 1) トップの一覧
def top_href(u): return u if u.startswith("http") else u.lstrip("/")
rows = []
for gid, gn in groups:
    rows.append(f'<h3>{e(gn)}</h3>')
    for t in [t for t in tools if t["g"] == gid]:
        ext = ' target="_blank" rel="noopener"' if t["u"].startswith("http") else ""
        rows.append(f'<a href="{e(top_href(t["u"]))}"{ext}><b>{e(t["n"])}</b><small>{e(t["d"])}</small></a>')
block = "<!--LIST-->" + "".join(rows) + "<!--/LIST-->"
if "<!--LIST-->" in top:
    top = re.sub(r"<!--LIST-->.*?<!--/LIST-->", block, top, flags=re.S)
else:
    top = top.replace('<div id="lbody"></div>', f'<div id="lbody">{block}</div>')
(ROOT / "index.html").write_text(top)

# 2) ツールページの関連ツール
def rel_href(u):
    if u.startswith("http"): return u
    if u.startswith("/tools/"): return "../" + u[len("/tools/"):]
    return "../.." + u
CSS = "<style>.related{margin-top:36px}.related ul{list-style:none;margin:0;padding:0;border-top:2px solid currentColor}.related li{border-bottom:1px solid rgba(127,127,127,.35)}.related a{display:flex;justify-content:space-between;gap:12px;padding:12px 4px;text-decoration:none;font-weight:700;color:inherit}.related a span{font-weight:400;font-size:14px;opacity:.75;text-align:right}.related a:hover{text-decoration:underline;text-underline-offset:4px}.related .more{margin:12px 0 0;font-size:14px}</style>"
for t in tools:
    m = re.match(r"^/tools/([a-z0-9-]+)/$", t["u"])
    if not m: continue
    page = ROOT / "tools" / m.group(1) / "index.html"
    s = page.read_text()
    same = [x for x in tools if x["g"] == t["g"] and x is not t]
    FILL = {"hobby": "life", "words": "work", "life": "money", "money": "work", "work": "money"}
    others = [x for x in tools if x["g"] == FILL.get(t["g"]) and x is not t]
    pick = same[:5] + others[: max(0, 3 - len(same))]
    lis = "".join(f'<li><a href="{e(rel_href(x["u"]))}"{" target=\"_blank\" rel=\"noopener\"" if x["u"].startswith("http") else ""}>{e(x["n"])} <span>{e(x["d"])}</span></a></li>' for x in pick)
    sec = (f'<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">同じ星座のツール（{e(gname[t["g"]])}）</h2><ul>{lis}</ul>'
           f'<p class="more"><a href="../../#list">すべてのツールを、こまりごとラボの星空から探す</a></p></section>')
    if re.search(r'<section class="related".*?</section>', s, flags=re.S):
        s = re.sub(r'<section class="related".*?</section>', sec, s, count=1, flags=re.S)
    else:
        sec = CSS + '<div class="wrap">' + sec + '</div>' if m.group(1) == "kenhamo" else sec
        s = s.replace("</main>", sec + "\n</main>", 1)
    s = s.replace('href="../../#tools"', 'href="../../#list"')
    page.write_text(s)
    print("ok", m.group(1), len(pick))
