document.addEventListener("DOMContentLoaded", () => {
  if (typeof UNIPEDIA_DATA === "undefined") return;

  const { currentUser, fixitReports, moneyRequests, skillsExchanges } = UNIPEDIA_DATA;

  // 1. Populate User Profile & Welcome Header
  document.getElementById("user-avatar").textContent = currentUser.initials;
  document.getElementById("user-fullname").textContent = currentUser.fullName;
  document.getElementById("user-role").textContent = `Student · ${currentUser.block}`;
  document.getElementById("user-location").textContent = `${currentUser.block} · ${currentUser.room}`;
  document.getElementById("user-firstname").textContent = currentUser.firstName;

  // 2. Populate KPI Stat Cards
  document.getElementById("stat-fixit-value").textContent = `${fixitReports.length} Active`;
  document.getElementById("stat-fixit-meta").textContent =
    fixitReports.length > 0 ? `${fixitReports.length} open report` : "All clear";

  const totalDA = moneyRequests.reduce((sum, req) => sum + req.amount, 0);
  document.getElementById("stat-money-value").textContent = `${totalDA.toLocaleString()} DA`;
  document.getElementById("stat-money-meta").textContent =
    moneyRequests.length > 0 ? `${moneyRequests.length} active request` : "No pending requests";

  document.getElementById("stat-skills-value").textContent = `${skillsExchanges.length} Sessions`;
  document.getElementById("stat-skills-meta").textContent =
    skillsExchanges.length > 0 ? "Upcoming session scheduled" : "No upcoming exchanges";

  // 3. Render Fix It List
  const fixitContainer = document.getElementById("fixit-list");
  if (fixitReports.length > 0) {
    fixitContainer.innerHTML = fixitReports
      .map(
        (item) => `
        <div class="card__row" style="padding: 0.75rem 0; border-top: 1px solid var(--border, #e5e7eb);">
          <div>
            <strong>${item.title}</strong>
            <p class="card__sub">${item.location} &middot; ${item.date}</p>
          </div>
          <span class="badge badge--aqua">${item.status}</span>
        </div>`
      )
      .join("");
  }

  // 4. Render Money Requests List
  const moneyContainer = document.getElementById("money-list");
  if (moneyRequests.length > 0) {
    moneyContainer.innerHTML = moneyRequests
      .map(
        (item) => `
        <div class="card__row" style="padding: 0.75rem 0; border-top: 1px solid var(--border, #e5e7eb);">
          <div>
            <strong>${item.title}</strong>
            <p class="card__sub">${item.note}</p>
          </div>
          <span class="badge badge--mint">${item.status}</span>
        </div>`
      )
      .join("");
  }

  // 5. Render Skills Exchange List
  const skillsContainer = document.getElementById("skills-list");
  if (skillsExchanges.length > 0) {
    skillsContainer.innerHTML = skillsExchanges
      .map(
        (item) => `
        <div class="card__row" style="padding: 0.75rem 0; border-top: 1px solid var(--border, #e5e7eb);">
          <div>
            <strong>${item.title}</strong>
            <p class="card__sub">With ${item.partner}</p>
          </div>
          <span class="badge badge--aqua">${item.schedule}</span>
        </div>`
      )
      .join("");
  }

  // 6. Prevent topbar search reload on Enter
  const searchForm = document.querySelector(".search-box");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => e.preventDefault());
  }
});