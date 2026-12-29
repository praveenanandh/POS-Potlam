function unselect(k) {
  document.querySelectorAll("#editor input[name=" + k + "]").forEach((e) => (e.checked = false));
  update();
}
function home() {
  filter(0);
  document.body.classList.remove("open");
}
function filter(i) {
  if (document.body.classList.contains("editing")) return;
  wasSearching = false;
  cat = i;
  $("query").value = "";
  menu();
  $("grid").scrollTop = 0;
  $("categories").children[i].scrollIntoView({ block: "nearest", inline: "nearest" });
}
function closeVariants() {
  $("variants")?.remove();
}
function alterItem(id, delta) {
  closeVariants();
  const rows = state.lines.map((l, i) => ({ l, i })).filter((r) => r.l.id === id);
  if (!rows.length) return pick(id);
  if (rows.length === 1) return change(rows[0].i, delta);
  let box = document.createElement("div");
  box.id = "variants";
  box.innerHTML =
    "<div class=row><b>" +
    (delta > 0 ? "Which one should we repeat?" : "Which one should we reduce?") +
    '</b><button class="push icon" aria-label="Cancel" onclick="closeVariants()">' +
    icon("close") +
    "</button></div>" +
    rows
      .map(
        ({ l, i }) =>
          '<button class=variant onclick="change(' +
          i +
          "," +
          delta +
          ')"><span>' +
          l.q +
          " × " +
          (choices(l)
            .map((o) => o[0])
            .join(", ") || "Standard") +
          (l.note ? "<small>" + esc(l.note) + "</small>" : "") +
          "</span>" +
          icon(delta > 0 ? "plus" : l.q === 1 ? "trash" : "minus") +
          "</button>",
      )
      .join("");
  $("tile" + id).append(box);
  box.scrollIntoView({ block: "nearest" });
}
let gridKey = "",
  lastCounts = new Map();
