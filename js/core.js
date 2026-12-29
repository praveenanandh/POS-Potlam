const $ = (id) => document.getElementById(id),
  money = (n) => "$" + (n / 100).toFixed(2),
  esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let state,
  who,
  started,
  cat = 0,
  draft,
  index,
  method,
  scrollY0 = 0,
  contact = {},
  tab = 0,
  route = "menu";
const users = [
  ["Arthur Miller", "Server", "arthur@example.com", "101"],
  ["William Shakespeare", "Shift lead", "william@example.com", "102"],
];
const read = (k, d) => {
    try {
      return JSON.parse(localStorage["dd3" + k]) ?? d;
    } catch {
      return d;
    }
  },
  write = (k, v) => (localStorage["dd3" + k] = JSON.stringify(v));
const clock = (t) =>
    new Date(t).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  day = (t) =>
    new Date(t).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  duration = (ms) =>
    Math.floor(ms / 3600000) +
    "h " +
    (Math.floor(ms / 60000) % 60) +
    "m " +
    (Math.floor(ms / 1000) % 60) +
    "s";
const field = (label, key, type = "text", attr = "required", value = "") =>
  "<label class=field>" +
  label +
  '<input name="' +
  key +
  '" type="' +
  type +
  '" ' +
  attr +
  ' value="' +
  esc(value).replaceAll('"', "&quot;") +
  '"></label>';
const types = ["Dine in", "Takeaway", "Online"],
  qty = () => state.lines.reduce((s, l) => s + l.q, 0),
  photo = (id) => "";
const starting = (id) =>
  items[id][1]
    ? money(items[id][1])
    : productIds[id] == "1001"
      ? "Check price"
      : "From " +
        money(
          Math.min(
            ...groups[
              items[id].slice(3).find((k) => groups[k][1] && groups[k][3].every((v) => v[1]))
            ][3].map((o) => o[1]),
          ),
        );
const choices = (l) => Object.entries(l.opt).flatMap(([k, v]) => v.map((i) => groups[k][3][i])),
  cost = (l) => l.q * (items[l.id][1] + choices(l).reduce((s, o) => s + o[1], 0)),
  subtotal = () => state.lines.reduce((s, l) => s + cost(l), 0),
  tax = () => Math.round(subtotal() * 0.08),
  total = () => subtotal() + tax() + fee();
let undoTask,
  noticeTimer,
  editOrigin,
  baseline = "",
  pendingAction,
  editingFromCart = false,
  searchY = 0,
  wasSearching = false;
const compactCart = matchMedia("(max-width:820px)");
const signature = (l) =>
  JSON.stringify([
    l.id,
    l.note.trim(),
    Object.entries(l.opt)
      .filter(([, v]) => v.length)
      .sort(),
  ]);
