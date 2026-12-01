
/* =========================================
   Unipedia - Staff JavaScript
   Handles:
   - Maintenance queue
   - Filters and search
   - Report details
   - Status updates
   - Appointments
   - History
========================================= */

const STORAGE_KEY = "unipedia_staff_reports";

/* =========================================
   1. Initial sample reports
========================================= */

const initialReports = [
  {
    id: "R-1044",
    title: "Water heater makes noise",
    location: "B - 214",
    category: "Appliances",
    urgency: "Low",
    submitted: "Oct 25",
    status: "New",
    lastUpdate: "-",
    student: "Ahmed Benali",
    description: "The water heater makes a strange noise.",
    appointment: "",
    notes: "",
    history: [
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 25",
        author: "Ahmed Benali"
      }
    ]
  },

  {
    id: "R-1043",
    title: "No hot water on 3rd floor",
    location: "A - 3rd fl.",
    category: "Plumbing",
    urgency: "High",
    submitted: "Oct 25",
    status: "New",
    lastUpdate: "-",
    student: "Meriem Saadi",
    description: "There is no hot water on the third floor.",
    appointment: "",
    notes: "",
    history: [
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 25",
        author: "Meriem Saadi"
      }
    ]
  },

  {
    id: "R-1042",
    title: "Leaking tap in bathroom",
    location: "B - 214",
    category: "Plumbing",
    urgency: "High",
    submitted: "Oct 23",
    status: "In progress",
    lastUpdate: "Oct 24",
    student: "Ahmed Benali",
    description: "The tap in the bathroom drips all day and water pools on the floor. It started three days ago.",
    appointment: "2026-10-26T10:00",
    notes: "Plumber scheduled.",
    history: [
      {
        status: "In progress",
        note: "Plumber scheduled",
        date: "Oct 24, 09:10",
        author: "Nadia Cherif"
      },
      {
        status: "Under review",
        note: "Report reviewed",
        date: "Oct 23, 10:40",
        author: "Nadia Cherif"
      },
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 23, 08:15",
        author: "Ahmed Benali"
      }
    ]
  },

  {
    id: "R-1040",
    title: "Corridor light flickering",
    location: "C - 1st fl.",
    category: "Electrical",
    urgency: "Medium",
    submitted: "Oct 22",
    status: "Under review",
    lastUpdate: "Oct 23",
    student: "Rafik Bouzid",
    description: "The corridor light keeps flickering.",
    appointment: "",
    notes: "",
    history: [
      {
        status: "Under review",
        note: "Report reviewed",
        date: "Oct 23",
        author: "Nadia Cherif"
      },
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 22",
        author: "Rafik Bouzid"
      }
    ]
  },

  {
    id: "R-1038",
    title: "Broken desk lamp",
    location: "B - 214",
    category: "Electrical",
    urgency: "Low",
    submitted: "Oct 20",
    status: "Under review",
    lastUpdate: "Oct 21",
    student: "Meriem Saadi",
    description: "The desk lamp is broken.",
    appointment: "",
    notes: "",
    history: [
      {
        status: "Under review",
        note: "Report reviewed",
        date: "Oct 21",
        author: "Nadia Cherif"
      },
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 20",
        author: "Meriem Saadi"
      }
    ]
  },

  {
    id: "R-1031",
    title: "Window will not close",
    location: "B - 214",
    category: "Room & Building",
    urgency: "Medium",
    submitted: "Oct 14",
    status: "Resolved",
    lastUpdate: "Oct 18",
    student: "Ahmed Benali",
    description: "The room window cannot be closed properly.",
    appointment: "",
    notes: "Window repaired.",
    history: [
      {
        status: "Resolved",
        note: "Window repaired",
        date: "Oct 18",
        author: "Nadia Cherif"
      },
      {
        status: "In progress",
        note: "Repair started",
        date: "Oct 16",
        author: "Nadia Cherif"
      },
      {
        status: "New",
        note: "Report submitted",
        date: "Oct 14",
        author: "Ahmed Benali"
      }
    ]
  }
];


/* =========================================
   2. Load and save reports
========================================= */

function getReports() {
  const savedReports = localStorage.getItem(STORAGE_KEY);

  if (savedReports) {
    return JSON.parse(savedReports);
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(initialReports)
  );

  return initialReports;
}

function saveReports(reports) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(reports)
  );
}


/* =========================================
   3. General helper functions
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

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => {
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


/* =========================================
   4. Maintenance queue
========================================= */

