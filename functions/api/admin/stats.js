// 管理画面のデータ：ツール一覧、PV（Cloudflare Web Analytics）、ツールの利用回数（D1）
// PV を出すには、Pages の設定 → Variables and Secrets に
//   CF_API_TOKEN（暗号化。権限は Account → Account Analytics → Read）
//   CF_ACCOUNT_ID（Cloudflare のアカウントID）
// を入れる。入れていなければ PV 欄は「未設定」と表示し、ほかは動く。

const HOST = "komarigoto-lab.pages.dev";

// サイトの外にあるツール・アプリ（sitemap に無いもの）。増えたらここに足す
const EXTERNAL = [
  { name: "フリマ利益ノート", url: "https://furima-rieki-note.pages.dev/", kind: "外部ツール" },
  { name: "こそだてノート（アプリ本体）", url: "https://kosodate-note.pages.dev/", kind: "外部アプリ" },
  { name: "マイ棚（アプリ本体）", url: "https://mytana-app.pages.dev/", kind: "外部アプリ" },
];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

const jstDay = (offsetDays = 0) => new Date(Date.now() + 9 * 3600e3 - offsetDays * 86400e3).toISOString().slice(0, 10);

function shortTitle(t) {
  return (t || "").replace(/｜こまりごとラボ\s*$/, "").split("｜")[0].trim();
}

async function listPages(request, env) {
  const base = new URL(request.url).origin;
  const fetchAsset = (path) => (env.ASSETS ? env.ASSETS.fetch(new URL(path, base)) : fetch(new URL(path, base)));
  const xml = await (await fetchAsset("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]).pathname)
    .filter((p) => /^\/(tools|apps)\/[a-z0-9-]+\/$/.test(p));
  const pages = await Promise.all(
    paths.map(async (path) => {
      let title = path;
      try {
        const html = await (await fetchAsset(path)).text();
        const m = html.match(/<title>([^<]*)<\/title>/);
        if (m) title = shortTitle(m[1]);
      } catch (e) {}
      const [, kind, slug] = path.match(/^\/(tools|apps)\/([a-z0-9-]+)\/$/);
      return { name: title, slug, path, url: `https://${HOST}${path}`, kind: kind === "tools" ? "ツール" : "アプリ紹介" };
    })
  );
  return pages;
}

async function usage(env, days) {
  if (!env.DB) return { configured: false };
  const from = jstDay(days - 1);
  try {
    const [byTool, byDay] = await env.DB.batch([
      env.DB.prepare("SELECT tool, SUM(n) AS n FROM usage WHERE day >= ?1 GROUP BY tool").bind(from),
      env.DB.prepare("SELECT day, SUM(n) AS n FROM usage WHERE day >= ?1 GROUP BY day ORDER BY day").bind(from),
    ]);
    const tools = {};
    for (const r of byTool.results) tools[r.tool] = r.n;
    return { configured: true, tools, daily: byDay.results };
  } catch (e) {
    // まだ1回も使われていない（テーブルが無い）場合
    return { configured: true, tools: {}, daily: [], note: String(e.message || e).slice(0, 120) };
  }
}

const GQL = `query($acct:String!,$f:AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject){
  viewer{accounts(filter:{accountTag:$acct}){
    daily:rumPageloadEventsAdaptiveGroups(limit:100,filter:$f,orderBy:[date_ASC]){count sum{visits} dimensions{date}}
    paths:rumPageloadEventsAdaptiveGroups(limit:200,filter:$f,orderBy:[count_DESC]){count sum{visits} dimensions{requestPath}}
    refs:rumPageloadEventsAdaptiveGroups(limit:8,filter:$f,orderBy:[count_DESC]){count dimensions{refererHost}}
  }}}`;

async function pageviews(env, days) {
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) return { configured: false };
  const since = new Date(Date.parse(jstDay(days - 1) + "T00:00:00+09:00")).toISOString();
  const until = new Date().toISOString();
  const base = [{ datetime_geq: since, datetime_leq: until }, env.CF_SITE_TAG ? { siteTag: env.CF_SITE_TAG } : { requestHost: HOST }];
  const run = async (filters) => {
    const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: GQL, variables: { acct: env.CF_ACCOUNT_ID, f: { AND: filters } } }),
    });
    return r.json();
  };
  // ボットを除いて数える。項目が使えない場合は除かずに数える
  let botsExcluded = true;
  let res = await run([...base, { bot: 0 }]);
  if (res.errors && res.errors.length) {
    botsExcluded = false;
    res = await run(base);
  }
  if (res.errors && res.errors.length) {
    return { configured: true, error: res.errors.map((e) => e.message).join(" / ").slice(0, 300) };
  }
  const acc = res.data && res.data.viewer.accounts[0];
  if (!acc) return { configured: true, error: "アカウントが見つかりません（CF_ACCOUNT_ID を確認）" };
  const paths = {};
  for (const g of acc.paths) paths[g.dimensions.requestPath] = { pv: g.count, visits: g.sum.visits };
  return {
    configured: true,
    botsExcluded,
    total: { pv: acc.daily.reduce((s, g) => s + g.count, 0), visits: acc.daily.reduce((s, g) => s + g.sum.visits, 0) },
    daily: acc.daily.map((g) => ({ day: g.dimensions.date, pv: g.count, visits: g.sum.visits })),
    paths,
    refs: acc.refs.map((g) => ({ host: g.dimensions.refererHost || "（直接・不明）", pv: g.count })),
  };
}

export async function onRequestGet({ request, env }) {
  const q = Number(new URL(request.url).searchParams.get("days"));
  const days = [1, 7, 28].includes(q) ? q : 7;
  const [pages, uses, pv] = await Promise.all([
    listPages(request, env).catch(() => []),
    usage(env, days),
    pageviews(env, days).catch((e) => ({ configured: true, error: String(e.message || e) })),
  ]);
  const tools = pages.map((p) => ({
    ...p,
    pv: pv.paths ? (pv.paths[p.path] || { pv: 0 }).pv : null,
    uses: p.kind === "ツール" && uses.tools ? uses.tools[p.slug] || 0 : null,
  }));
  for (const e of EXTERNAL) tools.push({ ...e, pv: null, uses: null });
  return json({
    days,
    from: jstDay(days - 1),
    to: jstDay(0),
    generatedAt: new Date().toISOString(),
    tools,
    pageviews: pv,
    usage: { configured: uses.configured, daily: uses.daily || [], total: uses.tools ? Object.values(uses.tools).reduce((a, b) => a + b, 0) : null },
  });
}
