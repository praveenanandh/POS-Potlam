function pulse() {
  if (!$("time")) return;
  let now = Date.now();
  $("time").textContent = day(now) + " · " + clock(now).slice(0, 5);
  if ($("duration")) $("duration").textContent = duration(now - started);
}
setInterval(pulse, 1000);
const initials = (u) =>
  users[u][0]
    .split(" ")
    .map((s) => s[0])
    .join("");
async function hash(u, pw) {
  let salt = new TextEncoder().encode("DimitrisDemo" + u),
    key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, [
      "deriveBits",
    ]);
  return Array.from(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
        key,
        256,
      ),
    ),
  ).join("-");
}
async function matches(u, pw) {
  let stored = read("pass" + u, null);
  return stored ? stored === (await hash(u, pw)) : pw === "Diner123";
}
async function signin(f) {
  let u = users.findIndex((a) => a.slice(2).includes(f.loginId.value.trim().toLowerCase()));
  if (u < 0 || !(await matches(u, f.secret.value)))
    return message($("error"), "error", "Check your email or terminal ID and password.");
  f.reset();
  $("error").textContent = "";
  who = u;
  started = Date.now();
  state = read("cart" + u, { lines: [], type: -1 });
  state.type = -1;
  contact = {};
  $("account").innerHTML =
    "<span class=avatar>" +
    initials(u) +
    "</span><span class=user>" +
    users[u][0] +
    "</span>" +
    icon("down");
  $("login").hidden = true;
  $("appHeader").hidden = false;
  pulse();
  goto("menu");
  home();
  draw();
}
function logout() {
  write("history" + who, [
    { start: started, ms: Date.now() - started },
    ...read("history" + who, []),
  ]);
  location.reload();
}
function profile() {
  show(
    "Profile",
    '<div class="row session"><div class=avatar>' +
      initials(who) +
      "</div><div><h3>" +
      users[who][0] +
      "</h3><small>" +
      users[who][1] +
      " · Terminal " +
      users[who][3] +
      "</small></div></div><section><b>Current session</b><p class=muted>" +
      day(started) +
      " · " +
      clock(started) +
      '</p><h2 id=duration></h2></section><button class="link wide" onclick="sessions()">View session history ' +
      icon("arrow") +
      "</button>",
    '<button class="outline wide" onclick="logout()">Sign out</button>',
  );
  pulse();
}
function sessions() {
  let last = "";
  show(
    '<button aria-label="Back to profile" onclick="profile()" class=icon style="transform:rotate(180deg)">' +
      icon("arrow") +
      "</button> Session history",
    read("history" + who, [])
      .map((s) => {
        let d = day(s.start),
          heading =
            d !== last
              ? "<section><h3>" +
                d +
                "</h3><small class=row>Signed in <span class=push>Duration</span></small></section>"
              : "";
        last = d;
        return (
          heading +
          '<div class="row session">' +
          clock(s.start) +
          "<b class=push>" +
          duration(s.ms) +
          "</b></div>"
        );
      })
      .join("") || "<p class=empty>No previous sessions on this device.</p>",
  );
}
function password() {
  show(
    "Change password",
    '<form onsubmit="event.preventDefault();changePass(this)"><small>Use a demo password only.</small>' +
      field("Current password", "old", "password") +
      field("New password", "next", "password", "required minlength=6 autocomplete=new-password") +
      field("Confirm new password", "again", "password") +
      "<p class=warn role=alert id=pwmsg></p><button class=primary>Save password</button></form>",
  );
}
async function changePass(f) {
  if (!(await matches(who, f.old.value)))
    return message($("pwmsg"), "error", "The current password doesn’t match.");
  if (f.next.value !== f.again.value)
    return message($("pwmsg"), "error", "The new passwords don’t match.");
  write("pass" + who, await hash(who, f.next.value));
  show("Password changed", "Use your new demo password next time you sign in.", "", "success");
}
