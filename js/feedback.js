const modal = $("modal");
function show(title, content, footer = "", tone) {
  dismissStreet();
  if (tone)
    content =
      '<div class=message role="' +
      (tone === "warning" ? "alert" : "status") +
      '" data-tone=' +
      tone +
      ">" +
      messageMarkup(tone, content) +
      "</div>";
  modal.innerHTML = `<div class=row><h2>${title}</h2><button class="icon push" aria-label="Close" onclick="modal.close()">${icon("close")}</button></div><div class=scroll>${content}</div>${footer}`;
  modal.setAttribute("aria-label", modal.querySelector("h2").textContent);
  if (!modal.open) modal.showModal();
}
function messageMarkup(type, content) {
  return icon(type) + "<div class=messageBody>" + content + "</div>";
}
function message(el, type, text) {
  if (el.dataset.tone === type && el.textContent === text) return;
  el.dataset.tone = type;
  el.classList.add("message");
  el.innerHTML = text ? messageMarkup(type, esc(text)) : "";
}
function notice(text, undo, tone = "success") {
  let box = $("notice");
  box.dataset.tone = tone;
  box.querySelector("svg:first-child")?.closest("#notice > svg")?.remove();
  box.insertAdjacentHTML("afterbegin", icon(tone));
  clearTimeout(noticeTimer);
  undoTask = undo;
  $("statusText").textContent = text;
  $("undo").hidden = !undo;
  $("notice").hidden = false;
  noticeTimer = setTimeout(hideNotice, undo ? 8500 : 3500);
}
function hideNotice() {
  clearTimeout(noticeTimer);
  undoTask = null;
  $("notice").hidden = true;
}
function undoLast() {
  const task = undoTask;
  hideNotice();
  if (task) task();
}
$("notice").addEventListener("pointerenter", () => clearTimeout(noticeTimer));
$("notice").addEventListener("focusin", () => clearTimeout(noticeTimer));
function resumeToast() {
  if (!$("notice").hidden) {
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(hideNotice, undoTask ? 8500 : 3500);
  }
}
$("notice").addEventListener("pointerleave", resumeToast);
$("notice").addEventListener("focusout", resumeToast);
