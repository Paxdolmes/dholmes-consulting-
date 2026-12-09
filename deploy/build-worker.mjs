// Bundles the website into one Cloudflare Worker script (deploy/worker.js), so it can be
// published with a single API call. Run from the repository root: node deploy/build-worker.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const FILES = ["index.html", "privacy.html", "net-zero.html", "paxen.html", "404.html", "styles.css", "script.js", "favicon.svg",
  "favicon-32.png", "apple-touch-icon.png", "robots.txt", "sitemap.xml", "assets", "fonts", "newbridge-demo"];
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };

const list = (p) => statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => list(join(p, f))) : [p];
const assets = {};
for (const path of FILES.flatMap(list)) {
  assets["/" + path] = { type: TYPES[extname(path)], body: readFileSync(path).toString("base64") };
}

// Security headers, as in _headers
const headers = {};
for (const line of readFileSync("_headers", "utf8").split("\n").slice(0)) {
  const m = line.match(/^\s+([\w-]+):\s*(.+)$/);
  if (m && !line.includes("Cache-Control")) headers[m[1]] = m[2];
}

const worker = `const ASSETS = ${JSON.stringify(assets)};
const HEADERS = ${JSON.stringify(headers)};
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) { url.hostname = url.hostname.slice(4); return Response.redirect(url.toString(), 301); }
    let path = decodeURIComponent(url.pathname);
    if (!path.endsWith("/") && ASSETS[path + "/index.html"]) { url.pathname = path + "/"; return Response.redirect(url.toString(), 301); }
    if (path.endsWith("/")) path += "index.html";
    let asset = ASSETS[path] || ASSETS[path + ".html"];
    const status = asset ? 200 : 404;
    if (!asset) asset = ASSETS["/404.html"];
    const h = new Headers(HEADERS);
    h.set("Content-Type", asset.type);
    // Tender demos are single self-contained pages with inline code and Google Fonts, so they get a looser policy.
    if (path.startsWith("/newbridge-demo/")) {
      h.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://upload.wikimedia.org https://thumb.wikimedia.org; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");
      h.set("X-Robots-Tag", "noindex, nofollow");
    }
    h.set("Cache-Control", path.startsWith("/fonts/") ? "public, max-age=31536000, immutable" : "public, max-age=300");
    return new Response(request.method === "HEAD" ? null : bytes(asset.body), { status, headers: h });
  },
};
`;
writeFileSync("deploy/worker.js", worker);
console.log(`deploy/worker.js: ${Object.keys(assets).length} files, ${(worker.length / 1024).toFixed(0)} KB`);
