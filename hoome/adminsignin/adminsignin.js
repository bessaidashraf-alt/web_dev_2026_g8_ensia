/* =========================================================
   Unipedia | adminSignIn/adminSignIn.js
   Runs AFTER shared/auth.js (HTML + JS format validation).
   Checks the credentials against UNIPEDIA_DATA.admins
   (shared/data.js) and redirects to the admin dashboard.
   Front-end demo only: real authentication needs a backend.
   ========================================================= */
(() => {
  "use strict";

  const form = document.getElementById("admin-form");
  if (!form || typeof UNIPEDIA_DATA === "undefined") return;

  const { admins, adminDashboardUrl } = UNIPEDIA_DATA;
  const errorBox = document.getElementById("admin-error");
  const errorText = document.getElementById("admin-error-text");

  form.addEventListener("submit", (event) => {
    // auth.js already blocked the submit if the format is invalid
    if (event.defaultPrevented) return;
    event.preventDefault();

    const email = form.querySelector("#email").value.trim().toLowerCase();
    const password = form.querySelector("#password").value;

    const match = admins.find(
      (admin) => admin.email.toLowerCase() === email && admin.password === password
    );

    if (match) {
      errorBox.hidden = true;
      window.location.href = adminDashboardUrl;
    } else {
      errorText.textContent = "Invalid admin email or password.";
      errorBox.hidden = false;
      errorBox.focus();
    }
  });

  // Hide the error again as soon as the user edits a field
  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => { errorBox.hidden = true; });
  });
})();