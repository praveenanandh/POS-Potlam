function findStreet(term, zip = "", exact = false) {
  let m = norm(term).match(/^(?:(\d+)\s+)?(.+)$/);
  if (!m) return [];
  let n = +m[1],
    part = m[2],
    rows = [],
    seen = new Set();
  for (let [name, z, lo, hi, x, y, u, v] of segments) {
    if ((zip && zip !== z) || seen.has(name + z)) continue;
    if (
      n &&
      (n < Math.min(lo, hi) - 2 ||
        n > Math.max(lo, hi) + 2 ||
        (lo % 2 === hi % 2 && n % 2 !== lo % 2))
    )
      continue;
    if (exact ? !n || part !== norm(name) : !norm(name).startsWith(part)) continue;
    let t = lo === hi ? 0.5 : Math.max(0, Math.min(1, (n - lo) / (hi - lo))),
      km = Math.hypot(83.74 * (x + t * (u - x) + 73.49584), 111.19 * (y + t * (v - y) - 41.283785));
    rows.push([(n ? n + " " : "") + name, z, towns[z], n ? Math.round(km * 10) / 10 : null]);
    seen.add(name + z);
    if (rows.length === 6) break;
  }
  return rows;
}
function addr(prefix, label, required) {
  let need = required ? "required " : "",
    str = prefix + "Street",
    city = prefix + "City",
    zip = prefix + "Zip";
  return (
    "<h2 class=groupTitle>" +
    label +
    "</h2><small>Type a US address to search with Photon.</small>" +
    field(
      "Street",
      str,
      "text",
      need +
        "autocomplete=off role=combobox aria-autocomplete=list aria-expanded=false aria-controls=" +
        prefix +
        "Results id=" +
        str +
        ' onkeydown="streetKey(event)" oninput="suggest(this)" onclick="if(!lookup)suggest(this)"',
      contact[str],
    ) +
    "<div class=addressRow>" +
    field("City", city, "text", need, contact[city]) +
    field(
      "State",
      prefix + "State",
      "text",
      need +
        'autocapitalize=characters maxlength=2 pattern="[A-Za-z]{2}" oninput="this.value=this.value.toUpperCase()"',
      contact[prefix + "State"],
    ) +
    field(
      "ZIP code",
      zip,
      "text",
      need + 'inputmode=numeric maxlength=5 pattern="[0-9]{5}"',
      contact[zip],
    ) +
    "</div>"
  );
}
function billing() {
  $("billing").innerHTML = contact.same === false ? addr("bill", "Billing address", true) : "";
}
const norm = (v) =>
  (v || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(
      /\b(street|road|avenue|lane|drive|court|boulevard|ridge|place|circle|terrace)$/,
      (v) =>
        ({
          street: "st",
          road: "rd",
          avenue: "ave",
          lane: "ln",
          drive: "dr",
          court: "ct",
          boulevard: "blvd",
          ridge: "rdg",
          place: "pl",
          circle: "cir",
          terrace: "ter",
        })[v],
    );
let lookup = null;
function dismissStreet() {
  if (!lookup) return;
  clearTimeout(lookup.timer);
  lookup.controller.abort();
  lookup.el.setAttribute("aria-expanded", "false");
  lookup.el.removeAttribute("aria-activedescendant");
  lookup.box.remove();
  lookup = null;
}
function placeStreet() {
  if (!lookup) return;
  let { el, box } = lookup,
    r = el.getBoundingClientRect(),
    low = innerHeight - (matchMedia("(max-width:1024px)").matches ? 80 : 10),
    high = $("page").querySelector(".pageHead").getBoundingClientRect().bottom + 4;
  if (r.bottom < high || r.top > low) {
    dismissStreet();
    return;
  }
  let below = low - r.bottom - 6,
    above = r.top - high - 6,
    up = below < 210 && above > below;
  Object.assign(box.style, {
    left: r.left + "px",
    width: r.width + "px",
    maxHeight: Math.max(80, Math.min(274, up ? above : below)) + "px",
    bottom: up ? innerHeight - r.top + 6 + "px" : "auto",
    top: up ? "auto" : r.bottom + 6 + "px",
  });
}
window.addEventListener("resize", placeStreet);
$("page").addEventListener("scroll", placeStreet);
document.addEventListener(
  "pointerdown",
  (e) => {
    if (lookup && e.target !== lookup.el && !lookup.box.contains(e.target)) dismissStreet();
  },
  true,
);
document.addEventListener("focusin", (e) => {
  if (lookup && e.target !== lookup.el && !lookup.box.contains(e.target)) dismissStreet();
});
function selectStreet(a) {
  if (!lookup) return;
  let { prefix, el } = lookup,
    f = $("detailsForm");
  dismissStreet();
  el.value = a[0];
  f[prefix + "Zip"].value = a[1];
  f[prefix + "City"].value = a[2];
  f[prefix + "State"].value = a[4] || "CT";
  if (prefix === "home") contact.place = a;
  capture();
  if (a[3] == null) {
    el.focus();
    el.setSelectionRange(0, 0);
  } else f[prefix + (a[1] ? "City" : "Zip")].focus({ preventScroll: true });
}
function streetKey(e) {
  if (!lookup || lookup.el !== e.target) return;
  let o = lookup;
  if (e.key === "Escape" || e.key === "Tab") {
    dismissStreet();
    return;
  }
  if (e.key === "Enter" && o.rows.length) {
    e.preventDefault();
    selectStreet(o.rows[Math.max(0, o.active)]);
    return;
  }
  if (!["ArrowDown", "ArrowUp"].includes(e.key) || !o.rows.length) return;
  e.preventDefault();
  o.active = (o.active + (e.key === "ArrowDown" ? 1 : -1) + o.rows.length) % o.rows.length;
  Array.from(o.box.querySelectorAll("button")).forEach((b, i) => {
    b.setAttribute("aria-selected", i === o.active);
    if (i === o.active) {
      o.el.setAttribute("aria-activedescendant", b.id);
      b.scrollIntoView({ block: "nearest" });
    }
  });
}
function renderStreets(o, rows, info) {
  if (o !== lookup) return;
  o.rows = rows;
  o.active = -1;
  o.box.replaceChildren();
  o.el.removeAttribute("aria-activedescendant");
  rows.forEach((a, i) => {
    let b = document.createElement("button");
    b.type = "button";
    b.tabIndex = -1;
    b.id = "suggestion" + i;
    b.setAttribute("role", "option");
    let text = document.createElement("span"),
      city = document.createElement("small");
    text.textContent = a[0];
    city.textContent = a[2] + ", " + (a[4] || "CT") + " " + a[1];
    text.append(city);
    b.append(text);
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => selectStreet(a);
    o.box.append(b);
  });
  let note = document.createElement("small");
  note.textContent = info;
  o.box.append(note);
  placeStreet();
}
const usaNames =
  "Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Puerto Rico|Guam|United States Virgin Islands|American Samoa|Northern Mariana Islands".split(
    "|",
  );
const usaCodes =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR GU VI AS MP".split(
    " ",
  );
