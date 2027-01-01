import type { Plugin } from "vite";
import { publicPages, previewAlt } from "./src/constants/seo";

const paths = Object.keys(publicPages) as (keyof typeof publicPages)[];

export function seo(site: string): Plugin {
  const robots = "User-agent: *\nAllow: /\n\nSitemap: " + site + "/sitemap.xml\n";
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => "  <url><loc>" + site + path + "</loc></url>"),
    "</urlset>",
    "",
  ].join("\n");
  const assets: Record<string, string> = { "robots.txt": robots, "sitemap.xml": sitemap };
  const render = (html: string, path?: keyof typeof publicPages) => {
    const page = publicPages[path ?? "/"];
    const url = site + (path ?? "/");
    const intro = path
      ? "<main><h1>" +
        page.title +
        "</h1><p>" +
        page.description +
        '</p><nav><a href="/">Home</a> · <a href="/product">Menu</a> · <a href="/about">About</a></nav></main>'
      : "";
    return html
      .replaceAll("__PAGE_TITLE__", page.title)
      .replaceAll("__PAGE_DESCRIPTION__", page.description)
      .replaceAll("__PREVIEW_ALT__", previewAlt)
      .replaceAll("__SITE_URL__", site)
      .replaceAll("__PAGE_URL__", url)
      .replace("<!-- canonical -->", path ? '<link rel="canonical" href="' + url + '" />' : "")
      .replace("<!-- introduction -->", intro);
  };
  return {
    name: "restoqu-seo",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = req.url?.split("?")[0].slice(1);
        if (!file || !Object.hasOwn(assets, file)) return next();
        res.setHeader(
          "Content-Type",
          file === "robots.txt" ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8",
        );
        res.end(assets[file]);
      });
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html;
      const path = ctx.originalUrl?.split("?")[0] ?? "/";
      return render(
        html,
        paths.find((value) => value === path),
      );
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const entry = bundle["index.html"];
        if (entry?.type !== "asset" || typeof entry.source !== "string") return;
        const template = entry.source;
        // Keep the SPA fallback free of a homepage canonical for deep links.
        this.emitFile({ type: "asset", fileName: "spa.html", source: render(template) });
        for (const path of paths) {
          const source = render(template, path);
          if (path === "/") entry.source = source;
          else this.emitFile({ type: "asset", fileName: path.slice(1) + "/index.html", source });
        }
        for (const [fileName, source] of Object.entries(assets))
          this.emitFile({ type: "asset", fileName, source });
      },
    },
  };
}
