/* =========================================================
   Unipedia | shared/auth.js
   Shared password toggle + HTML/JS form validation
   ========================================================= */
(() => {
  "use strict";

  // 1. Password Show/Hide Toggle
  const toggleButtons = document.querySelectorAll(".password-toggle");
  toggleButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const input = this.previousElementSibling;
      const iconUse = this.querySelector("use");

      if (input.type === "password") {
        input.type = "text";
        iconUse.setAttribute("href", "#i-eye-off");
        this.setAttribute("aria-label", "Hide password");
      } else {
        input.type = "password";
        iconUse.setAttribute("href", "#i-eye");
        this.setAttribute("aria-label", "Show password");
      }
    });
  });

  // 2. Dual HTML + JS Form Validation (Sign In & Sign Up)
  const authForm = document.querySelector(".auth-card form");
  if (!authForm) return;

  // Disable native browser tooltip so our JS validation runs & displays cleanly
  authForm.setAttribute("novalidate", "");

  function showError(input, message) {
    const group = input.closest(".form-group");
    if (!group) return;

    input.style.borderColor = "#dc2626";
    let errorEl = group.querySelector(".js-field-error");
    if (!errorEl) {
      errorEl = document.createElement("small");
      errorEl.className = "js-field-error";
      errorEl.style.color = "#dc2626";
      errorEl.style.display = "block";
      errorEl.style.marginTop = "0.35rem";
      errorEl.style.fontSize = "0.85rem";
      group.appendChild(errorEl);
    }
    errorEl.textContent = message;
  }

  function clearError(input) {
    const group = input.closest(".form-group");
    if (!group) return;

    input.style.borderColor = "";
    const errorEl = group.querySelector(".js-field-error");
    if (errorEl) errorEl.remove();
  }

  // Clear error dynamically as the user types
  authForm.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => clearError(input));
  });

  authForm.addEventListener("submit", (event) => {
    let isValid = true;

    const fullNameInput = authForm.querySelector("#fullName");
    const emailInput = authForm.querySelector("#email");
    const passwordInput = authForm.querySelector("#password");

    // Validate Full Name (only present on Sign Up)
    if (fullNameInput) {
      const nameVal = fullNameInput.value.trim();
      if (nameVal.length < 3 || !/^[a-zA-Z\s'-]+$/.test(nameVal)) {
        showError(fullNameInput, "Please enter your full name (at least 3 letters).");
        isValid = false;
      } else {
        clearError(fullNameInput);
      }
    }

    // Validate University Email
    if (emailInput) {
      const emailVal = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        showError(emailInput, "Please enter a valid university email address (e.g. student@ensia.edu.dz).");
        isValid = false;
      } else {
        clearError(emailInput);
      }
    }

    // Validate Password
    if (passwordInput) {
      const passVal = passwordInput.value;
      if (passVal.length < 8) {
        showError(passwordInput, "Password must be at least 8 characters long.");
        isValid = false;
      } else {
        clearError(passwordInput);
      }
    }

    if (!isValid) {
      event.preventDefault();
    }
  });
})();