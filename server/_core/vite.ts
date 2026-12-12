import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import zlib from "zlib";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

const DEFAULT_SITE_ORIGIN = "https://manojprabhu.dev";

const COMPRESSIBLE_MIME: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function applyRuntimeOrigin(html: string): string {
  const rawOrigin = process.env.APP_URL?.trim();
  if (!rawOrigin || !/^https?:\/\//i.test(rawOrigin)) {
    return html;
  }
  const normalizedOrigin = rawOrigin.replace(/\/+$/, "");
  return html.replaceAll(DEFAULT_SITE_ORIGIN, normalizedOrigin);
}

function cacheControlForPath(reqPath: string): string {
  if (reqPath.startsWith("/assets/")) {
    return "public, max-age=31536000, immutable";
  }
  if (
    reqPath.startsWith("/images/") ||
    reqPath.startsWith("/frames/") ||
    reqPath.endsWith(".webp") ||
    reqPath.endsWith(".png") ||
    reqPath.endsWith(".jpg") ||
    reqPath.endsWith(".jpeg") ||
    reqPath.endsWith(".svg") ||
    reqPath.endsWith(".woff2") ||
    reqPath.endsWith(".pdf")
  ) {
    return "public, max-age=604800, stale-while-revalidate=86400";
  }
  return "public, max-age=3600";
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const resolvedConfig =
    typeof viteConfig === "function"
      ? await viteConfig({ command: "serve", mode: "development" })
      : viteConfig;

  const vite = await createViteServer({
    ...resolvedConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk in case it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = applyRuntimeOrigin(template);
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  const normalizedDistPrefix = distPath.endsWith(path.sep) ? distPath : `${distPath}${path.sep}`;

  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  // In-memory compressed asset cache for text bundles (JS, CSS, SVG, JSON, XML)
  const compressedAssetCache = new Map<string, { br: Buffer; gzip: Buffer; raw: Buffer; mime: string }>();

  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const ext = path.extname(req.path).toLowerCase();
    const mime = COMPRESSIBLE_MIME[ext];
    if (!mime) return next();

    const safeRel = req.path.replace(/^\/+/, "");
    const filePath = path.resolve(distPath, safeRel);
    if (!filePath.startsWith(normalizedDistPrefix)) return next();

    let entry = compressedAssetCache.get(filePath);
    if (!entry) {
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        return next();
      }
      const raw = fs.readFileSync(filePath);
      entry = {
        raw,
        br: zlib.brotliCompressSync(raw, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
        }),
        gzip: zlib.gzipSync(raw, { level: 6 }),
        mime,
      };
      compressedAssetCache.set(filePath, entry);
    }

    const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
    res.setHeader("Content-Type", entry.mime);
    res.setHeader("Cache-Control", cacheControlForPath(req.path));
    res.setHeader("Vary", "Accept-Encoding");

    let payload = entry.raw;
    if (acceptEncoding.includes("br")) {
      res.setHeader("Content-Encoding", "br");
      payload = entry.br;
    } else if (acceptEncoding.includes("gzip")) {
      res.setHeader("Content-Encoding", "gzip");
      payload = entry.gzip;
    }

    res.setHeader("Content-Length", String(payload.byteLength));
    if (req.method === "HEAD") {
      return res.status(200).end();
    }
    return res.status(200).end(payload);
  });

  app.use(
    express.static(distPath, {
      index: false,
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        const relPath = "/" + path.relative(distPath, filePath).replace(/\\/g, "/");
        res.setHeader("Cache-Control", cacheControlForPath(relPath));
      },
    })
  );

  // Cache rendered & compressed index.html in production for microsecond TTFB
  let cachedIndex: { raw: Buffer; br: Buffer; gzip: Buffer } | null = null;
  const getIndexPayload = async () => {
    if (cachedIndex) return cachedIndex;
    const indexPath = path.resolve(distPath, "index.html");
    const html = applyRuntimeOrigin(await fs.promises.readFile(indexPath, "utf-8"));
    const raw = Buffer.from(html, "utf-8");
    cachedIndex = {
      raw,
      br: zlib.brotliCompressSync(raw, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
      }),
      gzip: zlib.gzipSync(raw, { level: 6 }),
    };
    return cachedIndex;
  };

  // fall through to index.html if the file doesn't exist
  app.use("*", async (req, res, next) => {
    try {
      const payloadSet = await getIndexPayload();
      const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Vary", "Accept-Encoding");

      let body = payloadSet.raw;
      if (acceptEncoding.includes("br")) {
        res.setHeader("Content-Encoding", "br");
        body = payloadSet.br;
      } else if (acceptEncoding.includes("gzip")) {
        res.setHeader("Content-Encoding", "gzip");
        body = payloadSet.gzip;
      }
      res.status(200).end(body);
    } catch (error) {
      next(error);
    }
  });
}
