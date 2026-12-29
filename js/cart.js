function step(q, fn) {
  let last = q === 1 && fn !== "adjust";
  return `<div class=step><button aria-label="${last ? "Remove item" : "Decrease quantity"}" ${!last && q === 1 ? "disabled" : ""} onclick="${fn}(-1)">${icon(last ? "trash" : "minus")}</button><b>${q}</b><button aria-label="Increase quantity" onclick="${fn}(1)">${icon("plus")}</button></div>`;
}
function list(lines, edit = false) {
  return lines
    .map(
      (l, i) =>
        `<div class=line>${photo(l.id)}<div class=details>${edit ? `<button class=edit onclick="pick(${l.id},${i})">${items[l.id][0]} ${icon("edit")}</button>` : `<b>${l.q} × ${items[l.id][0]}</b>`}<div class=muted>${choices(
          l,
        )
          .map((o) => o[0])
          .join(
            ", ",
          )}</div><small>${esc(l.note)}</small>${edit ? `<div class=row>${step(l.q, "(d=>change(" + i + ",d))")}</div>` : ""}</div><b style="padding-top:5px">${money(cost(l))}</b></div>`,
    )
    .join("");
}
function bill() {
  return `<div class=bill><div class="row muted">Subtotal <span class=push>${money(subtotal())}</span></div><div class="row muted">Demo tax (8%) <span class=push>${money(tax())}</span></div>${delivery() ? "<div class=row>Delivery fee<span class=push>" + (contact.km == null ? "Awaiting address" : money(fee())) + "</span></div>" : ""}<div class="row total">Total <span class=push>${money(total())}</span></div></div>`;
}
function draw() {
  hideNotice();
  if (!qty() && route !== "paid" && !(contact.table && state.type === 0)) {
    state.type = -1;
    contact = {};
  }
  try {
    write("cart" + who, state);
  } catch {}
  menu();
  let y = $("lines")?.scrollTop || 0;
  $("cart").innerHTML =
    `<div class=row><button class="icon flip" aria-label="Collapse current order" onclick="foldCart(true)">${icon("left")}</button><h2>Current order</h2><span class=count aria-live=polite>${qty()}</span><button aria-label="Clear order" class="push icon" onclick="clearOrder()" ${qty() ? "" : "disabled"}>${icon("trash")}</button></div>
<div class=lines id=lines>${state.type !== -1 ? "<div class=serviceTag>" + types[state.type] + (state.type === 0 && contact.table ? " · Table " + esc(contact.table) : state.type === 2 && contact.mode ? " · " + contact.mode : "") + "</div>" : ""}${list(state.lines, true) || "<div class=empty>Tap a menu item to start an order.</div>"}</div>
<div class=summary>${bill()}<button class=primary onclick="checkout()" ${qty() ? "" : "disabled"}>Checkout <span class=push>${money(total())}</span>${icon("arrow")}</button></div>`;
  $("lines").scrollTop = y;
  $("rail").innerHTML =
    icon("left") + icon("bag") + "<span>Current order</span><span class=count>" + qty() + "</span>";
  $("cartBtn").innerHTML =
    icon("bag") + " View order (" + qty() + ")<span class=push>" + money(total()) + "</span>";
}
function removeLine(i) {
  eraseLine(i);
}
function change(i, d) {
  if (state.lines[i].q + d < 1) return removeLine(i);
  state.lines[i].q += d;
  draw();
}
function clearOrder() {
  show(
    "Clear this order?",
    "This will remove all items from the cart.",
    '<div class="row foot"><button class=outline onclick="modal.close()">Keep order</button><button class="primary danger" onclick="eraseAll()">Clear order</button></div>',
    "warning",
  );
}
function foldCart(collapse) {
  hideNotice();
  document.body.classList.toggle("fold", collapse);
  document.body.classList.toggle("open", !collapse && matchMedia("(max-width:820px)").matches);
  $("rail").setAttribute("aria-expanded", String(!collapse));
  syncDrawer();
  if (compactCart.matches)
    (collapse ? $("cartBtn") : $("cart").querySelector("button")).focus({ preventScroll: true });
}
let startTouch;
$("cart").addEventListener("pointerdown", (e) => {
  startTouch = [e.clientX, e.clientY, e.pointerId];
});
$("cart").addEventListener("pointercancel", () => (startTouch = null));
$("cart").addEventListener("pointerup", (e) => {
  if (!startTouch || startTouch[2] !== e.pointerId) return;
  let dx = e.clientX - startTouch[0],
    dy = e.clientY - startTouch[1];
  startTouch = null;
  if (dx > 64 && dx > Math.abs(dy) * 1.5) {
    foldCart(true);
    document.addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        e.preventDefault();
      },
      { once: true, capture: true, signal: AbortSignal.timeout(300) },
    );
  }
});
const delivery = () => state.type === 2 && contact.mode === "Delivery";
const fee = () =>
  delivery() && contact.km != null ? 299 + Math.ceil(Math.max(0, contact.km - 3)) * 75 : 0;
function eraseLine(i) {
  const old = structuredClone(state),
    details = structuredClone(contact),
    name = items[state.lines[i].id][0];
  state.lines.splice(i, 1);
  if (!qty()) resetOrder();
  else draw();
  notice(
    name + " removed",
    () => {
      state = old;
      contact = details;
      draw();
      notice("Item restored");
    },
    "warning",
  );
}
function eraseAll() {
  const old = structuredClone(state),
    details = structuredClone(contact);
  resetOrder();
  modal.close();
  notice(
    "Order cleared",
    () => {
      state = old;
      contact = details;
      draw();
      notice("Order restored");
    },
    "warning",
  );
}
