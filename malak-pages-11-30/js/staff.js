
/* =========================================================
   Unipedia - Staff JavaScript (js/staff.js)
   Requires: js/data.js (UNIPEDIA_DATA)
   Handles:
   - Dynamic profile, notifications, and filter options from data.js
   - Maintenance queue rendering & localStorage persistence
   - Multi-filter & live search (Queue + Topbar search)
   - Dynamic Report Details rendering (?id=R-XXXX)
   - HTML5 + JavaScript validation on Report Update, Queue Filter & Search forms
   - Status updates, appointments, return-to-student, resolve & history
========================================================= */

const STORAGE_KEY = "unipedia_staff_reports";

/* =========================================
   1. Data Helpers (reads from UNIPEDIA_DATA)
========================================= */

function getDefaultReports() {
  if (typeof UNIPEDIA_DATA !== "undefined" && Array.isArray(UNIPEDIA_DATA.reports)) {
    return JSON.parse(JSON.stringify(UNIPEDIA_DATA.reports));
  }
  return [];
}

function getReports() {
  try {
    const savedReports = localStorage.getItem(STORAGE_KEY);
    if (savedReports) {
      const parsed = JSON.parse(savedReports);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Could not read reports from localStorage:", error);
  }

  const defaults = getDefaultReports();
  saveReports(defaults);
  return defaults;
}

function saveReports(reports) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (error) {
    console.warn("Could not save reports to localStorage:", error);
  }
}

/* =========================================
   2. General Helper Functions
========================================= */

