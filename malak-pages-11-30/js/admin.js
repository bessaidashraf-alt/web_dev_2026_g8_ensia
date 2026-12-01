/* =========================================================
   Unipedia - Admin JavaScript (js/admin.js)
   Requires: js/data.js (UNIPEDIA_DATA)
   Handles:
   - Dynamic profile & notifications rendering from data.js
   - Dynamic Dashboard summary & newest accounts rendering
   - Dynamic Users table rendering & localStorage persistence
   - Live search & multi-criteria filtering (Dashboard & Users)
   - HTML5 + JavaScript form validation (Modal, Filters, Search)
   - Create staff account, Edit user, Enable / Disable account
========================================================= */

const ADMIN_USERS_STORAGE_KEY = "unipedia_admin_users";

/* =========================================
   1. Data Helpers (reads from UNIPEDIA_DATA)
========================================= */

function getDefaultUsers() {
  if (typeof UNIPEDIA_DATA !== "undefined" && Array.isArray(UNIPEDIA_DATA.users)) {
    return JSON.parse(JSON.stringify(UNIPEDIA_DATA.users));
  }
  return [];
}

function getUsers() {
  try {
    const saved = localStorage.getItem(ADMIN_USERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Could not read users from localStorage:", error);
  }

  const defaults = getDefaultUsers();
  saveUsers(defaults);
  return defaults;
}

function saveUsers(users) {
  try {
    localStorage.setItem(ADMIN_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.warn("Could not save users to localStorage:", error);
  }
}

function getTodayShort() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, function (char) {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return map[char];
  });
}

function getStatusBadgeClass(status) {
  return status === "Active" ? "badge-active" : "badge-disabled";
}

/* =========================================
   2. Validation Helpers (HTML5 + JS)
========================================= */

function clearFieldError(input) {
  if (!input) return;
  input.setCustomValidity("");
  input.style.borderColor = "";
  const next = input.nextElementSibling;
  if (next && next.classList.contains("field-error-msg")) {
    next.remove();
  }
}

function setFieldError(input, message) {
  if (!input) return;
  input.setCustomValidity(message);
  input.style.borderColor = "#A43A2B";

  let errorEl = input.nextElementSibling;
  if (!errorEl || !errorEl.classList.contains("field-error-msg")) {
    errorEl = document.createElement("small");
    errorEl.className = "field-error-msg";
    errorEl.style.display = "block";
    errorEl.style.color = "#A43A2B";
    errorEl.style.fontSize = "12px";
    errorEl.style.marginTop = "4px";
    input.insertAdjacentElement("afterend", errorEl);
  }
  errorEl.textContent = message;
}

function validateSearchInput(input) {
  if (!input) return true;
  clearFieldError(input);
  const value = input.value.trim();

  if (value.length > 80) {
    setFieldError(input, "Search query cannot exceed 80 characters.");
    return false;
  }

  if (/[<>]/.test(value)) {
    setFieldError(input, "Angle brackets (< or >) are not allowed in search.");
    return false;
  }

  return true;
}

/* =========================================
   3. Shared UI: Profile, Navigation & Notifications
========================================= */

function renderAdminTopbar() {
  if (typeof UNIPEDIA_DATA === "undefined" || !UNIPEDIA_DATA.currentUsers) return;

  const adminUser = UNIPEDIA_DATA.currentUsers.admin;
  if (!adminUser) return;

  const avatarEl = document.querySelector(".topbar .user .avatar");
  const nameEl = document.querySelector(".topbar .user-info strong");
  const roleEl = document.querySelector(".topbar .user-info span");

  if (avatarEl) avatarEl.textContent = adminUser.initials;
  if (nameEl) nameEl.textContent = adminUser.name;
  if (roleEl) roleEl.textContent = adminUser.roleLabel;
}

function fixSidebarNavigation() {
  const sidebarLinks = document.querySelectorAll(".sidebar nav a");
  sidebarLinks.forEach(function (link) {
    const label = link.textContent.trim();
    const href = link.getAttribute("href");

    if (href === "#") {
      if (label === "Fix It") {
        link.setAttribute("href", "../malak-pages-11-30/fixit-entry.html");
      } else if (label === "Money Request") {
        link.setAttribute("href", "../money request/index.html");
      } else if (label === "Skills Exchange") {
        link.setAttribute("href", "../skills-exchange/html/browse-skills.html");
      } else if (label === "Profile") {
        link.addEventListener("click", function (event) {
          event.preventDefault();
          const adminUser =
            typeof UNIPEDIA_DATA !== "undefined" && UNIPEDIA_DATA.currentUsers
              ? UNIPEDIA_DATA.currentUsers.admin
              : { name: "Admin Unipedia", email: "admin@unipedia.dz", roleLabel: "Platform admin" };
          showToast(
            `Signed in as ${adminUser.name} (${adminUser.email}) — ${adminUser.roleLabel}`
          );
        });
      }
    }
  });
}

