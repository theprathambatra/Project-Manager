import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";
import { store, verify, fail } from "./store.js";
import { crew } from "../src/model.js";
import { google } from "./google.js";

const list = (s) =>
  (s || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
export function teamFor(env) {
  const emails = list(env.TEAM_EMAILS?.toLowerCase());
  const names = list(env.TEAM_NAMES);
  const admins = list(env.TEAM_ADMINS?.toLowerCase());
  const areas = list(env.TEAM_AREAS);
  if (
    new Set(emails).size !== emails.length ||
    admins.some((id) => !emails.includes(id))
  )
    throw Error(
      "Use unique team addresses and list only team members as admins.",
    );
  if (
    areas.length &&
    (areas.length !== emails.length ||
      areas.some((area) => !crew.some((p) => p.area === area)))
  )
    throw Error("Check TEAM_AREAS against the configured team.");
  return emails.map((id, i) => ({
    ...crew.find((p) => p.area === areas[i]),
    id,
    name: names[i] || id.split("@")[0],
    admin: i === 0 || admins.includes(id),
  }));
}
async function rawBody(req) {
  const parts = [];
  let n = 0;
  for await (const buf of req) {
    n += buf.length;
    if (n > 3000000) fail(413, "Payload too large.");
    parts.push(buf);
  }
  return Buffer.concat(parts);
}
function decode(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    fail(400, "Invalid JSON.");
  }
}
function cookie(name, value, ttl) {
  return (
    "__Host-" +
    name +
    "=" +
    value +
    "; Secure; Path=/; Max-Age=" +
    ttl +
    "; HttpOnly; SameSite=Lax"
  );
}
function read(req, key) {
  return req.headers.cookie
    ?.split(/; */)
    .find((s) => s.startsWith("__Host-" + key + "="))
    ?.split("=")[1];
}
export function app(env, request = fetch) {
  const live = env.APP_MODE === "live",
    team = teamFor(env);
  if (env.APP_MODE && !["demo", "live"].includes(env.APP_MODE))
    throw Error("Invalid APP_MODE");
  if (
    !live &&
    [env.META_APP_SECRET, env.GOOGLE_CLIENT_SECRET, env.TEAM_EMAILS].some(
      Boolean,
    )
  )
    throw Error("Remove credentials for demo or set APP_MODE=live.");
  if (
    live &&
    (!team.length ||
      team.some((t) => !t.id.includes("@")) ||
      !env.GOOGLE_CLIENT_ID ||
      !env.GOOGLE_CLIENT_SECRET ||
      !/^https:\/\//.test(env.PUBLIC_URL) ||
      new URL(env.PUBLIC_URL).origin !== env.PUBLIC_URL ||
      !/^[a-f0-9]{64}$/i.test(env.TOKEN_KEY || ""))
  )
    throw Error(
      "Check team, Google credentials, HTTPS PUBLIC_URL and 32-byte hex TOKEN_KEY.",
    );
  const meta = !!(
    live &&
    env.META_APP_SECRET &&
    env.META_VERIFY_TOKEN &&
    env.META_PHONE_NUMBER_ID
  );
  if (
    live &&
    [env.META_APP_SECRET, env.META_VERIFY_TOKEN, env.META_PHONE_NUMBER_ID].some(
      Boolean,
    ) &&
    !meta
  )
    throw Error("Complete all three Meta settings.");
  const dir = env.DATA_DIR || "data";
  if (live && dir !== ":memory:")
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db =
    live && store(dir === ":memory:" ? dir : dir + "/leadloop.sqlite", team);
  const g = live && google(env, db, team, request);
  const timer = live && setInterval(() => g.sync().catch(() => {}), 30000);
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    );
    res.setHeader("Referrer-Policy", "no-referrer");
    const send = (code, data, type = "application/json") => {
      res.writeHead(code, { "Content-Type": type });
      res.end(type === "application/json" ? JSON.stringify(data) : data);
    };
    const redirect = (url) => {
      res.writeHead(303, { Location: url });
      res.end();
    };
    try {
      const { pathname: p, searchParams: q } = new URL(
        req.url,
        "http://localhost",
      );
      const post = req.method === "POST",
        get = req.method === "GET";
      if (
        get &&
        (p === "/" ||
          p === "/loop.svg" ||
          /^\/assets\/[\w.-]+\.(js|css|woff2)$/.test(p))
      ) {
        const file = p === "/" ? "/index.html" : p;
        const mime = {
          html: "text/html",
          js: "text/javascript",
          css: "text/css",
          woff2: "font/woff2",
          svg: "image/svg+xml",
        };
        let b;
        try {
          b = readFileSync("dist" + file);
        } catch {
          fail(404, "Asset missing. Run npm run build.");
        }
        return send(200, b, mime[file.split(".").pop()]);
      }
      if (!live) {
        if (
          (p === "/api/state" && get) ||
          (p === "/api/save" && post) ||
          (p === "/api/reset" && post)
        )
          return send(200, { demo: true });
        return send(404, { error: "Demo only." });
      }
      if (p === "/webhooks/whatsapp" && meta) {
        if (
          get &&
          q.get("hub.mode") === "subscribe" &&
          q.get("hub.verify_token") === env.META_VERIFY_TOKEN &&
          q.get("hub.challenge")
        )
          return send(200, q.get("hub.challenge"), "text/plain");
        if (!post) fail(403, "Verification failed.");
        const raw = await rawBody(req);
        if (
          !verify(raw, req.headers["x-hub-signature-256"], env.META_APP_SECRET)
        )
          fail(403, "Invalid signature.");
        db.ingest(
          decode(raw),
          env.META_PHONE_NUMBER_ID,
          list(env.INSTAGRAM_AD_IDS),
        );
        return send(200, { ok: true });
      }
      const sid = read(req, "sid");
      const id = g.user(sid);
      if (get && p === "/auth/callback") {
        try {
          const result = await g.finish(
            q.get("state"),
            read(req, "flow"),
            q.get("code"),
            sid,
          );
          res.setHeader("Set-Cookie", [
            cookie("flow", "", 0),
            cookie("sid", result.sid, 43200),
          ]);
          if (result.service === "sheets") g.sync().catch(() => {});
          return redirect(result.service === "login" ? "/" : "/#integrations");
        } catch {
          return redirect("/?error=google" + (id ? "#integrations" : ""));
        }
      }
      if (get && ["/auth/login", "/auth/gmail", "/auth/sheets"].includes(p)) {
        const login = g.start(p.slice(6), sid);
        res.setHeader("Set-Cookie", cookie("flow", login.state, 600));
        return redirect(login.url);
      }
      if (!p.startsWith("/api/")) fail(404, "Unknown route.");
      if (!id) fail(401, "Please sign in.");
      const me = team.find((t) => t.id === id);
      const admin = me.admin;
      if (post) {
        if (
          req.headers.origin !== env.PUBLIC_URL ||
          req.headers["content-type"]?.split(";")[0] !== "application/json"
        )
          fail(403, "Invalid request origin.");
        const data = decode(await rawBody(req));
        if (!data || typeof data !== "object" || Array.isArray(data))
          fail(400, "Invalid request.");
        switch (p) {
          case "/api/save":
            db.save(data);
            break;
          case "/api/draft":
            await g.draft(id, data);
            break;
          case "/api/sync":
            if (!admin) fail(403, "Admin only.");
            await g.sync(true);
            break;
          case "/api/disconnect":
            g.disconnect(id, data.service);
            break;
          case "/api/logout":
            g.logout(sid);
            res.setHeader("Set-Cookie", cookie("sid", "", 0));
            return send(200, { login: true });
          default:
            fail(404, "Unknown action.");
        }
      } else if (!get || p !== "/api/state") fail(404, "Unknown route.");
      return send(200, {
        team,
        admin,
        me,
        sheetOwner: id === team[0].id,
        leads: db.all(),
        meta,
        lastEvent: db.get("lastEvent"),
        gmail: g.connected("gmail", id),
        sheets: g.connected("sheets", team[0].id),
        synced: db.get("synced"),
        sheetError: db.get("sheetError"),
        sheetId: admin ? db.get("sheetId") : null,
      });
    } catch (e) {
      send(e.status || 500, {
        error: e.status ? e.message : "Something went wrong. Please retry.",
      });
    }
  });
  server.on("close", () => {
    if (live) {
      clearInterval(timer);
      db.db.close();
    }
  });
  return server;
}
if (import.meta.main) {
  process.umask(0o077);
  const port = Number(process.env.PORT || 3000);
  app(process.env).listen(port, process.env.HOST || "127.0.0.1", () =>
    console.log("Leadloop listening on port " + port),
  );
}