function getToday() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function getCurrentDateTime() {
  return new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatAppointmentDisplay(isoValue) {
  if (!isoValue) return "Not scheduled yet";
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return isoValue;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function getBadgeClass(value) {
  const classes = {
    "New": "badge-new",
    "Under review": "badge-review",
    "In progress": "badge-progress",
    "Waiting for student": "badge-pending",
    "Resolved": "badge-resolved",

    "High": "badge-high",
    "Medium": "badge-medium",
    "Low": "badge-low"
  };

  return classes[value] || "";
}

function getCurrentStaffName() {
  if (
    typeof UNIPEDIA_DATA !== "undefined" &&
    UNIPEDIA_DATA.currentUsers &&
    UNIPEDIA_DATA.currentUsers.staff
  ) {
    return UNIPEDIA_DATA.currentUsers.staff.name;
  }
  return "Nadia Cherif";
}

/* =========================================
   3. Validation Helpers (HTML5 + JS)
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
    setFieldError(input, "Angle brackets (< or >) are not allowed.");
    return false;
  }

  return true;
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
   4. Shared Topbar (Profile, Notifications, Search)
========================================= */

function initializeStaffTopbar() {
  if (
    typeof UNIPEDIA_DATA !== "undefined" &&
    UNIPEDIA_DATA.currentUsers &&
    UNIPEDIA_DATA.currentUsers.staff
  ) {
    const staffUser = UNIPEDIA_DATA.currentUsers.staff;
    const avatarEl = document.querySelector(".topbar .user .avatar");
    const nameEl = document.querySelector(".topbar .user-info strong");
    const roleEl = document.querySelector(".topbar .user-info span");

    if (avatarEl) avatarEl.textContent = staffUser.initials;
    if (nameEl) nameEl.textContent = staffUser.name;
    if (roleEl) roleEl.textContent = staffUser.roleLabel;
  }

  // Notifications dropdown
  const notifBtn = document.querySelector(".topbar .notif");
  if (notifBtn) {
    const notifications =
      typeof UNIPEDIA_DATA !== "undefined" &&
      UNIPEDIA_DATA.notifications &&
      Array.isArray(UNIPEDIA_DATA.notifications.staff)
        ? UNIPEDIA_DATA.notifications.staff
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
        '<button type="button" id="mark-staff-notifs-read" style="background:none;border:none;color:#2D5652;font-size:12px;font-weight:600;cursor:pointer;">Mark all read</button>' +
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

      const markBtn = document.getElementById("mark-staff-notifs-read");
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
}

/* =========================================
   5. Maintenance Queue (staff-queue.html)
========================================= */

function populateQueueFilterOptions(statusSelect, categorySelect, urgencySelect, buildingSelect) {
  if (typeof UNIPEDIA_DATA === "undefined" || !UNIPEDIA_DATA.options) return;
  const opts = UNIPEDIA_DATA.options;

  function fillSelect(selectEl, labelPrefix, items) {
    if (!selectEl || !Array.isArray(items)) return;
    selectEl.innerHTML =
      `<option>${escapeHTML(labelPrefix)}: All</option>` +
      items
        .map(function (item) {
          return `<option value="${escapeHTML(item)}">${escapeHTML(item)}</option>`;
        })
        .join("");
  }

  fillSelect(statusSelect, "Status", opts.reportStatuses);
  fillSelect(categorySelect, "Category", opts.reportCategories);
  fillSelect(urgencySelect, "Urgency", opts.reportUrgencies);
  fillSelect(buildingSelect, "Building", opts.buildings);
}

function initializeQueue() {
  const reportsList = document.getElementById("reports-list");
  if (!reportsList) return;

  const topSearchForm = document.getElementById("search-form");
  const topSearchInput = topSearchForm ? topSearchForm.querySelector('input[name="q"]') : null;

  const searchInput = document.querySelector('#queue-filter input[name="q"]');
  const statusSelect = document.querySelector('#queue-filter select[name="status"]');
  const categorySelect = document.querySelector('#queue-filter select[name="category"]');
  const urgencySelect = document.querySelector('#queue-filter select[name="urgency"]');
  const buildingSelect = document.querySelector('#queue-filter select[name="building"]');
  const filterForm = document.getElementById("queue-filter");

  // Populate filter options dynamically from data.js
  populateQueueFilterOptions(statusSelect, categorySelect, urgencySelect, buildingSelect);

  // Set HTML5 validation attributes
  if (topSearchInput) topSearchInput.setAttribute("maxlength", "80");
  if (searchInput) searchInput.setAttribute("maxlength", "80");

  // Support ?q= query parameter passed from report details page
  const initialQuery = new URLSearchParams(window.location.search).get("q");
  if (initialQuery) {
    if (searchInput) searchInput.value = initialQuery;
    if (topSearchInput) topSearchInput.value = initialQuery;
  }

  function updateCounters(reports) {
    const newCount = reports.filter((r) => r.status === "New").length;
    const reviewCount = reports.filter((r) => r.status === "Under review").length;
    const progressCount = reports.filter((r) => r.status === "In progress").length;
    const resolvedCount = reports.filter((r) => r.status === "Resolved").length;

    const countNewEl = document.getElementById("count-new");
    const countReviewEl = document.getElementById("count-review");
    const countProgressEl = document.getElementById("count-progress");
    const countResolvedEl = document.getElementById("count-resolved");

    if (countNewEl) countNewEl.textContent = newCount;
    if (countReviewEl) countReviewEl.textContent = reviewCount;
    if (countProgressEl) countProgressEl.textContent = progressCount;
    if (countResolvedEl) countResolvedEl.textContent = resolvedCount;
  }

  function renderReports(reports) {
    if (reports.length === 0) {
      reportsList.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; color:#718096; padding:24px;">
            No maintenance reports match your current filters.
          </td>
        </tr>
      `;
    } else {
      reportsList.innerHTML = reports
        .map(function (report) {
          return `
            <tr class="${report.urgency === "High" ? "urgent" : ""}">
              <td>${escapeHTML(report.id)}</td>
              <td>${escapeHTML(report.title)}</td>
              <td>${escapeHTML(report.location)}</td>
              <td>${escapeHTML(report.category)}</td>
              <td>
                <span class="badge ${getBadgeClass(report.urgency)}">
                  ${escapeHTML(report.urgency)}
                </span>
              </td>
              <td>${escapeHTML(report.submitted)}</td>
              <td>
                <span class="badge ${getBadgeClass(report.status)}">
                  ${escapeHTML(report.status)}
                </span>
              </td>
              <td>${escapeHTML(report.lastUpdate)}</td>
              <td>
                <a href="staff-report-details.html?id=${encodeURIComponent(report.id)}"
                   class="btn-secondary">
                  Open
                </a>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    const countReportsEl = document.getElementById("count-reports");
    if (countReportsEl) {
      countReportsEl.textContent = reports.length;
    }
  }

  function applyFilters() {
    if (searchInput && !validateSearchInput(searchInput)) return;
    if (topSearchInput && !validateSearchInput(topSearchInput)) return;

    const reports = getReports();
    const searchValue = searchInput ? searchInput.value.trim().toLowerCase() : "";

    const statusValue =
      statusSelect && !statusSelect.value.startsWith("Status:") ? statusSelect.value : "";
    const categoryValue =
      categorySelect && !categorySelect.value.startsWith("Category:") ? categorySelect.value : "";
    const urgencyValue =
      urgencySelect && !urgencySelect.value.startsWith("Urgency:") ? urgencySelect.value : "";
    const buildingValue =
      buildingSelect && !buildingSelect.value.startsWith("Building:") ? buildingSelect.value : "";

    const filteredReports = reports.filter(function (report) {
      const matchesSearch =
        searchValue === "" ||
        report.id.toLowerCase().includes(searchValue) ||
        report.title.toLowerCase().includes(searchValue) ||
        report.location.toLowerCase().includes(searchValue) ||
        (report.student && report.student.toLowerCase().includes(searchValue));

      const matchesStatus = !statusValue || report.status === statusValue;
      const matchesCategory = !categoryValue || report.category === categoryValue;
      const matchesUrgency = !urgencyValue || report.urgency === urgencyValue;

      // Matches both report.building ("Block B") and short prefix ("B - 214")
      const shortBuildingCode = buildingValue.replace(/^Block\s+/i, "");
      const matchesBuilding =
        !buildingValue ||
        report.building === buildingValue ||
        report.location.startsWith(shortBuildingCode + " ");

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesUrgency &&
        matchesBuilding
      );
    });

    renderReports(filteredReports);
    updateCounters(reports);
  }

  // Filter form submit (with JS validation)
  if (filterForm) {
    filterForm.setAttribute("novalidate", "");
    filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      applyFilters();
    });
  }

  // Sync topbar search and queue filter search
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      if (topSearchInput) topSearchInput.value = searchInput.value;
      applyFilters();
    });
  }

  if (topSearchInput && topSearchForm) {
    topSearchInput.addEventListener("input", function () {
      if (searchInput) searchInput.value = topSearchInput.value;
      applyFilters();
    });

    topSearchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      applyFilters();
    });
  }

  if (statusSelect) statusSelect.addEventListener("change", applyFilters);
  if (categorySelect) categorySelect.addEventListener("change", applyFilters);
  if (urgencySelect) urgencySelect.addEventListener("change", applyFilters);
  if (buildingSelect) buildingSelect.addEventListener("change", applyFilters);

  // Initial display
  applyFilters();
}

