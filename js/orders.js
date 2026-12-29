function resetOrder() {
  state = { lines: [], type: -1 };
  contact = {};
  draw();
}
function tables() {
  goto(
    "tables",
    "<h1>Dine-in</h1><section class=panel><h2>Assign a table</h2><p class=muted>Attach a table to the current order.</p><form onsubmit=\"event.preventDefault();contact.table=this.table.value;state.type=0;goto('menu');draw()\">" +
      field("Table number", "table", "text", "required maxlength=12", contact.table || "") +
      "<button class=primary>Continue to menu</button></form></section>",
  );
}
function orders(t = 0) {
  tab = t;
  let rows = read("orders" + who, []).filter((o) => +o.done === t);
  goto(
    "orders",
    '<h1>Orders</h1><div class=tabs><button class="' +
      (!t ? "active" : "") +
      '" onclick="orders(0)">In progress</button><button class="' +
      (t ? "active" : "") +
      '" onclick="orders(1)">Complete</button></div>' +
      (rows
        .map(
          (o) =>
            '<details class="panel ticket"><summary><b>#' +
            o.id +
            " · " +
            esc(o.name) +
            " · " +
            o.type +
            " · " +
            money(o.total) +
            "</b><p class=muted>" +
            day(o.time) +
            " · " +
            clock(o.time) +
            " · " +
            o.tx +
            "</p></summary>" +
            list(o.lines) +
            (o.tax != null
              ? "<p class=muted>" +
                esc(o.b) +
                " · Demo tax " +
                money(o.tax) +
                (o.fee ? " · Delivery " + money(o.fee) : "") +
                "</p>"
              : "") +
            (t
              ? ""
              : '<button class=outline onclick="complete(' + o.id + ')">Mark complete</button>') +
            "</details>",
        )
        .join("") || "<div class=empty>No orders here yet.</div>"),
  );
}
function complete(id) {
  markComplete(id);
}

function markComplete(id) {
  const set = (done) => {
    write(
      "orders" + who,
      read("orders" + who, []).map((o) => (o.id === id ? { ...o, done } : o)),
    );
    orders(0);
  };
  set(true);
  notice("Order #" + id + " completed", () => {
    set(false);
    notice("Order #" + id + " moved back to In progress", null, "info");
  });
}
