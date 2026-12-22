import { DatabaseSync } from "node:sqlite";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cleanLead, phoneNumber } from "../src/model.js";

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
export function verify(raw, signature, secret) {
  if (!secret || !/^sha256=[a-f0-9]{64}$/.test(signature || "")) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature.slice(7), "hex"),
  );
}
export function sourceFor(r, ids = []) {
  if (!r) return "WhatsApp";
  let ig = false;
  try {
    ig = /(^|\.)instagram\.com$/i.test(new URL(r.source_url).hostname);
  } catch {}
  if (ig || ids.includes(String(r.source_id))) return "Instagram Ads";
  return r.source_type === "ad" || r.ctwa_clid ? "Meta Ads" : "WhatsApp";
}
export function store(path, team) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY,phone TEXT,doc TEXT);
 CREATE INDEX IF NOT EXISTS by_phone ON leads(phone);
 CREATE TABLE IF NOT EXISTS seen(id TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT);`);
  const all = () =>
    db
      .prepare("SELECT doc FROM leads ORDER BY rowid")
      .all()
      .map((row) => JSON.parse(row.doc));
  const get = (k) =>
    JSON.parse(
      db.prepare("SELECT v FROM settings WHERE k=?").get(k)?.v || "null",
    );
  const set = (k, v) =>
    db
      .prepare("INSERT OR REPLACE INTO settings VALUES(?,?)")
      .run(k, JSON.stringify(v));
  function atomic(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const x = fn();
      db.exec("COMMIT");
      return x;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  function put(l) {
    db.prepare(
      "INSERT INTO leads VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET phone=excluded.phone,doc=excluded.doc",
    ).run(l.id, phoneNumber(l.phone), JSON.stringify(l));
    set("version", (get("version") || 0) + 1);
    return l;
  }
  const find = (id) =>
    JSON.parse(
      db.prepare("SELECT doc FROM leads WHERE id=?").get(id)?.doc || "null",
    );
  function save(data) {
    return atomic(() => {
      const old = data.id ? find(data.id) : undefined;
      if (data.id && (!old || data.updated !== old.updated))
        fail(
          409,
          "Someone updated this lead. Close and reopen it to see their changes.",
        );
      let l;
      try {
        l = cleanLead(data, team, old);
      } catch (e) {
        fail(400, e.message);
      }
      return put(l);
    });
  }
  function ingest(payload, phoneId, adIds = []) {
    if (payload?.object !== "whatsapp_business_account") return 0;
    return atomic(() => {
      let count = 0;
      for (const entry of payload.entry || [])
        for (const change of entry.changes || []) {
          const v = change.value;
          if (
            change.field !== "messages" ||
            !phoneId ||
            v?.metadata?.phone_number_id !== phoneId
          )
            continue;
          for (const m of v.messages || []) {
            if (
              !m.id ||
              !/^\d{7,15}$/.test(m.from) ||
              m.type === "system" ||
              m.type === "reaction"
            )
              continue;
            if (
              !db.prepare("INSERT OR IGNORE INTO seen VALUES(?)").run(m.id)
                .changes
            )
              continue;
            const r = m.referral,
              click = r?.ctwa_clid || "",
              ad = String(r?.source_id || "");
            const matches = db
              .prepare(
                "SELECT doc FROM leads WHERE phone=? ORDER BY rowid DESC",
              )
              .all(m.from)
              .map((x) => JSON.parse(x.doc));
            const time = Number(m.timestamp) * 1000 || Date.now();
            // One conversation per click. Ordinary replies stay with the latest relevant enquiry.
            const old = click
              ? matches.find((l) => l.click === click)
              : ad
                ? matches.find((l) => l.ad === ad)
                : matches.find((l) => l.created <= time + 1000) ||
                  matches.at(-1);
            const name =
              v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ||
              "+" + m.from;
            const lead = old || {
              id: crypto.randomUUID(),
              created: time,
              phone: "+" + m.from,
              name: name.slice(0, 100),
              source: sourceFor(r, adIds),
              campaign: String(r?.headline || "").slice(0, 250),
              ad,
              click,
              email: "",
              notes: "",
              status: "New",
              owner: "",
              due: "",
              messages: [],
            };
            const body =
              m.text?.body ||
              m.interactive?.button_reply?.title ||
              m.interactive?.list_reply?.title ||
              m.button?.text ||
              m[m.type]?.caption ||
              "[" + (m.type || "message") + "]";
            lead.messages.push({ body: String(body).slice(0, 10000), time });
            lead.messages.sort((a, b) => a.time - b.time);
            lead.created = Math.min(lead.created, time);
            lead.updated = Math.max(Date.now(), (lead.updated || 0) + 1);
            put(lead);
            count++;
          }
        }
      if (count) set("lastEvent", Date.now());
      return count;
    });
  }
  return { db, all, get, set, save, ingest, find };
}
