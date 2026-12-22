import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, createHmac } from "node:crypto";
import { app, teamFor } from "../server/index.js";
import { store, sourceFor, verify } from "../server/store.js";
import { google, mime, sheetRequest } from "../server/google.js";
import { csv, today, cleanLead, rows, pipeline } from "../src/model.js";
const env = {
  APP_MODE: "live",
  TEAM_EMAILS: "owner@example.com,member@example.com",
  PUBLIC_URL: "https://example.com",
  GOOGLE_CLIENT_ID: "test",
  GOOGLE_CLIENT_SECRET: "test",
  TOKEN_KEY: randomBytes(32).toString("hex"),
  META_APP_SECRET: "local-test",
  META_VERIFY_TOKEN: "secret",
  META_PHONE_NUMBER_ID: "88",
  DATA_DIR: ":memory:",
  INSTAGRAM_AD_IDS: "ad1",
};
const team = env.TEAM_EMAILS.split(",").map((id) => ({
  id,
  name: id.split("@")[0],
}));
const message = {
  id: "wamid.a",
  from: "910000000000",
  timestamp: "1781000000",
  type: "text",
  text: { body: "Pricing?" },
  referral: {
    headline: "Launch",
    source_type: "ad",
    source_id: "ad1",
    ctwa_clid: "click1",
  },
};
const payload = (...messages) => ({
  object: "whatsapp_business_account",
  entry: [
    {
      changes: [
        {
          field: "messages",
          value: {
            metadata: { phone_number_id: "88" },
            contacts: [{ wa_id: message.from, profile: { name: "Sample" } }],
            messages,
          },
        },
      ],
    },
  ],
});
function sign(body) {
  return (
    "sha256=" +
    createHmac("sha256", env.META_APP_SECRET).update(body).digest("hex")
  );
}
function fixture(t) {
  const db = store(":memory:", team);
  t.after(() => db.db.close());
  return db;
}
test("configuration rejects accidental demo with real credentials and incomplete live mode", () => {
  assert.throws(() => app({ ...env, APP_MODE: "demo" }));
  assert.throws(() => app({ ...env, TOKEN_KEY: "" }));
});
test("reject invalid signature and wrong destination", (t) => {
  const db = fixture(t),
    raw = JSON.stringify(payload(message));
  assert.ok(verify(raw, sign(raw), env.META_APP_SECRET));
  assert.equal(verify(raw + " ", sign(raw), env.META_APP_SECRET), false);
  assert.equal(db.ingest(payload(message), "99"), 0);
});
test("attribution does not assume every WhatsApp or Meta enquiry came from Instagram", () => {
  assert.equal(sourceFor(null), "WhatsApp");
  assert.equal(
    sourceFor({
      source_url: "https://instagram.com.invalid",
      source_type: "ad",
    }),
    "Meta Ads",
  );
  assert.equal(
    sourceFor({ source_url: "https://www.instagram.com/p/x" }),
    "Instagram Ads",
  );
  assert.equal(sourceFor(message.referral, ["ad1"]), "Instagram Ads");
});
test("batched events, replay, replies and second ad click", (t) => {
  const db = fixture(t);
  const batch = payload(message, { ...message, id: "wamid.b", referral: null });
  assert.equal(db.ingest(batch, "88", ["ad1"]), 2);
  assert.equal(db.ingest(batch, "88", ["ad1"]), 0);
  const [l] = db.all();
  assert.equal(l.messages.length, 2);
  db.save({ ...l, status: "Contacted", owner: team[1].id });
  db.ingest(payload({ ...message, id: "c", referral: null }), "88");
  assert.equal(db.all()[0].status, "Contacted");
  assert.equal(db.all()[0].owner, team[1].id);
  db.ingest(
    payload({
      ...message,
      id: "d",
      referral: { ...message.referral, ctwa_clid: "click2" },
    }),
    "88",
  );
  assert.equal(db.all().length, 2);
  assert.equal(db.all()[1].status, "New");
  assert.throws(() => db.save(l), { status: 409 });
});
test("invalid dates, formula-safe CSV, raw cells and Indian day boundary", (t) => {
  const db = fixture(t);
  const data = {
    name: "=2+2",
    email: "user@example.com",
    source: "Gmail",
    status: "New",
  };
  assert.throws(() => cleanLead({ ...data, due: "2026-04-31" }, team));
  assert.throws(() =>
    cleanLead({ ...data, email: "evil@example.com\r\nCc:a@example.com" }, team),
  );
  assert.equal(today(Date.parse("2026-12-22T18:30:00Z")), "2026-12-23");
  assert.ok(csv([db.save(data)], team).includes("'=2+2"));
  assert.equal(
    sheetRequest([["Header"], ["=2+2"]]).requests[1].updateCells.rows[1]
      .values[0].userEnteredValue.stringValue,
    "=2+2",
  );
});
test("email draft encoding and header injection prevention", () => {
  assert.throws(() =>
    mime("sample@example.com", "Hi\r\nBcc:bad@example.com", "text"),
  );
  const raw = Buffer.from(
    mime("sample@example.com", "Hello", "नमस्ते").message.raw,
    "base64url",
  ).toString();
  assert.match(raw, /To: sample@example.com/);
  assert.ok(raw.includes(Buffer.from("नमस्ते").toString("base64")));
});
function mockGoogle() {
  const calls = [];
  let email = team[0].id;
  async function request(url, opts) {
    calls.push({ url, opts });
    if (url.includes("userinfo"))
      return Response.json({ email, email_verified: true });
    if (url.includes("oauth2.googleapis.com"))
      return Response.json({
        access_token: "access",
        refresh_token: "secret-refresh",
        scope:
          "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/gmail.compose",
      });
    if (url.endsWith("spreadsheets"))
      return Response.json({ spreadsheetId: "sheet1" });
    return Response.json({});
  }
  return {
    request,
    calls,
    as: (id) => {
      email = id;
    },
  };
}
test("OAuth state, team allowlist, account binding and admin permissions", async (t) => {
  const db = fixture(t),
    mock = mockGoogle(),
    g = google(env, db, team, mock.request);
  const login = g.start("login");
  await assert.rejects(g.finish(login.state, "bad", "code"), { status: 403 });
  mock.as("outsider@example.com");
  await assert.rejects(g.finish(login.state, login.state, "code"), {
    status: 403,
  });
  mock.as(team[1].id);
  const flow = g.start("login"),
    { sid } = await g.finish(flow.state, flow.state, "code");
  await assert.rejects(g.finish(flow.state, flow.state, "code"), {
    status: 403,
  });
  assert.throws(() => g.start("sheets", sid), { status: 403 });
  const consent = g.start("gmail", sid);
  mock.as(team[0].id);
  await assert.rejects(g.finish(consent.state, consent.state, "code", sid), {
    status: 403,
  });
});
test("encrypted tokens, Sheets creation, update coalescing and draft only", async (t) => {
  const db = fixture(t),
    mock = mockGoogle(),
    g = google(env, db, team, mock.request);
  let sid;
  for (const s of ["login", "gmail", "sheets"]) {
    const flow = g.start(s, sid);
    const result = await g.finish(flow.state, flow.state, "code", sid);
    sid = result.sid;
  }
  const id = team[0].id;
  assert.notEqual(db.get("gmail:" + id), "secret-refresh");
  const l = db.save({
    name: "Sample",
    email: "example@example.com",
    status: "New",
    source: "Gmail",
  });
  await Promise.all([g.sync(), g.sync()]);
  await g.sync();
  assert.equal(
    mock.calls.filter((c) => c.url.endsWith("batchUpdate")).length,
    1,
  );
  db.save({ ...l, status: "Contacted" });
  await g.sync();
  assert.equal(
    mock.calls.filter((c) => c.url.endsWith("batchUpdate")).length,
    2,
  );
  await g.draft(id, { ...l, subject: "Hi", body: "Hello" });
  assert.ok(mock.calls.at(-1).url.endsWith("/drafts"));
  assert.ok(!mock.calls.some((c) => c.url.includes("/send")));
  g.disconnect(id, "gmail");
  assert.equal(g.connected("gmail", id), false);
});
test("real HTTP flow with simulated providers, webhook GET, POST, access control and team updates", async (t) => {
  const mock = mockGoogle(),
    server = app(env, mock.request);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const http = (path, opts = {}) =>
    fetch(url + path, { redirect: "manual", ...opts });
  assert.equal((await http("/api/state")).status, 401);
  const path = "/webhooks/whatsapp";
  assert.equal(
    await (
      await http(
        path + "?hub.mode=subscribe&hub.verify_token=secret&hub.challenge=123",
      )
    ).text(),
    "123",
  );
  const body = JSON.stringify(payload(message));
  assert.equal((await http(path, { method: "POST", body })).status, 403);
  for (let i = 0; i < 2; i++)
    assert.equal(
      (
        await http(path, {
          method: "POST",
          body,
          headers: { "x-hub-signature-256": sign(body) },
        })
      ).status,
      200,
    );
  const login = await http("/auth/login");
  const state = new URL(login.headers.get("location")).searchParams.get(
    "state",
  );
  const auth = await http("/auth/callback?code=mock&state=" + state, {
    headers: { cookie: login.headers.get("set-cookie").split(";")[0] },
  });
  const cookie = auth.headers
    .getSetCookie()
    .find((s) => s.startsWith("__Host-sid"))
    .split(";")[0];
  const data = await (await http("/api/state", { headers: { cookie } })).json();
  assert.equal(data.leads.length, 1);
  assert.equal(data.leads[0].source, "Instagram Ads");
  const edit = {
    method: "POST",
    body: JSON.stringify({ ...data.leads[0], status: "Good response" }),
    headers: { cookie, "Content-Type": "application/json" },
  };
  assert.equal((await http("/api/save", edit)).status, 403);
  edit.headers.Origin = env.PUBLIC_URL;
  assert.equal(
    (await (await http("/api/save", edit)).json()).leads[0].status,
    "Good response",
  );
  assert.equal((await http("/api/save", edit)).status, 409);
});

