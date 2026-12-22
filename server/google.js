import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { rows, pipeline } from "../src/model.js";
import { fail } from "./store.js";
const scope = {
  login: "",
  gmail: "https://www.googleapis.com/auth/gmail.compose",
  sheets: "https://www.googleapis.com/auth/drive.file",
};
const sheets = "https://sheets.googleapis.com/v4/spreadsheets";
const tokenUrl = "https://oauth2.googleapis.com/token";
export const nonce = () => randomBytes(32).toString("base64url");
export function mime(email, subject, body) {
  if (
    !subject?.trim() ||
    subject.length > 200 ||
    /[\r\n]/.test(subject) ||
    !body?.trim() ||
    body.length > 5000 ||
    /[\r\n]/.test(email)
  )
    fail(400, "Check the recipient, subject and message.");
  const b64 = (s) => Buffer.from(s).toString("base64");
  const raw = [
    "To: " + email,
    "Subject: =?UTF-8?B?" + b64(subject) + "?=",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(body)
      .match(/.{1,76}/g)
      .join("\r\n"),
  ].join("\r\n");
  return { message: { raw: Buffer.from(raw).toString("base64url") } };
}
export function sheetRequest(values) {
  const colors = new Map(
    pipeline.map(({ label, color }) => [
      label,
      color
        .slice(1)
        .match(/../g)
        .map((hex) => parseInt(hex, 16) / 255),
    ]),
  );
  const data = values.map((row, i) => ({
    values: row.map((val, j) => {
      const tint = i === 0 ? [0.88, 0.84, 1] : j === 4 ? colors.get(val) : null;
      const format = tint
        ? {
            backgroundColor: { red: tint[0], green: tint[1], blue: tint[2] },
            textFormat: { bold: true },
          }
        : {};
      return {
        userEnteredValue: { stringValue: String(val) },
        userEnteredFormat: format,
      };
    }),
  }));
  return {
    requests: [
      {
        updateSheetProperties: {
          properties: {
            sheetId: 0,
            gridProperties: {
              rowCount: Math.max(1000, values.length + 20),
              frozenRowCount: 1,
            },
          },
          fields: "gridProperties(rowCount,frozenRowCount)",
        },
      },
      {
        updateCells: {
          start: { sheetId: 0, rowIndex: 0, columnIndex: 0 },
          rows: data,
          fields: "userEnteredValue,userEnteredFormat",
        },
      },
      {
        setBasicFilter: {
          filter: {
            range: {
              sheetId: 0,
              startRowIndex: 0,
              endRowIndex: values.length,
              startColumnIndex: 0,
              endColumnIndex: values[0].length,
            },
          },
        },
      },
      {
        updateDimensionProperties: {
          range: {
            sheetId: 0,
            dimension: "COLUMNS",
            startIndex: 0,
            endIndex: values[0].length,
          },
          properties: { pixelSize: 185 },
          fields: "pixelSize",
        },
      },
    ],
  };
}
export function google(env, db, team, request = fetch) {
  const key = Buffer.from(env.TOKEN_KEY, "hex");
  const client = {
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
  };
  const redirect_uri = env.PUBLIC_URL + "/auth/callback";
  const owner = team[0].id;
  const tokenKey = (service, id) => service + ":" + id;
  const connected = (s, id) => !!db.get(tokenKey(s, id));
  const pending = new Map();
  const sessions = new Map();
  function cleanup() {
    for (const m of [sessions, pending])
      for (const [k, v] of m) if (v.expires < Date.now()) m.delete(k);
  }
  function user(sid) {
    cleanup();
    return sessions.get(sid)?.id;
  }
  function start(service, sid) {
    const id = user(sid);
    if (
      !Object.hasOwn(scope, service) ||
      (service !== "login" && !id) ||
      (service === "sheets" && id !== owner)
    )
      fail(403, "Access denied.");
    const state = nonce();
    pending.set(state, { id, service, expires: Date.now() + 600000 });
    const params = {
      client_id: client.client_id,
      redirect_uri,
      response_type: "code",
      state,
      scope: ("openid email " + scope[service]).trim(),
    };
    if (service !== "login")
      Object.assign(params, {
        access_type: "offline",
        prompt: "consent",
        login_hint: id,
      });
    return {
      state,
      url:
        "https://accounts.google.com/o/oauth2/v2/auth?" +
        new URLSearchParams(params),
    };
  }
  function seal(name, value) {
    const iv = randomBytes(12),
      cipher = createCipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(Buffer.from(name));
    const encrypted = Buffer.concat([
      cipher.update(value, "utf8"),
      cipher.final(),
    ]);
    db.set(
      name,
      Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64"),
    );
  }
  function open(name) {
    const stored = db.get(name);
    if (!stored) fail(400, "Connect your Google account first.");
    const bytes = Buffer.from(stored, "base64"),
      cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    cipher.setAAD(Buffer.from(name));
    cipher.setAuthTag(bytes.subarray(12, 28));
    return Buffer.concat([
      cipher.update(bytes.subarray(28)),
      cipher.final(),
    ]).toString();
  }
  async function call(url, params = {}, access) {
    const opts = { signal: AbortSignal.timeout(20000), headers: {} };
    if (access) opts.headers.Authorization = "Bearer " + access;
    if (url === tokenUrl) {
      opts.method = "POST";
      opts.body = new URLSearchParams({ ...client, ...params });
    } else if (Object.keys(params).length) {
      opts.method = "POST";
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(params);
    }
    const res = await request(url, opts);
    if (!res.ok)
      fail(
        502,
        "Google request failed. Check your connection and permissions.",
      );
    return res.json();
  }
  async function finish(state, cookie, code, sid) {
    const id = user(sid),
      flow = pending.get(state);
    if (!flow || state !== cookie || !code || id !== flow.id)
      fail(403, "Invalid login request.");
    pending.delete(state);
    const service = flow.service;
    const t = await call(tokenUrl, {
      code,
      redirect_uri,
      grant_type: "authorization_code",
    });
    const info = await call(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {},
      t.access_token,
    );
    const email = info.email?.toLowerCase();
    if (info.email_verified !== true || !team.some((m) => m.id === email))
      fail(403, "Team access required.");
    if (service !== "login") {
      if (
        id !== email ||
        user(sid) !== email ||
        !t.refresh_token ||
        !t.scope?.split(" ").includes(scope[service])
      )
        fail(403, "Permission required.");
      seal(tokenKey(service, email), t.refresh_token);
      if (service === "sheets") db.set("syncedVersion", null);
      return { sid, service };
    }
    const next = nonce();
    sessions.delete(sid);
    sessions.set(next, { id: email, expires: Date.now() + 12 * 3600000 });
    return { sid: next, service };
  }
  async function access(s, id) {
    const name = tokenKey(s, id),
      refresh_token = open(name);
    const response = await call(tokenUrl, {
      refresh_token,
      grant_type: "refresh_token",
    });
    if (
      !response.access_token ||
      !connected(s, id) ||
      open(name) !== refresh_token
    )
      fail(403, "Reconnect your account.");
    return response.access_token;
  }
  async function draft(id, input) {
    const l = db.find(input.id);
    if (!l?.email || l.email !== input.email)
      fail(409, "Check the email address in lead details.");
    const body = mime(l.email, input.subject, input.body);
    await call(
      "https://gmail.googleapis.com/gmail/v1/users/me/drafts",
      body,
      await access("gmail", id),
    );
  }
  function disconnect(id, s) {
    if (!["gmail", "sheets"].includes(s) || (s === "sheets" && id !== owner))
      fail(403, "Access denied.");
    db.set(tokenKey(s, id), null);
    if (s === "sheets")
      for (const k of ["sheetId", "synced", "syncedVersion", "sheetError"])
        db.set(k, null);
  }
  let active;
  async function sync(force = false) {
    if (active) return active;
    if (!connected("sheets", owner)) {
      if (force) fail(400, "Connect Sheets first.");
      return;
    }
    // Refresh a previously synced sheet once when stage labels change.
    const version = "pipeline2:" + (db.get("version") || 0);
    if (!force && version === db.get("syncedVersion")) return;
    active = (async () => {
      const accessToken = await access("sheets", owner);
      let sheetId = db.get("sheetId");
      if (!sheetId) {
        const created = await call(
          sheets,
          {
            properties: { title: "Leadloop enquiries" },
            sheets: [{ properties: { sheetId: 0, title: "Leads" } }],
          },
          accessToken,
        );
        if (!connected("sheets", owner)) return;
        sheetId = created.spreadsheetId;
        db.set("sheetId", sheetId);
      }
      await call(
        sheets + "/" + sheetId + ":batchUpdate",
        sheetRequest(rows(db.all(), team)),
        accessToken,
      );
      if (db.get("sheetId") === sheetId) {
        db.set("synced", Date.now());
        db.set("syncedVersion", version);
        db.set("sheetError", false);
      }
    })()
      .catch(() => {
        db.set("sheetError", true);
        db.set("syncedVersion", null);
        fail(502, "Sheet sync failed. Check Google permissions and retry.");
      })
      .finally(() => {
        active = null;
      });
    return active;
  }
  return {
    start,
    finish,
    user,
    connected,
    disconnect,
    draft,
    sync,
    logout: (sid) => sessions.delete(sid),
  };
}