/* =========================================
   6. Report Details Page (staff-report-details.html)
========================================= */

function initializeReportDetails() {
  const updateForm = document.getElementById("report-update");
  if (!updateForm) return;

  // Wire topbar search on details page to redirect back to queue with query
  const topSearchForm = document.getElementById("search-form");
  const topSearchInput = topSearchForm ? topSearchForm.querySelector('input[name="q"]') : null;
  if (topSearchForm && topSearchInput) {
    topSearchInput.setAttribute("maxlength", "80");
    topSearchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateSearchInput(topSearchInput)) return;
      const query = topSearchInput.value.trim();
      window.location.href = query
        ? "staff-queue.html?q=" + encodeURIComponent(query)
        : "staff-queue.html";
    });
  }

  const statusSelect = document.getElementById("status");
  const appointmentInput = document.getElementById("slot");
  const noteInput = document.getElementById("note");
  const currentStatus = document.getElementById("current-status");
  const historyList = document.getElementById("history");

  // Populate status options dynamically from data.js
  if (
    statusSelect &&
    typeof UNIPEDIA_DATA !== "undefined" &&
    UNIPEDIA_DATA.options &&
    Array.isArray(UNIPEDIA_DATA.options.reportStatuses)
  ) {
    statusSelect.innerHTML = UNIPEDIA_DATA.options.reportStatuses
      .map(function (st) {
        return `<option value="${escapeHTML(st)}">${escapeHTML(st)}</option>`;
      })
      .join("");
  }

  // Configure HTML5 validation attributes on update form
  updateForm.setAttribute("novalidate", "");
  if (statusSelect) statusSelect.setAttribute("required", "");
  if (noteInput) {
    noteInput.setAttribute("minlength", "5");
    noteInput.setAttribute("maxlength", "500");
  }

  const reportId = new URLSearchParams(window.location.search).get("id") || "R-1042";
  let reports = getReports();
  let report = reports.find((item) => item.id === reportId);

  if (!report) {
    report = reports[0];
  }
  if (!report) return;

  function renderReport() {
    // Populate Report Information card dynamically from data.js / localStorage
    const infoCard = document.querySelector(".report-info");
    if (infoCard) {
      const titleEl = infoCard.querySelector("h3:first-of-type");
      const metaParagraphs = infoCard.querySelectorAll(":scope > p");
      const detailValues = infoCard.querySelectorAll("dl dd");

      if (titleEl) {
        titleEl.textContent = report.title;
      }

      if (metaParagraphs[0]) {
        metaParagraphs[0].innerHTML =
          `<strong>Report ${escapeHTML(report.id)}</strong> | ` +
          `${escapeHTML(report.student || "Student")} | ` +
          `${escapeHTML(report.fullLocation || report.location)}`;
      }

      if (metaParagraphs[1]) {
        const urgencyBadge = metaParagraphs[1].querySelector(".badge:first-of-type");
        if (urgencyBadge) {
          urgencyBadge.textContent = report.urgency;
          urgencyBadge.className = "badge " + getBadgeClass(report.urgency);
        }
      }

      if (detailValues[0]) {
        detailValues[0].textContent = report.category;
      }
      if (detailValues[1]) {
        detailValues[1].textContent = report.description;
      }
      if (detailValues[2]) {
        detailValues[2].textContent = report.appointment
          ? formatAppointmentDisplay(report.appointment)
          : report.appointmentNote || "Not scheduled yet";
      }
    }

    // Status badge & select
    statusSelect.value = report.status;
    currentStatus.textContent = report.status;
    currentStatus.className = "badge " + getBadgeClass(report.status);

    // Appointment input
    appointmentInput.value = report.appointment || "";

    // Report history timeline
    historyList.innerHTML = report.history
      .map(function (item) {
        return `
          <li>
            <strong>${escapeHTML(item.status)}</strong>
            ${item.note ? " - " + escapeHTML(item.note) : ""}
            <br>
            <small>
              ${escapeHTML(item.date)}
              ${item.author ? ", " + escapeHTML(item.author) : ""}
            </small>
          </li>
        `;
      })
      .join("");
  }

  function saveReport() {
    reports = getReports();
    const index = reports.findIndex((item) => item.id === report.id);
    if (index !== -1) {
      reports[index] = report;
      saveReports(reports);
    }
  }

  function addHistory(status, note) {
    report.history.unshift({
      status: status,
      note: note,
      date: getCurrentDateTime(),
      author: getCurrentStaffName()
    });
  }

  // HTML5 + JavaScript Validation for Report Update Form
  function validateReportUpdateForm(requireNoteReason) {
    clearFieldError(statusSelect);
    clearFieldError(appointmentInput);
    clearFieldError(noteInput);

    let isValid = true;
    const newStatus = statusSelect.value;
    const newAppointment = appointmentInput.value;
    const newNote = noteInput.value.trim();

    const allowedStatuses =
      typeof UNIPEDIA_DATA !== "undefined" &&
      UNIPEDIA_DATA.options &&
      Array.isArray(UNIPEDIA_DATA.options.reportStatuses)
        ? UNIPEDIA_DATA.options.reportStatuses
        : ["New", "Under review", "In progress", "Waiting for student", "Resolved"];

    if (!allowedStatuses.includes(newStatus)) {
      setFieldError(statusSelect, "Please select a valid report status.");
      isValid = false;
    }

    if (newAppointment) {
      const parsedDate = new Date(newAppointment);
      if (Number.isNaN(parsedDate.getTime())) {
        setFieldError(appointmentInput, "Please enter a valid appointment date and time.");
        isValid = false;
      }
    }

    const statusChanged = newStatus !== report.status;
    if ((requireNoteReason || statusChanged) && newNote.length < 5) {
      setFieldError(
        noteInput,
        "Please enter a note for the student (at least 5 characters) explaining this update."
      );
      isValid = false;
    } else if (newNote.length > 500) {
      setFieldError(noteInput, "Note cannot exceed 500 characters.");
      isValid = false;
    }

    return isValid;
  }

  noteInput.addEventListener("input", function () {
    clearFieldError(noteInput);
  });
  appointmentInput.addEventListener("change", function () {
    clearFieldError(appointmentInput);
  });
  statusSelect.addEventListener("change", function () {
    clearFieldError(statusSelect);
  });

  // Save update button
  updateForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateReportUpdateForm(false)) {
      return;
    }

    const newStatus = statusSelect.value;
    const newAppointment = appointmentInput.value;
    const newNote = noteInput.value.trim();

    const statusChanged = newStatus !== report.status;
    const appointmentChanged = newAppointment !== (report.appointment || "");

    if (!statusChanged && !appointmentChanged && !newNote) {
      setFieldError(noteInput, "Make a status/appointment change or write a note before saving.");
      return;
    }

    report.status = newStatus;
    report.appointment = newAppointment;
    if (newAppointment) {
      report.appointmentNote = formatAppointmentDisplay(newAppointment);
    }
    report.notes = newNote;
    report.lastUpdate = getToday();

    let historyNote = newNote || "Report updated";
    if (appointmentChanged && newAppointment) {
      historyNote += " | Appointment: " + formatAppointmentDisplay(newAppointment);
    }

    addHistory(newStatus, historyNote);
    saveReport();
    renderReport();
    noteInput.value = "";
    showToast("Report updated successfully.");
  });

  // Mark as resolved button
  const resolveButton = document.querySelector(".report-actions .btn-danger");
  if (resolveButton) {
    resolveButton.addEventListener("click", function () {
      if (report.status === "Resolved") {
        showToast("This report is already resolved.", true);
        return;
      }

      const confirmed = confirm("Are you sure you want to mark this report as resolved?");
      if (!confirmed) return;

      const customNote = noteInput.value.trim();
      report.status = "Resolved";
      report.lastUpdate = getToday();

      addHistory(
        "Resolved",
        customNote || "Report marked as resolved by staff."
      );

      saveReport();
      renderReport();
      noteInput.value = "";
      showToast("Report marked as resolved.");
    });
  }

  // Return to student button (sets status to "Waiting for student" with note validation)
  const returnButton = document.querySelector(".report-actions .btn-secondary");
  if (returnButton) {
    returnButton.addEventListener("click", function () {
      if (!validateReportUpdateForm(true)) {
        return;
      }

      const noteText = noteInput.value.trim();
      report.status = "Waiting for student";
      report.notes = noteText;
      report.lastUpdate = getToday();

      addHistory("Waiting for student", noteText);
      saveReport();
      renderReport();
      noteInput.value = "";
      showToast("Report returned to student for more details.");
    });
  }

  // Initial page load
  renderReport();
}

/* =========================================
   7. Initialize
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  initializeStaffTopbar();
  initializeQueue();
  initializeReportDetails();
});