test("stage labels preserve stored IDs and match CSV and Sheets colours", (t) => {
  const db = fixture(t);
  const stages = [
    ["New", "New match"],
    ["Contacted", "Talking stage"],
    ["Good response", "Green flag"],
    ["Unsure", "Situationship"],
    ["No response", "Ghosted"],
    ["Rejected", "Red flag"],
  ];
  const leads = stages.map(([status]) =>
    db.save({
      name: "Lead",
      phone: "+910000000000",
      status,
      source: "WhatsApp",
    }),
  );
  const output = rows(leads, team);
  const snapshot = sheetRequest(output).requests[1].updateCells.rows;
  const exported = csv(leads, team);
  for (const [i, [id, label]] of stages.entries()) {
    assert.equal(db.find(leads[i].id).status, id);
    assert.equal(output[i + 1][4], label);
    assert.ok(exported.includes('"' + label + '"'));
    const cell = snapshot[i + 1].values[4];
    assert.equal(cell.userEnteredValue.stringValue, label);
    assert.deepEqual(
      Object.values(cell.userEnteredFormat.backgroundColor).map((c) =>
        Math.round(255 * c),
      ),
      pipeline[i].color.match(/[0-9a-f]{2}/gi).map((x) => parseInt(x, 16)),
    );
  }
  const unsure = db.save({ ...leads[4], status: "Unsure" });
  assert.equal(unsure.status, "Unsure");
  assert.equal(unsure.id, leads[4].id);
});

