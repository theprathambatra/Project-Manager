import React, {
  createContext,
  useContext,
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Inbox,
  CalendarClock,
  ChartNoAxesCombined,
  Blocks,
  Settings,
  Menu,
  CalendarDays,
  Plus,
  Sheet,
  Columns3,
  Search,
  SlidersHorizontal,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Ellipsis,
  X,
  Check,
  UserRound,
  Users,
  Crown,
  LogOut,
  CircleHelp,
  ArrowDownUp,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import {
  pipeline,
  stageOptions,
  stageFor,
  stages,
  sources,
  today,
  csv,
  phoneNumber,
} from "./model";
import { demo } from "./demo";
import { Sticker, Avatar, Brand, StatusIcon } from "./art";
import "./style.css";
const pages = ["Lead inbox", "Follow-ups", "Insights", "Integrations"];
const icons = [Inbox, CalendarClock, ChartNoAxesCombined, Blocks];
const range = ["All time", "Today", "Last 7 days", "Last 30 days"];
const init = { owner: "", source: "", status: "", q: "", period: 0 };
let fake = import.meta.env.VITE_SAMPLE === "1";
async function api(action = "state", data) {
  if (fake) return demo(action, data);
  const res = await fetch(
    "/api/" + action,
    data
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (res.status === 401) return { login: true };
  const body = await res.json();
  if (!res.ok) throw Error(body.error || "Could not save changes.");
  if (body.demo) {
    fake = true;
    return demo(action, data);
  }
  return body;
}
function relative(ms) {
  let n = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  return n < 1
    ? "Just now"
    : n < 60
      ? n + " min ago"
      : n < 1440
        ? Math.floor(n / 60) + " hr ago"
        : n < 2880
          ? "Yesterday"
          : Math.floor(n / 1440) + " days ago";
}
const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase();
function Identity({ l }) {
  return (
    <>
      <span
        className={"initial i" + ((l.name.charCodeAt(0) + l.name.length) % 7)}
      >
        {initials(l.name)}
      </span>
      <span className="identity">
        <strong>{l.name}</strong>
        <small>{l.phone || l.email}</small>
      </span>
    </>
  );
}
function Logo() {
  const [hovered, hover] = state(false);
  const [focused, focus] = state(false);
  const [tap, play] = state(0);
  effect(() => {
    if (!tap) return;
    const timer = setTimeout(() => play(0), 1400);
    return () => clearTimeout(timer);
  }, [tap]);
  const looped = hovered || focused || !!tap;
  const circles =
    "M16 9 C16 0 2.5 0 2.5 9 C2.5 18 16 18 16 9 M18 9 C18 18 31.5 18 31.5 9 C31.5 0 18 0 18 9";
  const infinity =
    "M17 9 C10 -1 2.5 1 2.5 9 C2.5 17 10 19 17 9 M17 9 C24 19 31.5 17 31.5 9 C31.5 1 24 -1 17 9";
  return (
    <button
      type="button"
      className="logo"
      aria-label="Animate Leadloop logo"
      data-looped={looped}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hover(true);
      }}
      onPointerLeave={() => hover(false)}
      onFocus={(e) => focus(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => focus(false)}
      onClick={() => play((n) => n + 1)}
    >
      <svg aria-hidden="true" className="bloom" viewBox="0 0 48 48">
        <path
          fill="#6a36ff"
          d="M16 9a8 8 0 0 1 16 0 8 8 0 0 1 11 11 8 8 0 0 1-4 15 8 8 0 0 1-15 6 8 8 0 0 1-15-6 8 8 0 0 1-4-15A8 8 0 0 1 16 9Z"
        />
        <g transform="rotate(-12 24 23)" fill="white">
          <g key={tap ? "play" + tap : "idle"} className="eyes">
            <ellipse cx="19" cy="23" rx="3" ry="7" />
            <ellipse cx="29" cy="23" rx="3" ry="7" />
          </g>
        </g>
      </svg>
      <span aria-hidden="true" className="wordmark">
        leadl
        <svg
          className="double-o"
          viewBox="0 0 34 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.4"
          strokeLinecap="round"
        >
          <path d={looped ? infinity : circles} />
        </svg>
        p
      </span>
    </button>
  );
}
function Person({ team, id, short = false }) {
  const i = team.findIndex((t) => t.id === id);
  return i < 0 ? (
    <>
      <UserRound />
      Unassigned
    </>
  ) : (
    <>
      <Avatar index={i} />
      {short ? team[i].name.split(" ")[0] : team[i].name}
    </>
  );
}
function Picker({ children, value, options, label, change, cls = "" }) {
  return (
    <label className={"picker " + cls}>
      {children}
      <ChevronDown size={15} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.id ?? o} value={o.id ?? o}>
            {o.name ?? o}
          </option>
        ))}
      </select>
    </label>
  );
}
const Errors = createContext(null);
function Modal({ title, close, children }) {
  const el = ref(null);
  effect(() => {
    const d = el.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label={typeof title === "string" ? title : "Menu"}
      ref={el}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div className="inside">
        <header>
          {typeof title === "string" ? <h2>{title}</h2> : title}
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {useContext(Errors)}
        {children}
      </div>
    </dialog>
  );
}
function Editor({ lead = {}, team, onSave, close, busy }) {
  const [l, set] = state({
    name: "",
    phone: "",
    email: "",
    source: sources[0],
    status: stages[0],
    owner: "",
    notes: "",
    campaign: "",
    due: "",
    ...lead,
  });
  function field(k, label, type = "text", opts) {
    const args = {
      value: l[k],
      onChange: (e) => set({ ...l, [k]: e.target.value }),
    };
    return (
      <label>
        {label}
        {opts ? (
          <select {...args}>
            {opts.map((o) => (
              <option key={o.id ?? o} value={o.id ?? o}>
                {o.name ?? o}
              </option>
            ))}
          </select>
        ) : type === "area" ? (
          <textarea rows="3" maxLength="5000" {...args} />
        ) : (
          <input
            type={type}
            required={k === "name"}
            maxLength={k === "name" ? 100 : 254}
            placeholder={k === "phone" ? "+91" : undefined}
            {...args}
          />
        )}
      </label>
    );
  }
  return (
    <Modal title={l.id ? "Lead details" : "Add lead"} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(l);
        }}
      >
        {field("name", "Full name")}
        <div className="pair">
          {field("phone", "WhatsApp number", "tel")}
          {field("email", "Email", "email")}
        </div>
        <div className="pair">
          {field("status", "Status", "", stageOptions)}
          {field("owner", "Assigned to", "", [
            { id: "", name: "Unassigned" },
            ...team,
          ])}
        </div>
        <div className="pair">
          {field("source", "Source", "", sources)}
          {field("due", "Follow-up date (IST)", "date")}
        </div>
        {field("campaign", "Campaign" + (l.ad ? " · Ad " + l.ad : ""))}
        {field("notes", "Team notes", "area")}
        {l.messages?.length > 0 && (
          <div className="history">
            <strong>Incoming messages ({l.messages.length})</strong>
            {[...l.messages].reverse().map((m, i) => (
              <p key={i}>
                {m.body}
                <small>{new Date(m.time).toLocaleString("en-IN")}</small>
              </p>
            ))}
          </div>
        )}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className="primary">
            {l.id ? "Save changes" : "Add lead"}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
function App() {
  const [data, set] = state(null),
    [page, P] = state(location.hash === "#integrations" ? 3 : 0),
    [board, B] = state(false),
    [filters, F] = state(init),
    [pop, M] = state(null),
    [toast, T] = state(""),
    [err, E] = state(
      location.search.includes("error")
        ? "Google connection failed. Check permissions and try again."
        : "",
    ),
    [mobile, N] = state(false),
    [num, G] = state(0),
    [busy, W] = state(false),
    [reverse, R] = state(false);
  const search = ref(),
    seq = ref(0),
    writing = ref(false);
  const { leads = [], team = [], me = {} } = data || {};
  const filter = (obj) => {
    F((prev) => ({ ...prev, ...obj }));
    G(0);
  };
  function go(n, obj = {}) {
    P(n);
    N(false);
    M(null);
    F({ ...init, ...obj });
    G(0);
    R(false);
    window.scrollTo(0, 0);
  }
  async function run(action = "state", input, msg) {
    if (writing.current) return;
    const count = ++seq.current;
    if (input) {
      writing.current = true;
      W(true);
    }
    try {
      let next = await api(action, input);
      if (count !== seq.current) return;
      set(next);
      if (input) E("");
      if (input) {
        M(null);
        T(msg);
        if (action === "simulate" || (action === "save" && !input.id)) go(0);
      }
    } catch (e) {
      E(e.message);
    } finally {
      if (input) {
        writing.current = false;
        W(false);
      }
    }
  }
  effect(() => {
    run();
    const tick = setInterval(() => {
      if (!document.hidden) run();
    }, 15000);
    function slash(e) {
      if (
        e.key === "/" &&
        !document.querySelector("dialog") &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === "Escape") N(false);
    }
    window.addEventListener("keydown", slash);
    return () => {
      clearInterval(tick);
      window.removeEventListener("keydown", slash);
    };
  }, []);
  effect(() => {
    if (toast) {
      const id = setTimeout(() => T(""), 3200);
      return () => clearTimeout(id);
    }
  }, [toast]);
  effect(() => {
    document.title = pages[page] + " | Leadloop";
  }, [page]);
  const warning = err && (
    <div role="alert" className="error">
      {err}
      <button onClick={() => E("")} aria-label="Dismiss error">
        <X />
      </button>
    </div>
  );
  if (!data || data.login)
    return (
      <main className="login">
        <Logo />
        {warning}
        {data?.login ? (
          <>
            <h1>Team sign-in</h1>
            {location.search.includes("error") && (
              <p>
                Sign-in failed. Check your Google account and the team
                allowlist.
              </p>
            )}
            <a className="primary" href="/auth/login">
              Continue with Google
            </a>
          </>
        ) : (
          <p>Opening your workspace…</p>
        )}
      </main>
    );
  const close = () => {
    M(null);
    E("");
  };
  const save = (l) => run("save", l, l.id ? "Lead updated" : "Lead added");
  const edit = (l) => M({ kind: "edit", l });
  const due = leads.filter((l) => l.due && l.due <= today()).length;
  const { period, q, status, source, owner } = filters;
  const days = [0, 1, 7, 30][period];
  const base = leads.filter(
    (l) =>
      (!days ||
        today(l.created) >= today(Date.now() - (days - 1) * 86400000)) &&
      (!owner || owner === (l.owner || "none")) &&
      (!source || source === l.source) &&
      (!q ||
        [
          l.name,
          l.phone,
          l.email,
          stageFor(l.status).label,
          stageFor(l.status).heading,
          l.status,
          l.campaign,
          l.notes,
          l.ad,
          l.phone.replace(/\D/g, ""),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase().trim())) &&
      (!page || page !== 1 || l.due),
  );
  const total = (s) => base.filter((l) => l.status === s).length;
  const list = base
    .filter((l) => !status || status === l.status)
    .sort(
      (a, b) =>
        (reverse ? -1 : 1) *
        ((page === 1 ? a.due.localeCompare(b.due) : 0) ||
          b.updated - a.updated),
    );
  const countPages = Math.max(1, Math.ceil(list.length / 10)),
    current = Math.min(countPages - 1, num);
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv(list, team)], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "Leadloop-" + today() + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function badge(l) {
    return (
      <Picker
        label={"Status for " + l.name}
        value={l.status}
        options={stageOptions}
        change={(status) => save({ ...l, status })}
        cls={"badge s" + stages.indexOf(l.status)}
      >
        <StatusIcon id={l.status} />
        {stageFor(l.status).label}
      </Picker>
    );
  }
  function ownerSelect(l) {
    return (
      <Picker
        label={"Assign " + l.name}
        options={[{ id: "", name: "Unassigned" }, ...team]}
        value={l.owner}
        change={(owner) => save({ ...l, owner })}
        cls="person"
      >
        <Person team={team} id={l.owner} short />
      </Picker>
    );
  }
  const side = (
    <>
      <div className="brandline">
        <Logo />
        <button
          className="icon mobile"
          onClick={() => N(false)}
          aria-label="Close menu"
        >
          <X />
        </button>
      </div>
      <nav>
        <div className="sub">Workspace</div>
        {pages.map((p, i) => {
          const Icon = icons[i];
          return (
            <button
              key={p}
              className={page === i ? "active" : ""}
              onClick={() => go(i)}
              aria-current={page === i ? "page" : undefined}
            >
              <Icon />
              {p}
              {i === 1 && due > 0 && <b>{due}</b>}
            </button>
          );
        })}
      </nav>
      <nav className="team">
        <div className="sub">
          Team members
          <button
            aria-label="View team profiles"
            title="View team profiles"
            onClick={() => M({ kind: "team" })}
          >
            <Users size={16} />
          </button>
        </div>
        {team.map((t, i) => (
          <button
            key={t.id}
            className={owner === t.id ? "chosen" : ""}
            onClick={() => go(0, owner === t.id ? {} : { owner: t.id })}
          >
            <Avatar index={i} />
            <span className="profile-copy">
              <strong>
                {t.name}
                {t.admin && (
                  <Crown
                    className="crown"
                    size={14}
                    aria-label="Admin"
                    role="img"
                  />
                )}
              </strong>
              {t.title && <small>{t.title}</small>}
            </span>
          </button>
        ))}
      </nav>
      <div className="bottom">
        {data.demo && (
          <button className="demotag" onClick={() => M({ kind: "demo" })}>
            <span />
            Demo workspace
          </button>
        )}
        <button onClick={() => M({ kind: "help" })}>
          <CircleHelp />
          Help & shortcuts
        </button>
        <button className="account" onClick={() => M({ kind: "team" })}>
          <Avatar index={team.findIndex((t) => t.id === me.id)} />
          <span>
            {me.name}
            <small>{data.admin ? "Workspace admin" : "Team member"}</small>
          </span>
          <Settings size={17} />
        </button>
      </div>
    </>
  );
  return (
    <Errors.Provider value={warning}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="shell">
        <aside>{side}</aside>
        {mobile && (
          <Modal title={<Logo />} close={() => N(false)}>
            <div
              className="mobnav"
              onClick={(e) => {
                if (e.target.closest("button")) N(false);
              }}
            >
              {side}
            </div>
          </Modal>
        )}
        <main id="content">
          <header className="top">
            <button
              className="icon mobile"
              onClick={() => N(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <h1>
              {pages[page]}
              {page === 0 && (
                <svg aria-hidden="true" viewBox="0 0 30 30">
                  <path
                    d="M5 15 7 4m5 15 11-12m-7 19 11-3"
                    stroke="#7651ff"
                    strokeWidth="3.8"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </h1>
            {page !== 3 && (
              <div className="toptools">
                <Picker
                  cls="outline"
                  label="Date created"
                  options={range.map((name, id) => ({ id, name }))}
                  value={period}
                  change={(v) => filter({ period: +v })}
                >
                  <CalendarDays size={17} />
                  {range[period]}
                </Picker>
                <button className="primary" onClick={() => edit()}>
                  <Plus />
                  Add lead
                </button>
              </div>
            )}
          </header>
          {!pop && warning}
          <div role="status">
            {toast && (
              <div className="toast">
                <Check />
                {toast}
              </div>
            )}
          </div>
          {page === 0 && (
            <section aria-label="Filter by status" className="cards">
              {stages.map((s, i) => (
                <button
                  key={s}
                  className={"stage s" + i}
                  title={pipeline[i].meaning}
                  style={{ "--bg": pipeline[i].color }}
                  aria-pressed={s === status}
                  onClick={() => filter({ status: s === status ? "" : s })}
                >
                  <span>{pipeline[i].heading}</span>
                  <strong data-large={total(s) > 99}>{total(s)}</strong>
                  <Sticker id={s} />
                </button>
              ))}
            </section>
          )}
          {page === 1 && (
            <p>
              {due} due today or overdue across the team. Mark a follow-up done
              to clear its date.
            </p>
          )}
          {page < 2 && (
            <>
              <div className="toolbar">
                <div className="tabs">
                  {[Sheet, Columns3].map((Icon, i) => (
                    <button
                      key={i}
                      aria-pressed={board === !!i}
                      onClick={() => B(!!i)}
                    >
                      <Icon size={18} />
                      {i ? "Board" : "Sheet"}
                    </button>
                  ))}
                </div>
                <div className="tools">
                  <label className="search">
                    <Search size={18} />
                    <input
                      ref={search}
                      type="search"
                      placeholder="Search leads..."
                      aria-label="Search leads"
                      value={q}
                      onChange={(e) => filter({ q: e.target.value })}
                    />
                    {!q && <kbd>/</kbd>}
                  </label>
                  <button
                    className="outline"
                    onClick={() => M({ kind: "filter" })}
                    aria-label="Filters"
                  >
                    <SlidersHorizontal size={17} />
                    <span>Filter</span>
                  </button>
                  <button
                    className="outline"
                    title="Export CSV"
                    aria-label="Export CSV"
                    onClick={download}
                  >
                    <Download size={18} />
                  </button>
                </div>
              </div>
              {(owner || source || status || period > 0 || q) && (
                <div className="chips">
                  {["owner", "source", "status", "period", "q"].map((k) =>
                    filters[k] ? (
                      <button key={k} onClick={() => filter({ [k]: init[k] })}>
                        {k === "period"
                          ? range[period]
                          : k === "owner"
                            ? team.find((t) => t.id === owner)?.name ||
                              "Unassigned"
                            : k === "status"
                              ? stageFor(status).heading
                              : filters[k]}{" "}
                        <X size={14} />
                      </button>
                    ) : null,
                  )}
                  <button onClick={() => filter(init)}>Clear filters</button>
                </div>
              )}
              {!list.length ? (
                <div className="empty">
                  <Sticker id="No response" />
                  <h2>
                    {page === 1 ? "No follow-ups here" : "No matches here"}
                  </h2>
                  <p>
                    {base.length || owner || source || period || q || status
                      ? "Try clearing your filters."
                      : page === 1
                        ? "Set a date in lead details to schedule a follow-up."
                        : "Add a lead or connect your WhatsApp Business number."}
                  </p>
                </div>
              ) : board ? (
                <div className="board">
                  {stages
                    .filter((s) => !status || s === status)
                    .map((s, i) => (
                      <section key={s} className={"s" + stages.indexOf(s)}>
                        <h3>
                          {stageFor(s).heading} · {total(s)}
                        </h3>
                        {list
                          .filter((l) => l.status === s)
                          .map((l) => (
                            <article key={l.id}>
                              <button className="name" onClick={() => edit(l)}>
                                <Identity l={l} />
                              </button>
                              <div className="source">
                                <Brand type={l.source} />
                                {l.source}
                              </div>
                              {l.due && <small>Follow up · {l.due}</small>}
                              {badge(l)}
                              {ownerSelect(l)}
                            </article>
                          ))}
                      </section>
                    ))}
                </div>
              ) : (
                <div className="grid">
                  <table>
                    <thead>
                      <tr>
                        <th>Lead name</th>
                        <th>Source</th>
                        <th>Status</th>
                        <th>Assigned to</th>
                        <th
                          aria-sort={
                            (page === 1 ? !reverse : reverse)
                              ? "ascending"
                              : "descending"
                          }
                        >
                          <button onClick={() => R(!reverse)}>
                            {page === 1 ? "Follow-up" : "Last activity"}
                            <ArrowDownUp size={14} />
                          </button>
                        </th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.slice(current * 10, current * 10 + 10).map((l) => (
                        <tr key={l.id}>
                          <td>
                            <button className="name" onClick={() => edit(l)}>
                              <Identity l={l} />
                            </button>
                          </td>
                          <td>
                            <div className="source">
                              <Brand type={l.source} />
                              {l.source}
                            </div>
                          </td>
                          <td>{badge(l)}</td>
                          <td>{ownerSelect(l)}</td>
                          <td
                            className="time"
                            title={new Date(l.updated).toLocaleString()}
                          >
                            {page === 1 ? (
                              <span className={l.due < today() ? "late" : ""}>
                                {l.due === today() ? "Today" : l.due}
                              </span>
                            ) : (
                              relative(l.updated)
                            )}
                          </td>
                          <td>
                            <div className="actions">
                              {page === 1 ? (
                                <button
                                  title="Mark done"
                                  aria-label={"Mark done for " + l.name}
                                  onClick={() => save({ ...l, due: "" })}
                                >
                                  <Check />
                                </button>
                              ) : null}
                              {l.phone && !data.demo ? (
                                <a
                                  title="Open WhatsApp"
                                  aria-label={"WhatsApp " + l.name}
                                  target="_blank"
                                  rel="noreferrer"
                                  href={"https://wa.me/" + phoneNumber(l.phone)}
                                >
                                  <Whats />
                                </a>
                              ) : (
                                <button
                                  title="WhatsApp"
                                  aria-label={"WhatsApp " + l.name}
                                  onClick={() =>
                                    l.phone ? M({ kind: "wa", l }) : edit(l)
                                  }
                                >
                                  <Whats />
                                </button>
                              )}
                              <button
                                title="Gmail draft"
                                aria-label={"Email " + l.name}
                                onClick={() =>
                                  l.email ? M({ kind: "email", l }) : edit(l)
                                }
                              >
                                <Mail size={18} />
                              </button>
                              <button
                                title="View and edit"
                                aria-label={"View and edit " + l.name}
                                onClick={() => edit(l)}
                              >
                                <Ellipsis />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <footer className="pagination">
                    <span>
                      {current * 10 + 1}–
                      {Math.min(list.length, current * 10 + 10)} of{" "}
                      {list.length} leads
                    </span>
                    <button
                      aria-label="Previous page"
                      disabled={!current}
                      onClick={() => G(current - 1)}
                    >
                      <ChevronLeft />
                    </button>
                    {current + 1} / {countPages}
                    <button
                      aria-label="Next page"
                      disabled={current + 1 >= countPages}
                      onClick={() => G(current + 1)}
                    >
                      <ChevronRight />
                    </button>
                  </footer>
                </div>
              )}
            </>
          )}
          {page === 2 && (
            <Insights leads={base} team={team} go={go} period={period} />
          )}
          {page === 3 && (
            <Links
              data={data}
              run={run}
              busy={busy}
              info={() => M({ kind: "demo" })}
            />
          )}
        </main>
      </div>
      {pop?.kind === "edit" ? (
        <Editor
          lead={pop.l}
          team={team}
          busy={busy}
          onSave={save}
          close={close}
        />
      ) : (
        pop && (
          <Modal
            title={
              {
                team: "Your team",
                demo: "Demo workspace",
                filter: "Filter leads",
                help: "Help & shortcuts",
                email: "Gmail draft",
                wa: "WhatsApp preview",
              }[pop.kind]
            }
            close={close}
          >
            {pop.kind === "filter" && (
              <Filter
                filters={filters}
                team={team}
                apply={(obj) => {
                  filter(obj);
                  close();
                }}
              />
            )}
            {pop.kind === "team" && (
              <>
                <div className="roster">
                  {team.map((t, index) => (
                    <div className="teammate" key={t.id}>
                      <Avatar index={index} />
                      <div className="profile-copy">
                        <strong>{t.name}</strong>
                        {t.title && (
                          <small>
                            {t.title} · {t.area}
                          </small>
                        )}
                      </div>
                      <span className={t.admin ? "access admin" : "access"}>
                        {t.admin && <Crown size={14} aria-hidden="true" />}
                        {t.admin ? "Admin" : "Member"}
                      </span>
                    </div>
                  ))}
                </div>
                <p>
                  {data.demo
                    ? "These profiles are for the demo. Signing in and team access require the live workspace."
                    : "Choose a name in the sidebar to see that teammate’s leads."}
                </p>
                {!data.demo && (
                  <button className="outline" onClick={() => run("logout", {})}>
                    <LogOut />
                    Sign out
                  </button>
                )}
              </>
            )}
            {pop.kind === "demo" && (
              <>
                <p>
                  These sample leads are saved only in this browser. Use
                  fictional details here. Live connections require the server
                  version.
                </p>
                <button
                  className="outline"
                  onClick={() => {
                    run("reset", {}, "Sample data restored");
                    go(0);
                  }}
                >
                  <RefreshCw />
                  Reset demo data
                </button>
              </>
            )}
            {pop.kind === "help" && (
              <>
                <p>
                  Choose a coloured card to focus on one status. Choose it again
                  to see all leads.
                </p>
                <dl className="key">
                  {pipeline.map(({ id, label, meaning }, i) => (
                    <div key={id} className={"s" + i}>
                      <dt>
                        <StatusIcon id={id} />
                        {label}
                      </dt>
                      <dd>{meaning}</dd>
                    </div>
                  ))}
                </dl>
                <p>
                  Open a name to add notes, review messages or set a follow-up.
                  Change a status or assignee directly in the sheet or board.
                </p>
                <p>
                  Press <kbd>/</kbd> to search or <kbd>Esc</kbd> to close a
                  dialog. Dates use India time.
                </p>
                <a
                  href="https://github.com/theprathambatra/Project-Manager#readme"
                  target="_blank"
                  rel="noreferrer"
                >
                  Setup guide
                </a>
              </>
            )}
            {pop.kind === "wa" && (
              <>
                <p>
                  In the live workspace, this opens a chat with {pop.l.name}.
                  Demo numbers are fictional.
                </p>
                <button className="primary" onClick={() => edit(pop.l)}>
                  View lead
                </button>
              </>
            )}
            {pop.kind === "email" && (
              <Email data={data} l={pop.l} busy={busy} run={run} go={go} />
            )}
          </Modal>
        )
      )}
    </Errors.Provider>
  );
}
function Whats() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M3 21l1.3-4.7A9.3 9.3 0 1 1 8 20Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8.1 6.9q-3 2.3.8 7t7.6 2.5q1.4-1.4.3-2l-2.4-1.3-1.4 1.2q-2.6-1.2-3.4-3.5l1-1.2L9.3 7Z"
      />
    </svg>
  );
}
createRoot(document.getElementById("root")).render(<App />);
function Filter({ filters, team, apply }) {
  const [f, S] = state(filters);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(f);
      }}
    >
      {[
        ["status", "Status", stageOptions],
        ["owner", "Assigned to", [{ id: "none", name: "Unassigned" }, ...team]],
        ["source", "Source", sources],
      ].map(([k, title, options]) => (
        <label key={k}>
          {title}
          <select
            value={f[k]}
            onChange={(e) => S({ ...f, [k]: e.target.value })}
          >
            <option value="">All</option>
            {options.map((o) => (
              <option key={o.id || o} value={o.id || o}>
                {o.name || o}
              </option>
            ))}
          </select>
        </label>
      ))}
      <footer>
        <button type="button" onClick={() => apply(init)}>
          Reset all
        </button>
        <button className="primary">Apply filters</button>
      </footer>
    </form>
  );
}
function Email({ data, l, busy, run, go }) {
  const [subject, S] = state("Following up on your enquiry"),
    [body, B] = state(
      "Hi " +
        l.name.split(" ")[0] +
        ",\n\nThanks for reaching out! When would be a good time for a quick call?\n\n" +
        data.me.name,
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(
          "draft",
          { id: l.id, email: l.email, subject, body },
          "Draft saved in Gmail",
        );
      }}
    >
      <p>To · {l.email}</p>
      <label>
        Subject
        <input
          required
          maxLength={200}
          value={subject}
          onChange={(e) => S(e.target.value)}
        />
      </label>
      <label>
        Message
        <textarea
          required
          rows={7}
          maxLength={5000}
          value={body}
          onChange={(e) => B(e.target.value)}
        />
      </label>
      {data.gmail ? (
        <>
          <p>Review and send it from Gmail. No email is sent here.</p>
          <button className="primary" disabled={busy}>
            Save Gmail draft
          </button>
        </>
      ) : data.demo ? (
        <>
          <p>
            This preview stays in your browser. Connect Gmail in the live
            workspace to save drafts.
          </p>
          <button
            className="primary"
            type="button"
            onClick={async (e) => {
              const b = e.currentTarget;
              try {
                await navigator.clipboard.writeText(subject + "\n\n" + body);
                b.textContent = "Copied";
              } catch {
                b.textContent = "Select text to copy manually";
              }
            }}
          >
            Copy draft
          </button>
        </>
      ) : (
        <button type="button" className="primary" onClick={() => go(3)}>
          Connect Gmail
        </button>
      )}
    </form>
  );
}
function Insights({ leads, team, go, period }) {
  return (
    <>
      <p>
        {leads.length} enquiries · {leads.filter((l) => !l.owner).length}{" "}
        unassigned
      </p>
      <div className="insights">
        {[
          ["Source", "source", sources],
          [
            "Status",
            "status",
            pipeline.map(({ heading, id }) => ({ name: heading, id })),
          ],
          ["Owner", "owner", [...team, { name: "Unassigned", id: "none" }]],
        ].map(([name, k, opts]) => (
          <section key={k}>
            <h2>{name}</h2>
            {opts.map((o, i) => {
              const v = o.id || o,
                n = leads.filter((l) => (l[k] || "none") === v).length;
              return (
                <button
                  className={"s" + (i % stages.length)}
                  key={v}
                  onClick={() => go(0, { [k]: v, period })}
                >
                  {o.name || o}
                  <strong>{n}</strong>
                  <span>
                    <i
                      style={{ width: (100 * n) / (leads.length || 1) + "%" }}
                    />
                  </span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
function Links({ data: d, run, busy, info }) {
  const docs = "https://github.com/theprathambatra/Project-Manager#live-setup";
  return (
    <div className="links">
      {d.demo && (
        <p>Preview mode · Use the server version to connect your accounts.</p>
      )}
      {["WhatsApp", "Gmail", "Google Sheets"].map((name, i) => (
        <section key={name}>
          <Brand type={name} />
          <div>
            <h2>{i === 0 ? "Instagram Ads to WhatsApp" : name}</h2>
            <p>
              {
                [
                  "Capture incoming WhatsApp enquiries with ad details when available.",
                  "Save a follow-up as a draft in your Gmail account. You decide when to send it.",
                  "Mirror all leads into a new Google spreadsheet. Make changes in Leadloop.",
                ][i]
              }
            </p>
            {!d.demo && (
              <strong>
                {
                  [
                    d.lastEvent
                      ? "Last message received " + relative(d.lastEvent)
                      : d.meta
                        ? "Configured · waiting for a message"
                        : "Setup required",
                    d.gmail ? "Connected to " + d.me.id : "Not connected",
                    d.sheetError
                      ? "Sync failed · retry or reconnect"
                      : d.synced
                        ? "Last synced " + relative(d.synced)
                        : d.sheets
                          ? "Sync pending"
                          : "Not connected",
                  ][i]
                }
              </strong>
            )}
          </div>
          <div className="linkbuttons">
            {i === 0 && d.demo && (
              <button
                className="primary"
                onClick={() =>
                  run("simulate", {}, "Sample WhatsApp enquiry added")
                }
              >
                Simulate enquiry
              </button>
            )}
            {i === 0 ? (
              <a
                className="outline"
                href={docs}
                target="_blank"
                rel="noreferrer"
              >
                Setup guide
                <ExternalLink size={16} />
              </a>
            ) : d.demo ? (
              <button className="outline" onClick={info}>
                Preview info
              </button>
            ) : i === 2 && !d.admin ? (
              <p>Managed by admin</p>
            ) : (
              <>
                {i === 2 && d.sheetId && (
                  <a
                    className="outline"
                    target="_blank"
                    rel="noreferrer"
                    href={"https://docs.google.com/spreadsheets/d/" + d.sheetId}
                  >
                    Open sheet
                  </a>
                )}
                {i === 2 && d.sheets && (
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => run("sync", {}, "Sheet synced")}
                  >
                    Sync now
                  </button>
                )}
                {i === 1 && d.gmail && (
                  <a
                    className="outline"
                    href={
                      "https://mail.google.com/mail/u/?authuser=" +
                      encodeURIComponent(d.me.id) +
                      "#drafts"
                    }
                    rel="noreferrer"
                    target="_blank"
                  >
                    View drafts
                  </a>
                )}
                {i === 2 && !d.sheetOwner ? (
                  <p>Connection managed by the workspace owner</p>
                ) : (
                  <>
                    <a
                      className="primary"
                      href={"/auth/" + (i === 1 ? "gmail" : "sheets")}
                    >
                      {(i === 1 ? d.gmail : d.sheets) ? "Reconnect" : "Connect"}
                    </a>
                    {(i === 1 ? d.gmail : d.sheets) && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          run(
                            "disconnect",
                            { service: i === 1 ? "gmail" : "sheets" },
                            "Connection removed",
                          )
                        }
                      >
                        Disconnect
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