function initializeQueue() {
  const reportsList = document.getElementById("reports-list");

  // This page doesn't contain the queue.
  if (!reportsList) return;

  const searchInput = document.querySelector(
    '#queue-filter input[name="q"]'
  );

  const statusSelect = document.querySelector(
    '#queue-filter select[name="status"]'
  );

  const categorySelect = document.querySelector(
    '#queue-filter select[name="category"]'
  );

  const urgencySelect = document.querySelector(
    '#queue-filter select[name="urgency"]'
  );

  const buildingSelect = document.querySelector(
    '#queue-filter select[name="building"]'
  );

  const filterForm = document.getElementById("queue-filter");

  function updateCounters(reports) {
    const newCount = reports.filter(
      report => report.status === "New"
    ).length;

    const reviewCount = reports.filter(
      report => report.status === "Under review"
    ).length;

    const progressCount = reports.filter(
      report => report.status === "In progress"
    ).length;

    // Resolved reports in the current displayed dataset.
    const resolvedCount = reports.filter(
      report => report.status === "Resolved"
    ).length;

    document.getElementById("count-new").textContent = newCount;
    document.getElementById("count-review").textContent = reviewCount;
    document.getElementById("count-progress").textContent = progressCount;
    document.getElementById("count-resolved").textContent = resolvedCount;
  }

  function renderReports(reports) {
    reportsList.innerHTML = reports.map(report => `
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
    `).join("");

    document.getElementById("count-reports").textContent =
      reports.length;
  }

  function applyFilters() {
    const reports = getReports();

    const searchValue = searchInput.value.trim().toLowerCase();

    // "Status: All" etc. are the default option text.
    const statusValue = statusSelect.value.startsWith("Status:")
      ? ""
      : statusSelect.value;

    const categoryValue = categorySelect.value.startsWith("Category:")
      ? ""
      : categorySelect.value;

    const urgencyValue = urgencySelect.value.startsWith("Urgency:")
      ? ""
      : urgencySelect.value;

    const buildingValue = buildingSelect.value.startsWith("Building:")
      ? ""
      : buildingSelect.value;

    const filteredReports = reports.filter(report => {
      const matchesSearch =
        report.id.toLowerCase().includes(searchValue) ||
        report.title.toLowerCase().includes(searchValue);

      const matchesStatus =
        !statusValue || report.status === statusValue;

      const matchesCategory =
        !categoryValue || report.category === categoryValue;

      const matchesUrgency =
        !urgencyValue || report.urgency === urgencyValue;

      const matchesBuilding =
        !buildingValue ||
        report.location.startsWith(buildingValue);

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

  // Filter submit
  filterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applyFilters();
  });

  // Live search
  searchInput.addEventListener("input", applyFilters);

  // Filters update immediately
  statusSelect.addEventListener("change", applyFilters);
  categorySelect.addEventListener("change", applyFilters);
  urgencySelect.addEventListener("change", applyFilters);
  buildingSelect.addEventListener("change", applyFilters);

  // Initial display
  applyFilters();
}


/* =========================================
   5. Report details page
========================================= */

function initializeReportDetails() {
  const updateForm = document.getElementById("report-update");

  // This page doesn't contain the update form.
  if (!updateForm) return;

  const statusSelect = document.getElementById("status");
  const appointmentInput = document.getElementById("slot");
  const noteInput = document.getElementById("note");

  const currentStatus = document.getElementById("current-status");
  const historyList = document.getElementById("history");

  const reportId = new URLSearchParams(
    window.location.search
  ).get("id") || "R-1042";

  let reports = getReports();

  let report = reports.find(
    item => item.id === reportId
  );

  // If the report ID is invalid, use R-1042.
  if (!report) {
    report = reports.find(
      item => item.id === "R-1042"
    );
  }

  if (!report) return;

  function renderReport() {
    // Status
    statusSelect.value = report.status;

    currentStatus.textContent = report.status;
    currentStatus.className =
      "badge " + getBadgeClass(report.status);

    // Appointment
    appointmentInput.value = report.appointment || "";

    // Report history
    historyList.innerHTML = report.history.map(item => `
      <li>
        <strong>${escapeHTML(item.status)}</strong>
        ${item.note ? " - " + escapeHTML(item.note) : ""}
        <br>
        <small>
          ${escapeHTML(item.date)}
          ${item.author ? ", " + escapeHTML(item.author) : ""}
        </small>
      </li>
    `).join("");
  }

  function saveReport() {
    reports = getReports();

    const index = reports.findIndex(
      item => item.id === report.id
    );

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
      author: "Nadia Cherif"
    });
  }

  // Save update button
  updateForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const newStatus = statusSelect.value;
    const newAppointment = appointmentInput.value;
    const newNote = noteInput.value.trim();

    const statusChanged = newStatus !== report.status;
    const appointmentChanged =
      newAppointment !== report.appointment;

    // Update values
    report.status = newStatus;
    report.appointment = newAppointment;
    report.notes = newNote;
    report.lastUpdate = getToday();

    // Add history entry
    if (statusChanged || newNote || appointmentChanged) {
      let historyNote = newNote || "Report updated";

      if (appointmentChanged && newAppointment) {
        historyNote += " | Appointment updated";
      }

      addHistory(newStatus, historyNote);
    }

    saveReport();
    renderReport();

    alert("Report updated successfully.");
  });

  // Mark as resolved button
  const resolveButton = document.querySelector(
    ".report-actions .btn-danger"
  );

  if (resolveButton) {
    resolveButton.addEventListener("click", function () {
      if (report.status === "Resolved") {
        alert("This report is already resolved.");
        return;
      }

      const confirmed = confirm(
        "Are you sure you want to mark this report as resolved?"
      );

      if (!confirmed) return;

      report.status = "Resolved";
      report.lastUpdate = getToday();

      addHistory(
        "Resolved",
        "Report marked as resolved by staff."
      );

      saveReport();
      renderReport();

      alert("Report marked as resolved.");
    });
  }

  // Return to student button
  const returnButton = document.querySelector(
    ".report-actions .btn-secondary"
  );

  if (returnButton) {
    returnButton.addEventListener("click", function () {
      alert(
        "Return-to-student functionality is a demo placeholder. " +
        "In the full application, this would notify the student " +
        "and request additional information."
      );
    });
  }

  // Initial page load
  renderReport();
}


/* =========================================
   6. Initialize
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  initializeQueue();
  initializeReportDetails();
});
