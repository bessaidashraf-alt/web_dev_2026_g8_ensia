/* ===== admin.js : Admin pages interactions ===== */

document.addEventListener("DOMContentLoaded", function () {

  /* =========================
     1. SEARCH
  ========================= */

  const topSearch = document.querySelector("#search-form input");
  const usersSearch = document.querySelector("#users-filter input");
  const usersFilterForm = document.querySelector("#users-filter");

  const usersTable = document.querySelector("#users-list");
  const newestAccountsTable = document.querySelector("#newest-accounts");

  const roleFilter = document.querySelector("#users-filter select[name='role']");
  const statusFilter = document.querySelector("#users-filter select[name='status']");

  function filterUsers() {

    // Get search values
    const topSearchValue = topSearch
      ? topSearch.value.toLowerCase().trim()
      : "";

    const usersSearchValue = usersSearch
      ? usersSearch.value.toLowerCase().trim()
      : "";

    const searchValue = usersSearchValue || topSearchValue;

    // Get selected role
    const selectedRole = roleFilter
      ? roleFilter.value.toLowerCase()
      : "";

    // Get selected status
    const selectedStatus = statusFilter
      ? statusFilter.value.toLowerCase()
      : "";

    // Filter users table
    if (usersTable) {

      const rows = usersTable.querySelectorAll("tr");
      let visibleCount = 0;

      rows.forEach(function (row) {

        const rowText = row.textContent.toLowerCase();

        const role = row.cells[2]
          ? row.cells[2].textContent.toLowerCase().trim()
          : "";

        const status = row.cells[3]
          ? row.cells[3].textContent.toLowerCase().trim()
          : "";

        const matchesSearch =
          searchValue === "" || rowText.includes(searchValue);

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

      // Update number of visible users
      const countUsers = document.querySelector("#count-users");

      if (countUsers) {
        countUsers.textContent = visibleCount;
      }

      // Update footer
      const tableFooter = document.querySelector(".table-footer");

      if (tableFooter) {
        tableFooter.innerHTML =
          `Showing <span id="count-users">${visibleCount}</span> of 421 users | Page 1`;
      }

    }


    // Filter newest accounts on dashboard
    if (newestAccountsTable) {

      const rows = newestAccountsTable.querySelectorAll("tr");

      rows.forEach(function (row) {

        const rowText = row.textContent.toLowerCase();

        if (
          searchValue === "" ||
          rowText.includes(searchValue)
        ) {
          row.style.display = "";
        } else {
          row.style.display = "none";
        }

      });

    }

  }


  // Search while typing
  if (topSearch) {
    topSearch.addEventListener("input", filterUsers);
  }

  if (usersSearch) {
    usersSearch.addEventListener("input", filterUsers);
  }


  // Filter button
  if (usersFilterForm) {

    usersFilterForm.addEventListener("submit", function (event) {

      event.preventDefault();
      filterUsers();

    });

  }


  /* =========================
     2. EDIT / ENABLE / DISABLE
  ========================= */

  document.addEventListener("click", function (event) {

    const clickedLink = event.target.closest("a");

    if (!clickedLink) {
      return;
    }


    /* ----- Edit user ----- */

    if (clickedLink.classList.contains("btn-secondary") &&
        clickedLink.textContent.trim() === "Edit") {

      event.preventDefault();

      const row = clickedLink.closest("tr");

      if (!row) {
        return;
      }

      const nameCell = row.cells[0];
      const emailCell = row.cells[1];
      const roleCell = row.cells[2];

      const currentName = nameCell.textContent;
      const currentEmail = emailCell.textContent;
      const currentRole = roleCell.textContent;

      const newName = prompt("Enter the user's name:", currentName);

      // Cancel
      if (newName === null) {
        return;
      }

      const newEmail = prompt("Enter the user's email:", currentEmail);

      if (newEmail === null) {
        return;
      }

      const newRole = prompt(
        "Enter the user's role (Student, Staff, Admin):",
        currentRole
      );

      if (newRole === null) {
        return;
      }

      // Update the row
      nameCell.textContent = newName.trim();
      emailCell.textContent = newEmail.trim();
      roleCell.textContent = newRole.trim();

      alert("User information updated.");

      filterUsers();

    }


    /* ----- Enable / Disable user ----- */

    if (
      clickedLink.classList.contains("btn-secondary") &&
      (
        clickedLink.textContent.trim() === "Disable" ||
        clickedLink.textContent.trim() === "Enable"
      )
    ) {

      event.preventDefault();

      const row = clickedLink.closest("tr");

      if (!row) {
        return;
      }

      const statusCell = row.cells[3];
      const currentStatus = statusCell.textContent.trim();

      if (currentStatus === "Active") {

        const confirmDisable = confirm(
          "Are you sure you want to disable this account?"
        );

        if (!confirmDisable) {
          return;
        }

        statusCell.innerHTML =
          '<span class="badge badge-disabled">Disabled</span>';

        clickedLink.textContent = "Enable";

      } else {

        const confirmEnable = confirm(
          "Are you sure you want to enable this account?"
        );

        if (!confirmEnable) {
          return;
        }

        statusCell.innerHTML =
          '<span class="badge badge-active">Active</span>';

        clickedLink.textContent = "Disable";

      }

      filterUsers();

    }


    /* =========================
       3. CREATE STAFF ACCOUNT
    ========================= */

    if (
      clickedLink.textContent.trim() === "Create staff account" &&
      usersTable
    ) {

      event.preventDefault();

      const name = prompt("Enter staff member's name:");

      if (!name || name.trim() === "") {
        return;
      }

      const email = prompt("Enter staff member's email:");

      if (!email || email.trim() === "") {
        return;
      }

      // Create new table row
      const newRow = document.createElement("tr");

      newRow.innerHTML = `
        <td></td>
        <td></td>
        <td>Staff</td>
        <td><span class="badge badge-active">Active</span></td>
        <td>Today</td>
        <td class="actions">
          <a href="#" class="btn-secondary">Edit</a>
          <a href="#" class="btn-secondary">Disable</a>
        </td>
      `;

      // Use textContent for user-provided data
      newRow.cells[0].textContent = name.trim();
      newRow.cells[1].textContent = email.trim();

      // Add new user to the table
      usersTable.appendChild(newRow);

      alert("Staff account added to the table.");

      filterUsers();

    }


    /* =========================
       4. NOTIFICATIONS
    ========================= */

    if (clickedLink.classList.contains("notif")) {

      event.preventDefault();

      alert("You have no new notifications.");

    }


    /* =========================
       5. PROFILE
    ========================= */

    if (clickedLink.textContent.trim() === "Profile") {

      event.preventDefault();

      alert("Admin profile page is not available yet.");

    }


    /* =========================
       6. SERVICES NOT CONNECTED YET
    ========================= */

    if (
      clickedLink.getAttribute("href") === "#" &&
      clickedLink.closest(".sidebar nav") &&
      clickedLink.textContent.trim() !== "Profile"
    ) {

      event.preventDefault();

      alert(
        clickedLink.textContent.trim() +
        " page is not connected yet."
      );

    }

  });


  /* =========================
     7. INITIAL FILTER
  ========================= */

  filterUsers();

});