function kmFromDiner(lon, lat) {
  const rad = Math.PI / 180,
    from = 41.2834078 * rad;
  const a =
    Math.sin((lat * rad - from) / 2) ** 2 +
    Math.cos(from) * Math.cos(lat * rad) * Math.sin(((lon + 73.496988) * rad) / 2) ** 2;
  return Math.round(127420 * Math.asin(Math.min(1, Math.sqrt(a)))) / 10;
}
function suggest(el) {
  dismissStreet();
  let query = el.value.trim(),
    prefix = el.name.slice(0, 4);
  if (query.length < 2) return;
  let box = document.createElement("div");
  box.className = "streetMenu";
  box.id = prefix + "Results";
  box.setAttribute("role", "listbox");
  document.body.append(box);
  el.setAttribute("aria-expanded", "true");
  let o = (lookup = { box, el, prefix, controller: new AbortController(), rows: [], active: -1 });
  let local = findStreet(query);
  renderStreets(
    o,
    [],
    query.length < 3 ? "Keep typing a US street address" : "Searching US addresses…",
  );
  if (query.length < 3) return;
  o.timer = setTimeout(async () => {
    try {
      let timeout = setTimeout(() => o.controller.abort(), 5000);
      let params = new URLSearchParams({ q: query, countrycode: "us", limit: "12", lang: "en" });
      let res = await fetch(
        "https://photon.komoot.io/api/?" + params.toString().replaceAll("+", "%20"),
        { signal: o.controller.signal, referrerPolicy: "no-referrer", credentials: "omit" },
      );
      if (!res.ok) throw Error();
      let data = await res.json();
      clearTimeout(timeout);
      if (lookup !== o || o.active >= 0 || box.scrollTop > 0) return;
      let rows = [],
        keys = new Set();
      for (let feature of data.features) {
        let p = feature.properties,
          city = p.city || p.town || p.village || p.locality || p.district || p.county,
          street = p.street || (p.type === "street" ? p.name : "");
        let stateCode =
          usaCodes[usaNames.indexOf(p.state)] || (usaCodes.includes(p.state) ? p.state : "");
        if (!city || !street || !stateCode || String(p.countrycode).toUpperCase() !== "US")
          continue;
        let [lon, lat] = feature.geometry.coordinates;
        let km = p.housenumber ? kmFromDiner(lon, lat) : null;
        let a = [
            (p.housenumber ? p.housenumber + " " : "") + street,
            String(p.postcode || "").slice(0, 5),
            city,
            km,
            stateCode,
          ],
          key = norm(a[0]) + a[1] + city + stateCode;
        if (!keys.has(key)) {
          keys.add(key);
          rows.push(a);
        }
      }
      if (rows.length)
        renderStreets(
          o,
          rows.sort((a, b) => Number(a[3] == null) - Number(b[3] == null)),
          "Photon · © OpenStreetMap contributors",
        );
      else
        renderStreets(
          o,
          local,
          local.length
            ? "Connecticut street estimates only · Try adding city and state"
            : "No match. Include the house number, city and state.",
        );
    } catch {
      if (o === lookup)
        renderStreets(
          o,
          local,
          local.length
            ? "Offline · Connecticut street estimates only"
            : "Live search unavailable. Enter the address manually or retry.",
        );
    }
  }, 320);
}
const addressText = (p) =>
  [
    contact[p + "Street"],
    contact[p + "City"],
    [contact[p + "State"], contact[p + "Zip"]].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .map(esc)
    .join(", ");
