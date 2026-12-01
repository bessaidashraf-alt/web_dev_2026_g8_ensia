(() => {
  "use strict";

  const form = document.getElementById("admin-form");
  if (!form || typeof UNIPEDIA_DATA === "undefined") return;

  const { admins } = UNIPEDIA_DATA;
  const errorBox = document.getElementById("admin-error");

  form.addEventListener("submit", (event) => {
    if (event.defaultPrevented) return; // auth.js already blocked bad format

    const email = form.querySelector("#email").value.trim().toLowerCase();
    const password = form.querySelector("#password").value;

    const match = admins.find(
      (a) => a.email.toLowerCase() === email && a.password === password
    );

    if (!match) {
      event.preventDefault();
      errorBox.hidden = false;
    }
  });

  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => { errorBox.hidden = true; });
  });
})();