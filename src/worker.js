// 由 rokbot-mcp-site 服务端统一管理（templates/hub），每次发布都会覆盖，改了也不会生效。
// 一个用户的 hub，两种地址：
//   <hub 域名>/<站点>/…   → public/<站点>/…（默认；一个用户只占一个自定义域名）
//   <站点>.<域名>/…       → public/<站点>/…（独立域名：早先建的站点、管理员单独开通的站点）
// 只有绑定到本 Worker 的自定义域名（这个用户自己的）会进来，workers.dev 已关闭。
// - 路径找不到：站点有 404.html 就返回它（404）；否则不带扩展名的路径回退到站点的 index.html（单页应用路由）。
// - 独立域名下，assets 返回的跳转地址去掉站点目录前缀。
// - 音频文件加 HTTP Range（206 分段）支持，方便 iPhone Safari 拖动进度。
const AUDIO = { mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav" };
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const notFound = () => new Response("Not found", { status: 404 });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === env.HUB_HOST) {
      const [, site, rest] = /^\/([^/]*)(\/.*)?$/.exec(url.pathname) ?? [];
      if (!site || !LABEL.test(site)) return notFound();
      if (rest === undefined) {
        // /<站点> → /<站点>/，否则页面里的相对路径会错
        return new Response(null, { status: 307, headers: { Location: `/${site}/${url.search}` } });
      }
      return serveSite(request, env, url, "/" + site, rest);
    }

    const suffix = "." + env.BASE_DOMAIN;
    const label = url.hostname.endsWith(suffix) ? url.hostname.slice(0, -suffix.length) : "";
    if (!LABEL.test(label)) return notFound();
    const prefix = "/" + label;
    const res = await serveSite(request, env, url, prefix, url.pathname);
    const loc = res.headers.get("Location");
    if (!loc) return res;
    const l = new URL(loc, url);
    if (l.hostname !== url.hostname || !(l.pathname === prefix || l.pathname.startsWith(prefix + "/"))) return res;
    l.pathname = l.pathname.slice(prefix.length) || "/";
    const headers = new Headers(res.headers);
    headers.set("Location", l.pathname + l.search);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};

/** 取站点文件：prefix = /<站点>（public 下的目录），rest = 站点内路径（以 / 开头） */
async function serveSite(request, env, url, prefix, rest) {
  const inner = new URL(url);
  inner.pathname = prefix + rest;
  const res = await serveAsset(new Request(inner, request), env, inner);
  if (res.status !== 404 || !["GET", "HEAD"].includes(request.method)) return res;

  const page404 = await getPage(request, env, url, prefix + "/404.html");
  if (page404) return new Response(page404.body, { status: 404, headers: page404.headers });
  if (/\.[a-z0-9]{1,8}$/i.test(rest)) return res;
  return (await getPage(request, env, url, prefix + "/index.html")) ?? res;
}

/**
 * 内部取一个页面，没有返回 null。
 * assets 会把 /x/index.html、/x/404.html 跳转（307）到 /x/、/x/404，这里跟一次；不带浏览器的条件请求头，免得得到 304。
 */
async function getPage(request, env, url, pathname) {
  const target = new URL(pathname, url);
  let res = await env.ASSETS.fetch(new Request(target, { method: request.method }));
  const loc = res.status >= 300 && res.status < 400 ? res.headers.get("Location") : null;
  if (loc) res = await env.ASSETS.fetch(new Request(new URL(loc, target), { method: request.method }));
  return res.status === 200 ? res : null;
}

async function serveAsset(request, env, url) {
  const ext = (url.pathname.split(".").pop() || "").toLowerCase();
  if (!AUDIO[ext] || !["GET", "HEAD"].includes(request.method)) {
    return env.ASSETS.fetch(request);
  }
  const res = await env.ASSETS.fetch(new Request(url.toString(), { method: "GET" }));
  if (res.status !== 200) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const headers = new Headers(res.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Type", AUDIO[ext]);
  headers.set("Cache-Control", "public, max-age=3600");
  headers.delete("Content-Encoding");
  const range = request.headers.get("Range");
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === "" && m[2] === "")) {
    headers.set("Content-Length", String(size));
    return new Response(request.method === "HEAD" ? null : buf, { status: 200, headers });
  }
  let start, end;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers });
}
