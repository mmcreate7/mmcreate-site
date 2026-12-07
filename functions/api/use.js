// ツールの利用回数を数える（Cloudflare Pages Functions + D1）
// 受け取るのは「どのツールか」だけ。入力内容・IPアドレス・端末の情報は保存しない。
// 保存先：D1 データベース komarigoto-usage（Pages の設定で変数名 DB として結びつけ）
// テーブル usage(day 日本時間の日付, tool ツール名, event 種類, n 回数)
const TOOLS = new Set([
  "age", "calculator", "days", "genka-shokyaku", "ikukyu", "kaji-anbun", "keisaihi", "moji",
  "mojiokoshi", "nenshu-kabe", "ownd-hikkoshi", "point", "salary", "warikan", "yaruki",
]);
const EVENTS = new Set(["use"]);
const ORIGIN_OK = /^https:\/\/([a-z0-9-]+\.)?komarigoto-lab\.pages\.dev$/;
const done = (status) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && !ORIGIN_OK.test(origin)) return done(403);
  let data;
  try {
    const body = await request.text();
    if (body.length > 200) return done(400);
    data = JSON.parse(body);
  } catch (e) {
    return done(400);
  }
  const tool = String((data && data.t) || "");
  const event = String((data && data.e) || "use");
  if (!TOOLS.has(tool) || !EVENTS.has(event)) return done(400);
  if (!env.DB) return done(204);
  const day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  try {
    await env.DB.batch([
      env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, tool TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, tool, event))"
      ),
      env.DB.prepare(
        "INSERT INTO usage (day, tool, event, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, tool, event) DO UPDATE SET n = n + 1"
      ).bind(day, tool, event),
    ]);
  } catch (e) {
    // 数えられなくてもページの動きには影響させない
  }
  return done(204);
}