test("five roles and explicit admin permissions with the original single-admin fallback", () => {
  const ids = ["brand", "sales", "content", "dev", "web"].map(
    (k) => k + "@example.com",
  );
  const config = {
    TEAM_EMAILS: ids.join(","),
    TEAM_AREAS: "Branding,Sales,Content,Development,Websites",
    TEAM_ADMINS: ids.slice(0, 4).join(","),
  };
  const roster = teamFor(config);
  assert.deepEqual(
    roster.map((p) => p.admin),
    [true, true, true, true, false],
  );
  assert.deepEqual(
    roster.map((p) => p.title),
    [
      "Brand Cupid",
      "Deal Whisperer",
      "Scroll Stopper",
      "Bug Exorcist",
      "Lord of the Links",
    ],
  );
  assert.deepEqual(
    teamFor(env).map((p) => p.admin),
    [true, false],
  );
  assert.throws(() =>
    teamFor({ ...config, TEAM_ADMINS: "unknown@example.com" }),
  );
});

test("demo replaces old profiles without losing leads or assigning a custom lead to the wrong person", async (t) => {
  const { demo } = await import("../src/demo.js");
  const storage = new Map();
  const prev = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
  });
  t.after(() => {
    if (prev) Object.defineProperty(globalThis, "localStorage", prev);
    else delete globalThis.localStorage;
  });
  const { team, leads } = demo("state");
  assert.equal(team.length, 5);
  assert.equal(team.filter((p) => p.admin).length, 4);
  assert.equal(new Set(leads.map((l) => l.owner)).size, 5);
  storage.set(
    "leadloop-demo-1",
    JSON.stringify([
      { ...leads[0], owner: "demo0" },
      {
        ...leads[1],
        owner: "demo1",
        updated: leads[1].updated + 10,
        notes: "Keep me",
      },
      { ...leads[2], id: "manual", owner: "demo2" },
    ]),
  );
  const migrated = demo("state").leads;
  assert.deepEqual(
    migrated.map((l) => l.owner),
    [team[0].id, "", ""],
  );
  assert.equal(migrated[1].notes, "Keep me");
  demo("save", { ...migrated[1], owner: team[4].id });
  assert.equal(demo("state").leads[0].owner, team[4].id);
});
