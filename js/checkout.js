function summary() {
  return (
    '<section class=panel><div class="row sumHead"><h2>Order summary</h2><button class="link push" onclick="editCart()">' +
    icon("edit") +
    "Edit order</button></div>" +
    list(state.lines) +
    "<div id=priceSummary>" +
    bill() +
    "</div></section>"
  );
}
function editCart() {
  goto("menu");
  foldCart(false);
  draw();
}
function backStep() {
  if (route === "pay") verify();
  else if (route === "review") checkout();
  else editCart();
}
function topBar(title, action, form, extra = "") {
  let prev = form === "payForm" ? "order verification" : form ? "menu" : "checkout";
  return (
    '<div class="row pageHead ' +
    (title === "Verify order" ? "review" : "") +
    '"><button class=icon aria-label="Back to ' +
    prev +
    '" onclick="backStep()">' +
    icon("left") +
    "</button><h1>" +
    title +
    "</h1><span class=push></span>" +
    extra +
    "<button id=continue class=primary " +
    (form ? "type=submit form=" + form : 'onclick="payment(0)"') +
    ">" +
    action +
    "</button></div>"
  );
}
function checkout() {
  goto(
    "checkout",
    topBar("Checkout", "Review order", "detailsForm") +
      '<div class="cols workflow"><form class=panel id=detailsForm oninput="capture()" onsubmit="event.preventDefault();verify()"><h2>How is this order served?</h2><div class=tabs>' +
      types
        .map(
          (t, i) =>
            '<button type=button class="' +
            (state.type === i ? "active" : "") +
            '" onclick="setService(' +
            i +
            ')">' +
            t +
            "</button>",
        )
        .join("") +
      "</div><div id=fields></div></form>" +
      summary() +
      "</div>",
  );
  $("continue").disabled = state.type < 0;
  if (state.type < 0) {
    $("fields").innerHTML = "<p class=muted>Choose an order type to enter customer details.</p>";
    return;
  }
  let d = contact,
    online = state.type === 2;
  $("fields").innerHTML =
    (online
      ? '<label class=field>Fulfillment<select required name=mode onchange="capture();checkout()"><option value="">Choose one</option><option ' +
        (d.mode === "Pickup" ? "selected" : "") +
        ">Pickup</option><option " +
        (d.mode === "Delivery" ? "selected" : "") +
        ">Delivery</option></select></label>"
      : "") +
    (state.type === 0
      ? field("Table number (optional)", "table", "text", "maxlength=12", d.table)
      : "") +
    "<h2 class=groupTitle>Customer details</h2><small>All fields required. Use sample details only.</small>" +
    field("Name", "customer", "text", "required", d.customer) +
    field(
      "Phone",
      "phone",
      "tel",
      'required onbeforeinput="guardPhone(event)" onpaste="pastePhone(event)" oninput="formatPhone(this)" inputmode=numeric autocomplete=tel-national maxlength=14',
      d.phone,
    ) +
    field("Email", "email", "email", "required", d.email) +
    addr("home", delivery() ? "Delivery address" : "Customer address", true) +
    "<div id=distance role=status></div><label class=choice><input type=checkbox name=same " +
    (d.same !== false ? "checked" : "") +
    ' onchange="capture();billing()">' +
    indicator(false) +
    "Use this address for billing</label><div id=billing></div>";
  billing();
  setupCheckout();
  capture();
}
function formatPhone(el) {
  formatUSNumber(el);
}
function capture() {
  let f = $("detailsForm");
  Object.assign(contact, Object.fromEntries(new FormData(f)));
  if (f.same) contact.same = f.same.checked;
  if (!$("distance")) return;
  for (let k of ["customer", "homeStreet", "homeCity", "billStreet", "billCity"])
    if (f[k]) f[k].setCustomValidity(f[k].value.trim() ? "" : "Please fill in this field.");
  for (let key of ["homeState", "billState"])
    if (f[key])
      f[key].setCustomValidity(
        usaCodes.includes(f[key].value) ? "" : "Use a two-letter US state code.",
      );
  let digits = phoneDigits(f.phone.value);
  f.phone.setCustomValidity(
    digits.length !== 10
      ? "Enter a 10-digit US number."
      : /^[2-9]\d{2}[2-9]\d{6}$/.test(digits)
        ? ""
        : "The area code and exchange must each start with 2–9.",
  );
  let a =
    contact.place &&
    contact.homeStreet === contact.place[0] &&
    (contact.homeZip === contact.place[1] || !contact.place[1]) &&
    contact.homeCity === contact.place[2] &&
    contact.homeState === (contact.place[4] || "CT") &&
    contact.place[3] != null
      ? contact.place
      : contact.homeState === "CT" &&
        contact.homeZip &&
        findStreet(contact.homeStreet, contact.homeZip, true).find(
          (p) => norm(p[2]) === norm(contact.homeCity),
        );
  contact.km = a ? a[3] : null;
  message(
    $("distance"),
    delivery() && !a ? "warning" : "info",
    state.type !== 2
      ? ""
      : a
        ? contact.km.toFixed(1) +
          " km away from the restaurant (straight-line estimate). " +
          (delivery() ? "Delivery fee " + money(fee()) + "." : "")
        : delivery()
          ? "Enter a house number and select a street suggestion to estimate the fee."
          : "Select an address for a distance estimate.",
  );
  $("continue").disabled = delivery() && !a;
  $("priceSummary").innerHTML = bill();
  feedback(f);
}
function verify() {
  if ($("detailsForm")) capture();
  if (delivery() && contact.km == null) return checkout();
  let d = contact;
  goto(
    "review",
    topBar("Verify order", "Confirm & pay", "") +
      '<div class=cols><section class="panel reviewText"><div class="row customerHead"><h2>Customer</h2><button class="link push customerEdit" onclick="checkout()">' +
      icon("edit") +
      "Edit customer</button></div><span class=serviceType>" +
      types[state.type] +
      (state.type === 2
        ? " · " + d.mode
        : state.type === 0 && d.table
          ? " · Table " + esc(d.table)
          : "") +
      "</span>" +
      esc(d.customer) +
      "<br>" +
      esc(d.phone) +
      "<br>" +
      esc(d.email || "") +
      (addressText("home")
        ? "<h3>" + (delivery() ? "Delivery" : "Customer") + " address</h3>" + addressText("home")
        : "") +
      (state.type === 2 && d.km != null
        ? "<p>" + d.km.toFixed(1) + " km away from the restaurant</p>"
        : "") +
      (d.same ? "" : "<h3>Billing address</h3>" + addressText("bill")) +
      "</section>" +
      summary() +
      "</div>",
  );
}
function setService(i) {
  if (i === state.type) return;
  if ($("detailsForm").same) capture();
  state.type = i;
  checkout();
}
function feedback(f) {
  for (let el of f.querySelectorAll("input:not([type=checkbox]),select")) {
    let error = el.closest("label")?.querySelector(".fieldError");
    if (!el.willValidate || el.type === "hidden") continue;
    if (el.validity.valid) {
      el.removeAttribute("aria-describedby");
      el.removeAttribute("aria-invalid");
      error?.remove();
      continue;
    }
    if (!el.dataset.visited && !f.dataset.attempt) continue;
    if (!error) {
      error = document.createElement("small");
      error.className = "fieldError";
      error.id = "msg" + el.name;
      el.insertAdjacentElement("afterend", error);
    }
    el.setAttribute("aria-describedby", error.id);
    el.setAttribute("aria-invalid", "true");
    error.textContent = el.validity.valueMissing
      ? "Required"
      : el.name === "email"
        ? "Enter a complete email address."
        : el.name.endsWith("Zip")
          ? "Enter a five-digit ZIP code."
          : el.validationMessage;
    error.insertAdjacentHTML("afterbegin", icon("error"));
  }
}
function setupCheckout() {
  const f = $("detailsForm");
  if (!f) return;
  f.noValidate = true;
  f.addEventListener("focusout", (e) => {
    if (e.target.matches("input,select")) {
      e.target.dataset.visited = "1";
      feedback(f);
    }
  });
  f.onsubmit = (e) => {
    e.preventDefault();
    capture();
    f.dataset.attempt = "1";
    feedback(f);
    const first = f.querySelector(":invalid");
    if (first) {
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: "center" });
      return;
    }
    if (delivery() && contact.km == null) {
      f.homeStreet.focus();
      suggest(f.homeStreet);
      return;
    }
    verify();
  };
}
function phoneDigits(value) {
  return value.replace(/\D/g, "");
}
function guardPhone(event) {
  const el = event.target;
  if (!event.inputType.startsWith("insert") || event.data == null) return;
  const digits = phoneDigits(el.value),
    selected = phoneDigits(el.value.slice(el.selectionStart, el.selectionEnd));
  if (!/^\d+$/.test(event.data) || digits.length - selected.length + event.data.length > 10)
    event.preventDefault();
}
function pastePhone(event) {
  event.preventDefault();
  const el = event.target;
  let raw = phoneDigits(event.clipboardData.getData("text"));
  if (raw.length === 11 && raw.startsWith("1")) raw = raw.slice(1);
  const before = phoneDigits(el.value.slice(0, el.selectionStart)),
    after = phoneDigits(el.value.slice(el.selectionEnd));
  const insert = raw.slice(0, Math.max(0, 10 - before.length - after.length));
  if (!insert) return;
  el.value = before + insert + after;
  el.setSelectionRange(before.length + insert.length, before.length + insert.length);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
function formatUSNumber(el) {
  let pos = phoneDigits(el.value.slice(0, el.selectionStart)).length,
    n = phoneDigits(el.value);
  if (n.length === 11 && n.startsWith("1")) {
    n = n.slice(1);
    pos--;
  }
  n = n.slice(0, 10);
  let formatted =
    n.length === 10 ? "(" + n.slice(0, 3) + ") " + n.slice(3, 6) + "-" + n.slice(6) : n;
  if (formatted !== el.value) {
    el.value = formatted;
    let cursor = 0;
    while (cursor < formatted.length && pos > 0) {
      if (/\d/.test(formatted[cursor])) pos--;
      cursor++;
    }
    el.setSelectionRange(cursor, cursor);
  }
}
