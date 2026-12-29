document
  .querySelectorAll("header, .search, #notice, #login .brand")
  .forEach((e) => (e.innerHTML = e.innerHTML.replace(/@(\w+)/g, (_, k) => icon(k))));
document.querySelector(".loginMessage").insertAdjacentHTML("afterbegin", icon("info"));
