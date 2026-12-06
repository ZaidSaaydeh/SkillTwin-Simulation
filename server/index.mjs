import http from "node:http";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve, extname, sep } from "node:path";
import { readFile, stat } from "node:fs/promises";
import { createCore } from "./core.mjs";
import { assessment } from "./engine.mjs";
import { teacherRoutes } from "./teacher.mjs";
import { check, units, Fault } from "./common.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
export function app({
  file = process.env.SIM_DB || resolve(root, ".local/practice.sqlite"),
  engineUrl = process.env.ENGINE_URL || "http://127.0.0.1:8000",
  timeout = Number(process.env.ENGINE_TIMEOUT_MS) || 180000,
} = {}) {
  const core = createCore(file),
    engine = assessment(core, { url: engineUrl, timeout });
  const teacher = teacherRoutes(core, engine);
  const server = http.createServer(async (req, res) => {
    const json = (code, data) => {
      res.writeHead(code, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url, "http://local"),
        path = url.pathname;
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Referrer-Policy", "same-origin");
      if (!path.startsWith("/api/")) {
        check(
          req.method === "GET" || req.method === "HEAD",
          "missing_route",
          404,
        );
        const dist = resolve(root, "dist"),
          file = resolve(
            dist,
            "." + decodeURIComponent(path === "/" ? "/index.html" : path),
          );
        check(file.startsWith(dist + sep), "missing_route", 404);
        const info = await stat(file).catch(() => null);
        check(info?.isFile(), "missing_route", 404);
        const type = {
          ".html": "text/html; charset=utf-8",
          ".js": "application/javascript",
          ".css": "text/css",
          ".jpg": "image/jpeg",
          ".webp": "image/webp",
          ".svg": "image/svg+xml",
        };
        res.setHeader(
          "Content-Type",
          type[extname(file)] || "application/octet-stream",
        );
        res.setHeader(
          "Cache-Control",
          path.startsWith("/assets/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
        );
        res.end(req.method === "HEAD" ? undefined : await readFile(file));
        return;
      }
      check(path.startsWith("/api/sim/"), "missing_route", 404);
      let body = {};
      if (req.method === "POST") {
        check(
          !req.headers.origin ||
            new URL(req.headers.origin).host === req.headers.host,
          "wrong_origin",
          403,
        );
        check(
          req.headers["content-type"]?.startsWith("application/json"),
          "invalid_input",
          415,
        );
        const chunks = [];
        let size = 0;
        for await (const c of req) {
          size += c.length;
          check(size <= 24000, "input_too_large", 413);
          chunks.push(c);
        }
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          throw new Fault("invalid_input", 400);
        }
      }
      const token = (req.headers.cookie || "").match(
        /(?:^|; )st_owner=([a-f0-9-]{36})(?:;|$)/,
      )?.[1];
      const owner = core.owner(token);
      if (token !== owner)
        res.setHeader(
          "Set-Cookie",
          "st_owner=" +
            owner +
            "; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000" +
            (process.env.COOKIE_SECURE === "1" ? "; Secure" : ""),
        );
      if (path === "/api/sim/units" && req.method === "GET")
        return json(200, units);
      if (path === "/api/sim/teacher" || path.startsWith("/api/sim/teacher/"))
        return json(
          200,
          await teacher({
            path,
            method: req.method,
            query: url.searchParams,
            body,
            owner,
          }),
        );
      if (path === "/api/sim/sessions") {
        if (req.method === "GET") return json(200, core.list(owner));
        if (req.method === "POST")
          return json(201, core.view(core.create(owner, body)));
      }
      const m = path.match(
        /^\/api\/sim\/sessions\/([a-f0-9-]{36})(?:\/(actions|history|report))?$/,
      );
      check(m, "missing_route", 404);
      const [, id, op] = m;
      let s = core.read(owner, id);
      if (req.method === "GET" && op === "history")
        return json(200, core.history(id));
      if (req.method === "GET" && op === "report")
        return json(200, {
          status: s.status,
          report: s.report,
          feedback: s.feedback,
        });
      if (req.method === "POST" && op === "actions")
        s = core.mutate(owner, id, body);
      else check(req.method === "GET" && !op, "missing_route", 404);
      engine.wake(s.id);
      return json(200, core.view(s));
    } catch (e) {
      if (!(e instanceof Fault))
        console.error("Simulation request failed:", e.name, e.code || "");
      json(e instanceof Fault ? e.status : 500, {
        error: e instanceof Fault ? e.message : "storage_unavailable",
      });
    }
  });
  return { server, core, engine };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const port = Number(process.env.SIM_PORT) || 4173;
  app().server.listen(port, process.env.SIM_HOST || "127.0.0.1", () =>
    console.log("SkillTwin studio listening on port " + port),
  );
}