function initializeNotifications() {
  const notifBtn = document.querySelector(".topbar .notif");
  if (!notifBtn) return;

  const notifications =
    typeof UNIPEDIA_DATA !== "undefined" &&
    UNIPEDIA_DATA.notifications &&
    Array.isArray(UNIPEDIA_DATA.notifications.admin)
      ? UNIPEDIA_DATA.notifications.admin
      : [];

  let dropdown = document.getElementById("notif-dropdown");
  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.id = "notif-dropdown";
    dropdown.style.cssText =
      "display:none; position:absolute; top:64px; right:32px; width:310px; " +
      "background:#FFFFFF; border:1px solid #E8E5E0; border-radius:14px; " +
      "box-shadow:0 10px 28px rgba(12,44,71,0.14); padding:16px; z-index:200;";
    document.body.appendChild(dropdown);
  }

  function renderDropdown() {
    if (notifications.length === 0) {
      dropdown.innerHTML =
        '<strong style="display:block;margin-bottom:8px;color:#0C2C47;">Notifications</strong>' +
        '<p style="font-size:13px;color:#718096;">You have no new notifications.</p>';
      return;
    }

    dropdown.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
      '<strong style="color:#0C2C47;font-size:14px;">Notifications</strong>' +
      '<button type="button" id="mark-notifs-read" style="background:none;border:none;color:#2D5652;font-size:12px;font-weight:600;cursor:pointer;">Mark all read</button>' +
      "</div>" +
      '<ul style="list-style:none;display:flex;flex-direction:column;gap:10px;">' +
      notifications
        .map(function (item) {
          return (
            '<li style="padding:10px;border-radius:9px;background:' +
            (item.unread ? "#FAF8F5" : "#FFFFFF") +
            ';border:1px solid #E8E5E0;font-size:13px;line-height:1.4;">' +
            '<div style="color:#0C2C47;font-weight:' +
            (item.unread ? "600" : "400") +
            ';">' +
            escapeHTML(item.text) +
            "</div>" +
            '<span style="font-size:11px;color:#718096;">' +
            escapeHTML(item.time) +
            "</span>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>";

    const markBtn = document.getElementById("mark-notifs-read");
    if (markBtn) {
      markBtn.addEventListener("click", function () {
        notifications.forEach(function (n) {
          n.unread = false;
        });
        const dot = notifBtn.querySelector(".notif-dot");
        if (dot) dot.style.display = "none";
        renderDropdown();
      });
    }
  }

  renderDropdown();

  notifBtn.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    dropdown.style.display = dropdown.style.display === "none" ? "block" : "none";
  });

  document.addEventListener("click", function (event) {
    if (!dropdown.contains(event.target) && !notifBtn.contains(event.target)) {
      dropdown.style.display = "none";
    }
  });
}

