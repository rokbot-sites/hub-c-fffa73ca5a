# c_fffa73ca5a 的静态站点

> **由 rokbot-mcp-site 建站服务管理。** 发布通过 MCP 工具 `site_publish` 完成，不要直接推送。
> `src/worker.js`、`wrangler.json`、`README.md`、`.gitignore`、`.github/` 每次发布都会被服务端覆盖。

这个仓库放 c_fffa73ca5a 所有的纯静态站点，由一个 Cloudflare Worker 提供访问，不单独占用资源。

| 路径 | 说明 |
|---|---|
| `public/<站点>/` | 站点文件，访问地址 `https://hub-c-fffa73ca5a.accrepo.com/<站点>/`；独立域名的站点是 `https://<站点>.accrepo.com/` |
| `sites/<站点>.json` | 站点信息 `{ title, desc, date }` |

- `https://hub-c-fffa73ca5a.accrepo.com/` 下的站点在同一个域名里，cookie、localStorage 是共用的，键名要带站点名；独立域名的站点互不影响。
- 站点里的 `404.html` 会作为这个站点的 404 页；没有 `404.html` 时，不带扩展名的路径回退到 `index.html`（单页应用路由可以直接用）。
- 推送后 GitHub Actions 只负责打包（没有任何 Secrets），发布由服务端完成。
