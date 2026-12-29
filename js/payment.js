const samples = {
  Visa: "4242424242424242",
  Mastercard: "5555555555554444",
  "American Express": "378282246310005",
  Discover: "6011111111111117",
  JCB: "3530111333300000",
  "Diners Club": "30569309025904",
};
function payment(m) {
  if (route === "pay" && method === m) return;
  method = m;
  goto(
    "pay",
    topBar("Payment", "Pay " + money(total()), "payForm") +
      '<div class="cols workflow"><form id=payForm novalidate class=panel autocomplete=off oninput="clearPaymentError(event)" onsubmit="event.preventDefault();finish()"><small>Amount due</small><h2 class=due>' +
      money(total()) +
      '</h2><div class=tabs><button type=button class="' +
      (!m ? "active" : "") +
      '" onclick="payment(0)">Card</button><button type=button class="' +
      (m ? "active" : "") +
      '" onclick="payment(1)">Cash</button></div>' +
      (m
        ? '<label class=field>Cash received ($)<input id=cash inputmode=decimal oninput="cashCheck()" required></label><div role=status id=balance></div>'
        : cardForm()) +
      "</form>" +
      summary() +
      "</div>",
  );
  if (m) cashCheck();
}
function verifyAgain() {
  verify();
}
function cardForm() {
  return (
    "<div class=message data-tone=info>" +
    messageMarkup("info", "Demo payment. Use test details only. No money will move.") +
    "</div>" +
    '<label class=field for=pan>Card number<span aria-hidden=true class=requiredMark>*</span><span class=cardLine><input id=pan placeholder="0000 0000 0000 0000" name=number type=text inputmode=numeric autocomplete=off required maxlength=23 onbeforeinput="beforeCardInput(event)" onpaste="pasteCard(event)" aria-describedby="brand cardError" oninput="identify()"><span id=brand aria-live=polite>' +
    icon("credit") +
    "</span></span></label>" +
    "<div class=pair>" +
    field(
      "Expiry (MM/YY)",
      "expiry",
      "text",
      'required id=expiry placeholder="MM/YY" inputmode=numeric maxlength=5 onbeforeinput="beforeCardInput(event)" onpaste="pasteCard(event)" oninput="formatDate()"',
    ) +
    field("CVV", "cvv", "password", "required id=cvv inputmode=numeric maxlength=4") +
    '</div><div role=alert id=cardError class=warn></div><details id=demoPicker><summary>Use a test card</summary><div class=demoLine><select aria-label="Test card network" id=demoNetwork>' +
    Object.keys(samples)
      .map((b) => "<option>" + b + "</option>")
      .join("") +
    '</select><button type=button onclick="fillCard()">Fill test card</button></div></details>'
  );
}
function cardDigits(v) {
  return v.replace(/\D/g, "");
}
function cardNetwork(n) {
  const prefix = +n.slice(0, 4);
  return /^4/.test(n)
    ? "Visa"
    : /^3[47]/.test(n)
      ? "American Express"
      : /^5[1-5]/.test(n) || (prefix >= 2221 && prefix <= 2720)
        ? "Mastercard"
        : /^6(011|5|4[4-9]|22)/.test(n)
          ? "Discover"
          : /^35/.test(n)
            ? "JCB"
            : /^3(0|6|8|9)/.test(n)
              ? "Diners Club"
              : "";
}
function digitLimit(n) {
  return samples[cardNetwork(n)]?.length || 19;
}
function beforeCardInput(e) {
  let el = e.target,
    pos = el.selectionStart,
    end = el.selectionEnd,
    v = el.value;
  if (pos === end && e.inputType === "deleteContentBackward" && pos > 1 && /[ /]/.test(v[pos - 1]))
    el.setSelectionRange(pos - 2, pos);
  if (pos === end && e.inputType === "deleteContentForward" && /[ /]/.test(v[pos] || ""))
    el.setSelectionRange(pos, pos + 2);
  if (e.inputType !== "insertText" || e.data == null) return;
  let n = cardDigits(v.slice(0, pos) + e.data + v.slice(end));
  if (!/^\d+$/.test(e.data) || n.length > (el.id === "pan" ? digitLimit(n) : 4)) e.preventDefault();
}
function pasteCard(e) {
  e.preventDefault();
  let el = e.target,
    v = e.clipboardData.getData("text").trim();
  if (el.id === "expiry")
    v = v.replace(/^(\d{1,2})\s*[\/-]?\s*20(\d\d)$/, (_, m, y) => m.padStart(2, "0") + y);
  let digits = cardDigits(v);
  if (!digits) return;
  let before = cardDigits(el.value.slice(0, el.selectionStart)),
    after = cardDigits(el.value.slice(el.selectionEnd));
  let limit = el.id === "pan" ? digitLimit(before + digits + after) : 4;
  let insert = digits.slice(0, Math.max(0, limit - before.length - after.length));
  if (!insert) return;
  el.value = before + insert + after;
  el.setSelectionRange(before.length + insert.length, before.length + insert.length);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
function formatDate() {
  const el = $("expiry"),
    old = el.value;
  let n = cardDigits(old).slice(0, 4),
    pos = cardDigits(old.slice(0, el.selectionStart)).length;
  if (n.length === 1 && /^[2-9]$/.test(n)) {
    n = "0" + n;
    pos++;
  }
  let value = n.length >= 2 ? n.slice(0, 2) + "/" + n.slice(2) : n;
  if (old !== value) {
    el.value = value;
    let cursor = Math.min(value.length, pos + (pos >= 2 ? 1 : 0));
    el.setSelectionRange(cursor, cursor);
  }
}
function identify() {
  let el = $("pan"),
    digitsBefore = cardDigits(el.value.slice(0, el.selectionStart)).length,
    n = cardDigits(el.value);
  let b = cardNetwork(n);
  n = n.slice(0, digitLimit(n));
  let amex = b === "American Express",
    widths = amex ? [4, 6, 5] : b === "Diners Club" ? [4, 6, 4] : [4, 4, 4, 4, 3];
  let start = 0,
    parts = [];
  for (let len of widths) {
    let part = n.slice(start, start + len);
    if (part) parts.push(part);
    start += len;
  }
  if (start < n.length) parts.push(n.slice(start));
  let formatted = parts.join(" ");
  if (formatted !== el.value) {
    el.value = formatted;
    let cursor = 0,
      count = 0;
    while (cursor < formatted.length && count < digitsBefore) {
      if (formatted[cursor] !== " ") count++;
      cursor++;
    }
    el.setSelectionRange(cursor, cursor);
  }
  let target = $("brand");
  if (target.dataset.brand !== b) {
    target.dataset.brand = b;
    target.innerHTML = b ? '<img src="' + brandImages[b] + '" alt="' + b + '">' : icon("credit");
    target.setAttribute("aria-label", b || "Card network undetected");
  }
  $("cvv").maxLength = amex ? 4 : 3;
  if ($("cvv").value.length > $("cvv").maxLength) $("cvv").value = "";
  return b;
}
function fillCard() {
  $("demoPicker").open = false;
  let network = $("demoNetwork").value;
  document
    .querySelectorAll("#payForm [aria-invalid]")
    .forEach((el) => el.removeAttribute("aria-invalid"));
  $("pan").value = samples[network];
  identify();
  $("expiry").value = "12/39";
  $("cvv").value = network === "American Express" ? "1234" : "123";
  $("cardError").textContent = "";
}
function cashCheck() {
  let v = $("cash").value.trim(),
    valid = /^\d{1,8}(\.\d{0,2})?$/.test(v),
    diff = (valid ? Math.round(+v * 100) : 0) - total();
  let tone = !v ? "info" : !valid ? "error" : diff < 0 ? "warning" : "success";
  let box = $("balance");
  box.className = "message";
  box.dataset.tone = tone;
  box.innerHTML =
    icon(tone) +
    (!valid && v
      ? "Enter a valid amount with up to two decimal places."
      : (!v
          ? "Amount due"
          : diff < 0
            ? "Still due"
            : diff === 0
              ? "Exact amount received"
              : "Change to return") +
        "<b class=push>" +
        money(diff === 0 ? total() : Math.abs(diff)) +
        "</b>");
  $("continue").disabled = !valid || diff < 0;
  return diff;
}
let receipt;
function finish() {
  if (route !== "pay" || !qty()) return;
  let b = "Cash",
    change = 0;
  if (method) {
    change = cashCheck();
    if ($("continue").disabled) return;
  } else {
    if (!$("pan").value.trim())
      return paymentError("Enter a test number or open Use a test card below.", "pan");
    b = identify();
    let [mo, yr] = $("expiry").value.split("/").map(Number),
      err = $("cardError");
    if (!b || samples[b] !== $("pan").value.replaceAll(" ", ""))
      return paymentError("Open Use a test card below and choose a network.", "pan");
    if (
      !/^\d{2}\/\d{2}$/.test($("expiry").value) ||
      !(mo > 0 && mo <= 12 && new Date(2000 + yr, mo, 1) > new Date())
    )
      return paymentError("Enter an unexpired date using MM/YY.", "expiry");
    if (!/^\d+$/.test($("cvv").value) || $("cvv").value.length !== $("cvv").maxLength)
      return paymentError("Check the CVV length.", "cvv");
  }
  let id = read("seq", 1000) + 1,
    tx = "DEMO-" + Date.now().toString(36).toUpperCase();
  receipt = {
    id,
    tx,
    done: false,
    name: contact.customer,
    type:
      types[state.type] +
      (state.type === 2
        ? " · " + contact.mode
        : state.type === 0 && contact.table
          ? " · Table " + esc(contact.table)
          : ""),
    time: Date.now(),
    lines: state.lines,
    subtotal: subtotal(),
    tax: tax(),
    fee: fee(),
    total: total(),
    change,
    b,
  };
  write("seq", id);
  write("orders" + who, [receipt, ...read("orders" + who, [])]);
  state = { lines: [], type: -1 };
  write("cart" + who, state);
  goto("paid");
  let details =
    (receipt.fee
      ? "<div class=row>Delivery fee <b class=push>" + money(receipt.fee) + "</b></div>"
      : "") +
    '<div class="row session">Order number <b class=push>#' +
    id +
    '</b></div><div class="row session">Transaction ID <b class=push>' +
    tx +
    '</b></div><div class="row session">' +
    b +
    "<b class=push>" +
    money(receipt.total) +
    "</b></div>" +
    (method
      ? '<div class="row session">Change due <b class=push>' + money(change) + "</b></div>"
      : "") +
    '<div class="row session">Estimated ' +
    (contact.mode === "Delivery" && receipt.type.startsWith("Online") ? "delivery" : "prep") +
    " time <b class=push>" +
    (contact.mode === "Delivery" && receipt.type.startsWith("Online") ? "35–45" : "15–20") +
    " min</b></div>";
  $("printout").innerHTML =
    "<h2>Dimitri’s Diner · Demo</h2>" +
    day(receipt.time) +
    " " +
    clock(receipt.time) +
    list(receipt.lines) +
    "<div class=row>Subtotal <span class=push>" +
    money(receipt.subtotal) +
    "</span></div><div class=row>Demo tax <span class=push>" +
    money(receipt.tax) +
    "</span></div>" +
    details;
  modal.innerHTML =
    "<div class=scroll><div class=success>" +
    icon("check") +
    '</div><h2 style="text-align:center">Payment complete</h2><p style="text-align:center" class=muted>Simulated payment · Sample estimate</p>' +
    details +
    '<section class="row actions">' +
    ["Email", "SMS", "Print"]
      .map(
        (s, i) =>
          '<button class=outline onclick="sendReceipt(' +
          i +
          ')">' +
          icon(["mail", "sms", "print"][i]) +
          s +
          "</button>",
      )
      .join("") +
    "</section><div role=status class=message data-tone=info id=status>" +
    messageMarkup("info", "Email and SMS are simulated. Print opens the print dialog.") +
    '</div></div><button class=primary onclick="newOrder()">Start a new order</button>';
  modal.setAttribute("aria-label", "Payment complete");
  modal.showModal();
}
modal.addEventListener("cancel", (e) => {
  if (route === "paid") e.preventDefault();
});
function sendReceipt(i) {
  if (i === 2) {
    message($("status"), "info", "Opening print dialog…");
    setTimeout(() => {
      window.print();
      message($("status"), "info", "Print dialog closed.");
    }, 80);
    return;
  }
  if (!i && !contact.email) {
    $("status").innerHTML =
      '<form onsubmit="event.preventDefault();contact.email=this.email.value;sendReceipt(0)">' +
      field("Receipt email", "email", "email") +
      "<button class=outline>Simulate email</button></form>";
    return;
  }
  message(
    $("status"),
    "info",
    "Demo · " +
      (i ? "SMS to " + contact.phone : "Email to " + contact.email) +
      " simulated. Nothing was sent.",
  );
}
function newOrder() {
  document.body.classList.remove("fold");
  modal.close();
  modal.innerHTML = "";
  $("printout").innerHTML = "";
  contact = {};
  goto("menu");
  home();
  draw();
}
function paymentError(text, id) {
  message($("cardError"), "error", text);
  let el = $(id);
  el.setAttribute("aria-invalid", "true");
  el.focus();
  el.scrollIntoView({ block: "center" });
}
function clearPaymentError(e) {
  if ($("cardError")) {
    $("cardError").textContent = "";
    e.target.removeAttribute("aria-invalid");
  }
}
