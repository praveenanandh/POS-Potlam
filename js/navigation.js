document.addEventListener("click", (e) => {
  if (!e.target.closest("#account")) $("pop").hidden = true;
});
let timer;
document.addEventListener(
  "scroll",
  (e) => {
    let a = e.target;
    if (!a.getBoundingClientRect || a.scrollHeight <= a.clientHeight) return;
    let r = a.getBoundingClientRect(),
      s = $("thumb").style;
    s.opacity = 1;
    s.left = (a.id === "grid" ? r.right + (innerWidth > 1140 ? 6 : 3) : r.right - 6) + "px";
    let h = Math.max(28, (r.height * a.clientHeight) / a.scrollHeight);
    s.height = h + "px";
    s.top = r.top + ((r.height - h) * a.scrollTop) / (a.scrollHeight - a.clientHeight) + "px";
    clearTimeout(timer);
    timer = setTimeout(() => (s.opacity = 0), 600);
  },
  true,
);
function cancelEdit() {
  if (!$("editor").hidden) {
    $("editor").hidden = true;
    $("catPanel").inert = false;
    $("editor").innerHTML = "";
    document.body.classList.remove("editing");
    $("cart").inert = false;
    $("grid").scrollTop = scrollY0;
  }
}
function inline(title, content, foot) {
  hideNotice();
  editOrigin = document.activeElement;
  editingFromCart = document.body.classList.contains("open");
  scrollY0 = $("grid").scrollTop;
  document.body.classList.remove("open");
  document.body.classList.add("editing");
  $("cart").inert = true;
  $("shell").querySelector("main").inert = false;
  $("editor").hidden = false;
  $("editor").innerHTML =
    '<div class="row itemHead"><button class=outline onclick="returnMenu()">' +
    icon("left") +
    'Menu</button><h2 title="' +
    esc(title).replaceAll('"', "&quot;") +
    '">' +
    esc(title) +
    "</h2><b>" +
    starting(draft.id) +
    "</b></div><div class=scroll>" +
    content +
    "</div>" +
    foot;
}
function goto(dest, body = "") {
  hideNotice();
  dismissStreet();
  document.body.classList.remove("categoriesOpen");
  cancelEdit();
  document.body.classList.remove("open");
  route = dest;
  let m = dest === "menu";
  $("shell").hidden = $("cartBtn").hidden = !m;
  $("page").hidden = m;
  $("page").innerHTML = body;
  $("page").scrollTop = 0;
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("active", ["menu", "tables", "orders"][i] === dest));
  syncDrawer();
  syncSelection();
  if (m && state) draw();
  if (!m) {
    let title = $("page").querySelector("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }
}
function syncDrawer() {
  let covering =
    compactCart.matches && document.body.classList.contains("open") && route === "menu";
  $("shell").querySelector("main").inert = covering;
  $("catPanel").inert = covering || !$("editor").hidden;
  $("cartBtn").setAttribute("aria-expanded", String(covering));
  $("cart").setAttribute("aria-label", "Current order");
}
compactCart.addEventListener("change", () => {
  document.body.classList.remove("open");
  syncDrawer();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || modal.open || e.defaultPrevented) return;
  if (!$("pop").hidden) {
    $("pop").hidden = true;
    $("account").focus();
    return;
  }
  if (!$("editor").hidden) {
    e.preventDefault();
    returnMenu();
    return;
  }
  if ($("variants")) return closeVariants();
  if (document.body.classList.contains("open")) foldCart(true);
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("#appHeader nav button, #pop button:last-child") && !$("editor").hidden) {
      let button = e.target.closest("button");
      e.preventDefault();
      e.stopImmediatePropagation();
      leaveItem(() => button.click());
    }
  },
  true,
);
function syncSelection() {
  document
    .querySelectorAll("#page .tabs button,nav button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.classList.contains("active"))));
  $("account")?.setAttribute("aria-expanded", String(!$("pop").hidden));
}
new MutationObserver(syncSelection).observe($("pop"), {
  attributes: true,
  attributeFilter: ["hidden"],
});