function menu() {
  let term = $("query").value.trim().toLowerCase(),
    selected = term ? 0 : cat;
  if (!$("categories").children.length)
    $("categories").innerHTML = cats
      .map(
        (c, i) =>
          `<button onclick="filter(${i})">${i ? '<img alt="" loading=lazy src="' + images[i] + '">' : icon("grid")}<span>${c}</span></button>`,
      )
      .join("");
  Array.from($("categories").children).forEach((e, i) => {
    e.classList.toggle("active", i === selected);
    e.setAttribute("aria-pressed", String(i === selected));
  });
  $("sectionTitle").textContent = term ? "Search results" : cats[selected];
  $("sectionTitle").title = $("sectionTitle").textContent;

  let counts = new Map();
  state.lines.forEach((l) => counts.set(l.id, (counts.get(l.id) || 0) + l.q));
  let count = 0;
  const key = selected + "|" + term;
  const renderTile = ([n, p, c], id) => {
    if (
      (selected && selected !== c) ||
      !norm(term)
        .split(" ")
        .every((word) => norm(n + " " + cats[c]).includes(word))
    )
      return "";
    count++;
    let q = counts.get(id) || 0,
      disabled = productIds[id] == "1001" ? "disabled" : "",
      custom = items[id].length > 3;
    return `<article class="card ${q ? "inOrder" : ""}" id="tile${id}">
 <button class=pickItem ${disabled} onclick="pick(${id})">${!selected ? "<small class=label>" + cats[c] + "</small>" : ""}<strong>${n}</strong><span class=price>${starting(id)}</span></button>
 <div class=tileBtns>${q ? `<button aria-label="${q === 1 ? "Remove" : "Decrease"} ${esc(n).replaceAll('"', "&quot;")}" class="less ${q === 1 ? "remove" : ""}" onclick="alterItem(${id},-1)">${icon(q === 1 ? "trash" : "minus")}</button><output>${q}</output>` : ""}
 <button class=more ${disabled} aria-label="${q ? "Repeat" : custom ? "Customize" : "Add"} ${esc(n).replaceAll('"', "&quot;")}" onclick="alterItem(${id},1)">${disabled ? "Unavailable" : icon("plus")}</button></div></article>`;
  };
  if (key === gridKey) {
    closeVariants();
    for (let id of new Set([...lastCounts.keys(), ...counts.keys()])) {
      if (lastCounts.get(id) === counts.get(id)) continue;
      let tile = $("tile" + id);
      if (!tile) continue;
      let focus = tile.contains(document.activeElement) ? document.activeElement.className : null;
      tile.outerHTML = renderTile(items[id], id);
      if (focus) {
        let next = $("tile" + id);
        (next.querySelector("." + focus.split(" ")[0]) || next.querySelector(".more")).focus({
          preventScroll: true,
        });
      }
    }
    lastCounts = counts;
    return;
  }
  gridKey = key;
  lastCounts = counts;
  $("grid").innerHTML =
    items.map(renderTile).join("") ||
    '<div class=empty>No matches here. <button onclick="home()">Show all items</button></div>';
  $("resultCount").textContent = count;
}
function pick(id, i = -1) {
  closeVariants();
  index = i;
  draft = i < 0 ? { id, q: 1, opt: {}, note: "" } : structuredClone(state.lines[i]);
  if (i < 0 && items[id].length === 3) return save();
  inline(
    items[id][0],
    `<div class=muted>${descriptions[id]}</div>` +
      items[id]
        .slice(3)
        .map((k) => {
          let [label, min, max, options] = groups[k];
          return `<section><div class=row><h3>${label}</h3>${!min && max === 1 ? '<button type=button class="link push" id="clear' + k + '" onclick="unselect(this.id.slice(5))">Clear</button>' : ""}</div><small>${min ? "Required" : "Optional"} · ${min === 2 ? "Choose exactly two" : max === 1 ? (min ? "Choose one" : "Choose up to one") : "Choose up to " + max}</small><div class=options>${options.map(([n, p], j) => `<label class=choice><input type=${max === 1 ? "radio" : "checkbox"} name=${k} value=${j} ${draft.opt[k]?.includes(j) ? "checked" : ""} onchange="choose(this,${max})">${indicator(max === 1)}<span>${n}</span><small class=push>${p ? "+" + money(p) : ""}</small></label>`).join("")}</div></section>`;
        })
        .join("") +
      `<label>Kitchen note<textarea id=note placeholder="e.g. No onions" maxlength=300>${esc(draft.note)}</textarea></label>`,
    '<button class=nextChoice id=missing data-tone=warning type=button onclick="showMissing()"></button><div class="row foot"><div id=amount></div><button class=primary id=saveBtn onclick="save()"></button></div>',
  );
  update();
  startEdit();
}
function choose(el, max) {
  if (max === 1 && el.checked)
    $("editor")
      .querySelectorAll("input[name=" + el.name + "]")
      .forEach((e) => (e.checked = e === el));
  update();
}
function adjust(d) {
  draft.q = Math.max(1, draft.q + d);
  update();
}
function update() {
  let ok = true;
  for (let k of items[draft.id].slice(3)) {
    let inputs = [...$("editor").querySelectorAll("input[name=" + k + "]")],
      v = inputs.filter((e) => e.checked).map((e) => +e.value);
    draft.opt[k] = v;
    if ($("clear" + k)) $("clear" + k).disabled = !v.length;
    if (v.length < groups[k][1]) ok = false;
    inputs.forEach(
      (e) => (e.disabled = groups[k][2] > 1 && !e.checked && v.length >= groups[k][2]),
    );
  }
  $("amount").innerHTML = step(draft.q, "adjust");
  $("saveBtn").disabled = !ok;
  updateRequirements();
  $("saveBtn").textContent = (index < 0 ? "Add" : "Save") + " · " + money(cost(draft));
}
function save() {
  if ($("saveBtn")?.disabled) return showMissing();
  let fromTray = !$("editor").hidden && editingFromCart;
  if ($("note")) draft.note = $("note").value.trim();
  if (index >= 0) state.lines.splice(index, 1);
  let same = state.lines.find((l) => signature(l) === signature(draft));
  if (same) same.q += draft.q;
  else state.lines.splice(index < 0 ? state.lines.length : index, 0, draft);
  cancelEdit();
  draw();
  if (fromTray) foldCart(false);
  let target = state.lines.indexOf(same || draft);
  let line = $("lines").children[target];
  if (line && $("cart").getBoundingClientRect().left < innerWidth) {
    line.scrollIntoView({ block: "nearest" });
    line.classList.add("recentLine");
  }
  if (index < 0 && (compactCart.matches || document.body.classList.contains("fold")))
    notice(draft.q + " × " + items[draft.id][0] + " added");
}
function editSignature() {
  return signature({ ...draft, note: $("note")?.value || "" }) + "|" + draft.q;
}
function leaveItem(action) {
  if ($("editor").hidden) return action();
  if (editSignature() === baseline) {
    cancelEdit();
    return action();
  }
  pendingAction = action;
  show(
    "Discard changes?",
    "<p>Your changes to " + esc(items[draft.id][0]) + " haven’t been saved.</p>",
    '<div class="pair foot"><button class=outline onclick="modal.close()">Keep editing</button><button class="primary danger" onclick="discardItem()">Discard</button></div>',
    "warning",
  );
}
function discardItem() {
  modal.close();
  cancelEdit();
  pendingAction?.();
  pendingAction = null;
}
function returnMenu() {
  leaveItem(() => {
    if (editingFromCart) foldCart(false);
    editOrigin?.focus({ preventScroll: true });
  });
}
function startEdit() {
  baseline = editSignature();
  $("catPanel").inert = true;
  $("editor").querySelector("button").focus({ preventScroll: true });
}
function showMissing() {
  let group = $("editor").querySelector(".needsChoice");
  if (!group) return;
  group.scrollIntoView({ block: "center" });
  group.querySelector("input:not(:disabled)")?.focus({ preventScroll: true });
}
function updateRequirements() {
  let missing = 0;
  for (let k of items[draft.id].slice(3)) {
    let el = $("editor").querySelector("input[name=" + k + "]");
    if (!el) continue;
    let [label, min, max] = groups[k],
      n = draft.opt[k].length,
      section = el.closest("section"),
      help = section.querySelector("small");
    section.classList.toggle("needsChoice", n < min);
    if (n < min) missing++;
    help.textContent =
      (min ? "Required" : "Optional") +
      " · " +
      (max === 1
        ? min
          ? "Choose one"
          : "Choose up to one"
        : min === max
          ? "Choose " + max
          : "Choose up to " + max) +
      (n ? " · " + n + " selected" : "");
  }
  $("missing").hidden = !missing;
  $("missing").innerHTML =
    icon("warning") +
    missing +
    " required " +
    (missing === 1 ? "choice" : "choices") +
    " left · Show next";
}
function searchMenu() {
  let active = !!$("query").value.trim();
  if (active && !wasSearching) searchY = $("grid").scrollTop;
  menu();
  $("grid").scrollTop = active ? 0 : searchY;
  wasSearching = active;
  $("categories").querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function searchKey(e) {
  if (e.key === "Escape" && e.target.value) {
    e.preventDefault();
    e.target.value = "";
    searchMenu();
  }
}
