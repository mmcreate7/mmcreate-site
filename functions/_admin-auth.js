// 管理画面（/admin/ と /api/admin/）のパスワード保護。
// Cloudflare Pages の設定 → Variables and Secrets に ADMIN_PASSWORD（暗号化）を入れると使えるようになる。
// 入れるまでは管理画面は開けない（安全側に倒す）。
const NOINDEX = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" };

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function adminAuth({ request, env, next }) {
  const pass = env.ADMIN_PASSWORD;
  if (!pass) {
    return new Response(
      "管理画面のパスワードがまだ設定されていません。Cloudflare Pages の設定で ADMIN_PASSWORD を追加してください。",
      { status: 503, headers: { ...NOINDEX, "Content-Type": "text/plain; charset=utf-8" } }
    );
  }
  const h = request.headers.get("Authorization") || "";
  let ok = false;
  if (h.startsWith("Basic ")) {
    try {
      const raw = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
      const given = raw.slice(raw.indexOf(":") + 1);
      ok = same(given, pass);
    } catch (e) {}
  }
  if (!ok) {
    return new Response("パスワードが違います。", {
      status: 401,
      headers: { ...NOINDEX, "Content-Type": "text/plain; charset=utf-8", "WWW-Authenticate": 'Basic realm="komarigoto-admin", charset="UTF-8"' },
    });
  }
  const res = await next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(NOINDEX)) out.headers.set(k, v);
  return out;
}