function showToast(message, isError = false) {
  let toast = document.getElementById("unipedia-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "unipedia-toast";
    toast.style.cssText =
      "position:fixed; bottom:24px; right:24px; padding:12px 18px; border-radius:999px; " +
      "font-size:14px; font-weight:600; z-index:9999; box-shadow:0 8px 24px rgba(12,44,71,0.18); " +
      "transition:opacity 0.25s ease;";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.background = isError ? "#A43A2B" : "#0C2C47";
  toast.style.color = "#FFFFFF";
  toast.style.opacity = "1";

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(function () {
    toast.style.opacity = "0";
  }, 3000);
}

/* =========================================
   4. Admin Dashboard Rendering
========================================= */

function renderDashboardPage() {
  const newestTableBody = document.getElementById("newest-accounts");
  const studentsEl = document.getElementById("count-students");
  const staffEl = document.getElementById("count-staff");
  const reportsEl = document.getElementById("count-reports");
  const pendingEl = document.getElementById("count-pending");

  if (!newestTableBody && !studentsEl) return;

  const users = getUsers();
  const baseUsers = getDefaultUsers();
  const baseStats =
    typeof UNIPEDIA_DATA !== "undefined" && UNIPEDIA_DATA.dashboardStats
      ? UNIPEDIA_DATA.dashboardStats
      : {
          studentAccounts: 412,
          maintenanceStaff: 6,
          openFixItReports: 23,
          pendingReviews: 3
        };

  // Calculate deltas if admin added/edited users in localStorage
  const baseStudentsInList = baseUsers.filter((u) => u.role === "Student").length;
  const currentStudentsInList = users.filter((u) => u.role === "Student").length;

  const baseStaffInList = baseUsers.filter((u) => u.role === "Staff").length;
  const currentStaffInList = users.filter((u) => u.role === "Staff").length;

  const baseDisabledInList = baseUsers.filter((u) => u.status === "Disabled").length;
  const currentDisabledInList = users.filter((u) => u.status === "Disabled").length;

  let openReportsCount = baseStats.openFixItReports;
  try {
    const savedReports = localStorage.getItem("unipedia_staff_reports");
    if (savedReports) {
      const parsedReports = JSON.parse(savedReports);
      if (Array.isArray(parsedReports)) {
        const defaultResolved =
          typeof UNIPEDIA_DATA !== "undefined" && Array.isArray(UNIPEDIA_DATA.reports)
            ? UNIPEDIA_DATA.reports.filter((r) => r.status === "Resolved").length
            : 1;
        const currentResolved = parsedReports.filter((r) => r.status === "Resolved").length;
        openReportsCount = Math.max(
          0,
          baseStats.openFixItReports - (currentResolved - defaultResolved)
        );
      }
    }
  } catch (e) {
    // Keep baseStats.openFixItReports
  }

  if (studentsEl) {
    studentsEl.textContent = baseStats.studentAccounts + (currentStudentsInList - baseStudentsInList);
  }
  if (staffEl) {
    staffEl.textContent = baseStats.maintenanceStaff + (currentStaffInList - baseStaffInList);
  }
  if (reportsEl) {
    reportsEl.textContent = openReportsCount;
  }
  if (pendingEl) {
    pendingEl.textContent = Math.max(
      0,
      baseStats.pendingReviews + (currentDisabledInList - baseDisabledInList)
    );
  }

  // Render newest accounts from data.js / localStorage
  if (newestTableBody) {
    const newestUsers = users.filter((u) => u.isNewest).slice(0, 5);
    const listToRender = newestUsers.length > 0 ? newestUsers : users.slice(0, 4);

    newestTableBody.innerHTML = listToRender
      .map(function (user) {
        return `
          <tr>
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${escapeHTML(user.role)}</td>
            <td><span class="badge ${getStatusBadgeClass(user.status)}">${escapeHTML(user.status)}</span></td>
            <td>${escapeHTML(user.joinedRelative || user.joined)}</td>
          </tr>
        `;
      })
      .join("");
  }
}

/* =========================================
   5. Admin Users Page & Modal Form (HTML5 + JS Validation)
========================================= */

function ensureUserModal() {
  let modal = document.getElementById("user-modal");
  if (modal) return modal;

  const roles =
    typeof UNIPEDIA_DATA !== "undefined" &&
    UNIPEDIA_DATA.options &&
    Array.isArray(UNIPEDIA_DATA.options.userRoles)
      ? UNIPEDIA_DATA.options.userRoles
      : ["Student", "Staff", "Admin"];

  modal = document.createElement("div");
  modal.id = "user-modal";
  modal.style.cssText =
    "display:none; position:fixed; inset:0; background:rgba(12,44,71,0.45); " +
    "z-index:500; align-items:center; justify-content:center; padding:20px;";

  modal.innerHTML = `
    <div style="background:#FFFFFF; border:1px solid #E8E5E0; border-radius:18px; width:100%; max-width:440px; padding:26px; box-shadow:0 16px 40px rgba(12,44,71,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <h3 id="user-modal-title" style="font-size:19px; color:#0C2C47; font-weight:800;">Create staff account</h3>
        <button type="button" id="user-modal-close" aria-label="Close modal" style="background:none; border:none; font-size:22px; color:#718096; cursor:pointer;">&times;</button>
      </div>

      <form id="user-modal-form" novalidate style="display:flex; flex-direction:column; gap:14px;">
        <input type="hidden" id="modal-user-id" name="id">

        <div>
          <label for="modal-user-name" style="display:block; font-size:13px; font-weight:600; color:#0C2C47; margin-bottom:5px;">Full name *</label>
          <input
            type="text"
            id="modal-user-name"
            name="name"
            required
            minlength="3"
            maxlength="60"
            pattern="^[A-Za-zÀ-ÿ\\s'-]{3,60}$"
            placeholder="e.g. Yasmine Mansouri"
            style="width:100%; padding:10px 13px; border:1px solid #D8D4CE; border-radius:9px; font-size:14px; color:#0C2C47;"
          >
        </div>

        <div>
          <label for="modal-user-email" style="display:block; font-size:13px; font-weight:600; color:#0C2C47; margin-bottom:5px;">University / Residence email *</label>
          <input
            type="email"
            id="modal-user-email"
            name="email"
            required
            maxlength="80"
            placeholder="e.g. y.mansouri@residence.dz"
            style="width:100%; padding:10px 13px; border:1px solid #D8D4CE; border-radius:9px; font-size:14px; color:#0C2C47;"
          >
        </div>

        <div>
          <label for="modal-user-role" style="display:block; font-size:13px; font-weight:600; color:#0C2C47; margin-bottom:5px;">Role *</label>
          <select
            id="modal-user-role"
            name="role"
            required
            style="width:100%; padding:10px 13px; border:1px solid #D8D4CE; border-radius:9px; font-size:14px; color:#0C2C47; background:#FFFFFF;"
          >
            ${roles
              .map(function (role) {
                return `<option value="${escapeHTML(role)}">${escapeHTML(role)}</option>`;
              })
              .join("")}
          </select>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button type="button" id="user-modal-cancel" class="btn-secondary" style="cursor:pointer;">Cancel</button>
          <button type="submit" id="user-modal-submit" class="btn">Save account</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = function () {
    modal.style.display = "none";
  };

  modal.querySelector("#user-modal-close").addEventListener("click", closeModal);
  modal.querySelector("#user-modal-cancel").addEventListener("click", closeModal);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      closeModal();
    }
  });

  return modal;
}

function validateUserModalForm(form, editingUserId) {
  const nameInput = form.querySelector("#modal-user-name");
  const emailInput = form.querySelector("#modal-user-email");
  const roleSelect = form.querySelector("#modal-user-role");

  clearFieldError(nameInput);
  clearFieldError(emailInput);
  clearFieldError(roleSelect);

  let isValid = true;
  const nameVal = nameInput.value.trim();
  const emailVal = emailInput.value.trim().toLowerCase();
  const roleVal = roleSelect.value;

  // 1. Name validation (HTML5 + JS)
  if (!nameVal) {
    setFieldError(nameInput, "Full name is required.");
    isValid = false;
  } else if (nameVal.length < 3 || nameVal.length > 60) {
    setFieldError(nameInput, "Name must be between 3 and 60 characters.");
    isValid = false;
  } else if (!/^[A-Za-zÀ-ÿ\s'-]+$/.test(nameVal)) {
    setFieldError(nameInput, "Name can only contain letters, spaces, hyphens, or apostrophes.");
    isValid = false;
  }

  // 2. Email validation (HTML5 + JS)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailVal) {
    setFieldError(emailInput, "Email address is required.");
    isValid = false;
  } else if (!emailInput.checkValidity() || !emailRegex.test(emailVal)) {
    setFieldError(emailInput, "Please enter a valid email address (e.g. name@univ.dz).");
    isValid = false;
  } else {
    const users = getUsers();
    const duplicate = users.some(function (u) {
      return u.email.toLowerCase() === emailVal && u.id !== editingUserId;
    });
    if (duplicate) {
      setFieldError(emailInput, "An account with this email already exists.");
      isValid = false;
    }
  }

  // 3. Role validation
  const allowedRoles = ["Student", "Staff", "Admin"];
  if (!allowedRoles.includes(roleVal)) {
    setFieldError(roleSelect, "Please select a valid role.");
    isValid = false;
  }

  return isValid;
}

/* =========================================
   6. Initialize Admin Pages
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  renderAdminTopbar();
  fixSidebarNavigation();
  initializeNotifications();
  renderDashboardPage();

  const topSearchForm = document.querySelector("#search-form");
  const topSearch = document.querySelector("#search-form input");
  const usersSearch = document.querySelector("#users-filter input");
  const usersFilterForm = document.querySelector("#users-filter");
  const usersTable = document.querySelector("#users-list");
  const newestAccountsTable = document.querySelector("#newest-accounts");
  const roleFilter = document.querySelector("#users-filter select[name='role']");
  const statusFilter = document.querySelector("#users-filter select[name='status']");

  // Configure HTML5 validation attributes on search & filter inputs
  if (topSearch) {
    topSearch.setAttribute("maxlength", "80");
  }
  if (usersSearch) {
    usersSearch.setAttribute("maxlength", "80");
  }

  // Pre-fill search if ?q= is passed from dashboard
  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get("q");
  if (initialQuery) {
    if (usersSearch) usersSearch.value = initialQuery;
    if (topSearch) topSearch.value = initialQuery;
  }

  function renderUsersTable() {
    if (!usersTable) return;

    const users = getUsers();
    usersTable.innerHTML = users
      .map(function (user) {
        const toggleLabel = user.status === "Active" ? "Disable" : "Enable";
        return `
          <tr data-user-id="${escapeHTML(user.id)}">
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${escapeHTML(user.role)}</td>
            <td><span class="badge ${getStatusBadgeClass(user.status)}">${escapeHTML(user.status)}</span></td>
            <td>${escapeHTML(user.joined)}</td>
            <td class="actions">
              <a href="#" class="btn-secondary" data-action="edit">Edit</a>
              <a href="#" class="btn-secondary" data-action="toggle">${toggleLabel}</a>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function filterUsers() {
    if (topSearch && !validateSearchInput(topSearch)) return;
    if (usersSearch && !validateSearchInput(usersSearch)) return;

    const topSearchValue = topSearch ? topSearch.value.toLowerCase().trim() : "";
    const usersSearchValue = usersSearch ? usersSearch.value.toLowerCase().trim() : "";
    const searchValue = usersSearchValue || topSearchValue;

    const selectedRole = roleFilter ? roleFilter.value.toLowerCase() : "";
    const selectedStatus = statusFilter ? statusFilter.value.toLowerCase() : "";

    // Filter Users table on admin-users.html
    if (usersTable) {
      const users = getUsers();
      const rows = usersTable.querySelectorAll("tr");
      let visibleCount = 0;

      rows.forEach(function (row) {
        const rowText = row.textContent.toLowerCase();
        const role = row.cells[2] ? row.cells[2].textContent.toLowerCase().trim() : "";
        const status = row.cells[3] ? row.cells[3].textContent.toLowerCase().trim() : "";

        const matchesSearch = searchValue === "" || rowText.includes(searchValue);
        const matchesRole =
          selectedRole === "role: all" ||
          selectedRole === "all" ||
          selectedRole === "" ||
          role === selectedRole;
        const matchesStatus =
          selectedStatus === "status: all" ||
          selectedStatus === "all" ||
          selectedStatus === "" ||
          status === selectedStatus;

        if (matchesSearch && matchesRole && matchesStatus) {
          row.style.display = "";
          visibleCount++;
        } else {
          row.style.display = "none";
        }
      });

      const baseTotal =
        typeof UNIPEDIA_DATA !== "undefined" && UNIPEDIA_DATA.dashboardStats
          ? UNIPEDIA_DATA.dashboardStats.totalUsersCount
          : 421;
      const defaultLength = getDefaultUsers().length;
      const dynamicTotal = baseTotal + (users.length - defaultLength);

      const tableFooter = document.querySelector(".table-footer");
      if (tableFooter) {
        tableFooter.innerHTML =
          `Showing <span id="count-users">${visibleCount}</span> of ${dynamicTotal} users | Page 1 of 61`;
      }
    }

    // Filter Newest accounts on admin-dashboard.html
    if (newestAccountsTable) {
      const rows = newestAccountsTable.querySelectorAll("tr");
      rows.forEach(function (row) {
        const rowText = row.textContent.toLowerCase();
        row.style.display = searchValue === "" || rowText.includes(searchValue) ? "" : "none";
      });
    }
  }

  // Search form validation & navigation
  if (topSearchForm && topSearch) {
    topSearch.addEventListener("input", function () {
      if (usersSearch) usersSearch.value = topSearch.value;
      filterUsers();
    });

    topSearchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateSearchInput(topSearch)) return;

      // On dashboard, pressing Enter navigates to Users page with the query
      if (!usersTable && topSearch.value.trim() !== "") {
        window.location.href =
          "admin-users.html?q=" + encodeURIComponent(topSearch.value.trim());
      } else {
        filterUsers();
      }
    });
  }

  if (usersSearch) {
    usersSearch.addEventListener("input", function () {
      if (topSearch) topSearch.value = usersSearch.value;
      filterUsers();
    });
  }

  if (usersFilterForm) {
    usersFilterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      filterUsers();
    });
  }

  if (roleFilter) {
    roleFilter.addEventListener("change", filterUsers);
  }

  if (statusFilter) {
    statusFilter.addEventListener("change", filterUsers);
  }

  // Modal setup for Create Staff & Edit User
  if (usersTable) {
    renderUsersTable();

    const modal = ensureUserModal();
    const modalForm = modal.querySelector("#user-modal-form");
    const modalTitle = modal.querySelector("#user-modal-title");
    const modalIdInput = modal.querySelector("#modal-user-id");
    const modalNameInput = modal.querySelector("#modal-user-name");
    const modalEmailInput = modal.querySelector("#modal-user-email");
    const modalRoleSelect = modal.querySelector("#modal-user-role");
    const modalSubmitBtn = modal.querySelector("#user-modal-submit");

    // Live field validation on input
    modalNameInput.addEventListener("input", function () {
      clearFieldError(modalNameInput);
    });
    modalEmailInput.addEventListener("input", function () {
      clearFieldError(modalEmailInput);
    });

    function openCreateModal() {
      modalTitle.textContent = "Create staff account";
      modalSubmitBtn.textContent = "Create account";
      modalIdInput.value = "";
      modalNameInput.value = "";
      modalEmailInput.value = "";
      modalRoleSelect.value = "Staff";
      clearFieldError(modalNameInput);
      clearFieldError(modalEmailInput);
      clearFieldError(modalRoleSelect);
      modal.style.display = "flex";
      modalNameInput.focus();
    }

    function openEditModal(user) {
      modalTitle.textContent = "Edit user account";
      modalSubmitBtn.textContent = "Save changes";
      modalIdInput.value = user.id;
      modalNameInput.value = user.name;
      modalEmailInput.value = user.email;
      modalRoleSelect.value = user.role;
      clearFieldError(modalNameInput);
      clearFieldError(modalEmailInput);
      clearFieldError(modalRoleSelect);
      modal.style.display = "flex";
      modalNameInput.focus();
    }

    modalForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const editingId = modalIdInput.value.trim();

      if (!validateUserModalForm(modalForm, editingId)) {
        return;
      }

      const users = getUsers();
      const cleanName = modalNameInput.value.trim();
      const cleanEmail = modalEmailInput.value.trim();
      const cleanRole = modalRoleSelect.value;

      if (editingId) {
        const index = users.findIndex((u) => u.id === editingId);
        if (index !== -1) {
          users[index].name = cleanName;
          users[index].email = cleanEmail;
          users[index].role = cleanRole;
        }
        saveUsers(users);
        renderUsersTable();
        filterUsers();
        modal.style.display = "none";
        showToast("User information updated.");
      } else {
        const newUser = {
          id: "U-" + Date.now(),
          name: cleanName,
          email: cleanEmail,
          role: cleanRole,
          status: "Active",
          joined: getTodayShort(),
          joinedRelative: "Today",
          isNewest: true
        };
        users.unshift(newUser);
        saveUsers(users);
        renderUsersTable();
        filterUsers();
        modal.style.display = "none";
        showToast("Staff account created successfully.");
      }
    });

    // Event delegation for Edit, Disable/Enable, and Create staff account
    document.addEventListener("click", function (event) {
      const clickedLink = event.target.closest("a");
      if (!clickedLink) return;

      // Create staff account button on Users page
      if (clickedLink.textContent.trim() === "Create staff account") {
        event.preventDefault();
        openCreateModal();
        return;
      }

      const row = clickedLink.closest("tr");
      if (!row || !row.dataset.userId) return;

      const userId = row.dataset.userId;
      const action = clickedLink.dataset.action;

      if (action === "edit") {
        event.preventDefault();
        const users = getUsers();
        const targetUser = users.find((u) => u.id === userId);
        if (targetUser) {
          openEditModal(targetUser);
        }
      } else if (action === "toggle") {
        event.preventDefault();
        const users = getUsers();
        const targetUser = users.find((u) => u.id === userId);
        if (!targetUser) return;

        const nextStatus = targetUser.status === "Active" ? "Disabled" : "Active";
        const confirmed = confirm(
          `Are you sure you want to ${nextStatus === "Disabled" ? "disable" : "enable"} ${targetUser.name}'s account?`
        );
        if (!confirmed) return;

        targetUser.status = nextStatus;
        saveUsers(users);
        renderUsersTable();
        filterUsers();
        showToast(`Account ${nextStatus.toLowerCase()}.`);
      }
    });
  }

  // Initial filter pass
  filterUsers();
});
