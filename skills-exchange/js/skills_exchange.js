"use strict";

/* =========================================
   1. GET DATA FROM data.js
========================================= */

const data = window.UNIPEDIA_DATA;

if (!data) {
    console.error("Error: data.js was not loaded!");
}

/* Helper functions */

function $(selector) {
    return document.querySelector(selector);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function showMessage(message, type = "success") {
    let box = $("#form-message");

    if (!box) {
        box = document.createElement("p");
        box.id = "form-message";
        box.setAttribute("role", "status");

        const main = $("main") || document.body;
        main.prepend(box);
    }

    box.textContent = message;
    box.className = type;
}


/* =========================================
   2. BROWSE SKILLS PAGE
========================================= */

function initBrowse() {
    const container = $("#skill-listings");

    if (!container) return;

    const searchInput = $("#search");
    const count = $("#listings-count");
    const noResults = $("#no-results");

    function displaySkills() {
        const search = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const results = data.skills.filter(function (skill) {
            const matchesSearch =
                skill.name.toLowerCase().includes(search) ||
                skill.description.toLowerCase().includes(search) ||
                skill.category.toLowerCase().includes(search);

            return skill.active && matchesSearch;
        });

        container.innerHTML = "";

        results.forEach(function (skill) {
            container.innerHTML += `
                <article class="skill-card">
                    <h2>${escapeHTML(skill.name)}</h2>

                    <p>${escapeHTML(skill.description)}</p>

                    <p>
                        <strong>Category:</strong>
                        ${escapeHTML(skill.category)}
                    </p>

                    <p>
                        <strong>Level:</strong>
                        ${escapeHTML(skill.level)}
                    </p>

                    <p>
                        <strong>Student:</strong>
                        ${escapeHTML(skill.student)}
                    </p>

                    <p>
                        <strong>Availability:</strong>
                        ${escapeHTML(skill.availability)}
                    </p>

                    <a href="skill-profile.html?id=${skill.id}">
                        View profile
                    </a>
                </article>
            `;
        });

        if (count) {
            count.textContent = `Showing ${results.length} listings`;
        }

        if (noResults) {
            noResults.hidden = results.length !== 0;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", displaySkills);
    }

    displaySkills();
}


/* =========================================
   3. MY SKILLS PAGE
========================================= */

function initMySkills() {
    const container = $("#my-skills-list");

    if (!container) return;

    const emptyMessage = $("#no-my-skills");

    function displayMySkills() {
        container.innerHTML = "";

        data.mySkills.forEach(function (skill) {
            container.innerHTML += `
                <tr>
                    <td>${escapeHTML(skill.name)}</td>
                    <td>${escapeHTML(skill.type)}</td>
                    <td>${escapeHTML(skill.category)}</td>

                    <td>
                        ${skill.active ? "Active" : "Inactive"}
                    </td>

                    <td>
                        <a href="listing-form.html?id=${skill.id}">
                            Edit
                        </a>
                    </td>
                </tr>
            `;
        });

        if (emptyMessage) {
            emptyMessage.hidden = data.mySkills.length !== 0;
        }
    }

    displayMySkills();
}


/* =========================================
   4. EXCHANGE REQUESTS PAGE
========================================= */

function initRequests() {
    const receivedContainer = $("#received-requests");
    const sentContainer = $("#sent-requests");

    if (!receivedContainer || !sentContainer) return;

    const emptyMessage = $("#no-requests");

    function displayRequests() {
        receivedContainer.innerHTML = "";
        sentContainer.innerHTML = "";

        const received = data.requests.filter(
            request => request.direction === "received"
        );

        const sent = data.requests.filter(
            request => request.direction === "sent"
        );

        received.forEach(function (request) {
            receivedContainer.innerHTML += `
                <article class="request-card">
                    <h3>${escapeHTML(request.skill)}</h3>

                    <p>From: ${escapeHTML(request.student)}</p>

                    <p>${escapeHTML(request.message)}</p>

                    <p>Status: ${escapeHTML(request.status)}</p>

                    ${
                        request.status === "Pending"
                            ? `
                                <button type="button"
                                    data-action="accept"
                                    data-id="${request.id}">
                                    Accept
                                </button>

                                <button type="button"
                                    data-action="reject"
                                    data-id="${request.id}">
                                    Reject
                                </button>
                            `
                            : ""
                    }
                </article>
            `;
        });

        sent.forEach(function (request) {
            sentContainer.innerHTML += `
                <article class="request-card">
                    <h3>${escapeHTML(request.skill)}</h3>

                    <p>To: ${escapeHTML(request.student)}</p>

                    <p>Status: ${escapeHTML(request.status)}</p>

                    ${
                        request.session
                            ? `<p>Session: ${escapeHTML(request.session)}</p>`
                            : ""
                    }

                    ${
                        request.status === "Pending"
                            ? `
                                <button type="button"
                                    data-action="cancel"
                                    data-id="${request.id}">
                                    Cancel request
                                </button>
                            `
                            : ""
                    }

                    ${
                        request.status === "Accepted"
                            ? `
                                <a href="schedule-session.html?request=${request.id}">
                                    Schedule session
                                </a>
                            `
                            : ""
                    }
                </article>
            `;
        });

        if (emptyMessage) {
            emptyMessage.hidden = data.requests.length !== 0;
        }
    }

    document.addEventListener("click", function (event) {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);

        const request = data.requests.find(
            item => item.id === id
        );

        if (!request) return;

        const action = button.dataset.action;

        if (action === "accept") {
            request.status = "Accepted";
        }

        if (action === "reject") {
            request.status = "Rejected";
        }

        if (action === "cancel") {
            request.status = "Cancelled";
        }

        displayRequests();
    });

    displayRequests();
}


/* =========================================
   5. SKILL LISTING FORM
========================================= */

function initListingForm() {
    const form = $("form");

    if (!form || !$("#skill-name")) return;

    const params = new URLSearchParams(window.location.search);
    const editId = Number(params.get("id"));

    const existingSkill = data.skills.find(
        skill => skill.id === editId
    );

    if (existingSkill) {
        $("#skill-name").value = existingSkill.name;

        const description = $("#description");
        if (description) {
            description.value = existingSkill.description;
        }

        const category = $("#category");
        if (category) {
            category.value = existingSkill.category;
        }

        const level = $("#level");
        if (level) {
            level.value = existingSkill.level;
        }
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const name = $("#skill-name").value.trim();

        const description = $("#description")
            ? $("#description").value.trim()
            : "";

        const category = $("#category")
            ? $("#category").value
            : "Other";

        const level = $("#level")
            ? $("#level").value
            : "Beginner";

        if (name.length < 2) {
            showMessage("The skill name must contain at least 2 characters.", "error");
            return;
        }

        if (existingSkill) {
            existingSkill.name = name;
            existingSkill.description = description;
            existingSkill.category = category;
            existingSkill.level = level;

            const mySkill = data.mySkills.find(
                skill => skill.id === editId
            );

            if (mySkill) {
                mySkill.name = name;
                mySkill.category = category;
            }

            showMessage("Your listing has been updated!");
        } else {
            const newId = Math.max(
                0,
                ...data.skills.map(skill => skill.id)
            ) + 1;

            const newSkill = {
                id: newId,
                name: name,
                type: "teach",
                category: category,
                level: level,
                description: description,
                student: "You",
                availability: "To be confirmed",
                active: true
            };

            data.skills.push(newSkill);

            data.mySkills.push({
                id: newId,
                name: name,
                type: "Teach",
                category: category,
                active: true
            });

            showMessage("Your new listing has been created!");
        }

        form.reset();
    });
}


/* =========================================
   6. SKILL PROFILE PAGE
========================================= */

function initProfile() {
    const container = $("#profile-listings");

    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const skillId = Number(params.get("id")) || 1;

    const skill = data.skills.find(
        item => item.id === skillId
    );

    if (!skill) {
        container.innerHTML = "<p>Skill not found.</p>";
        return;
    }

    const profileName = $("#profile-name");

    if (profileName) {
        profileName.textContent = skill.student;
    }

    container.innerHTML = `
        <article class="skill-card">
            <h3>${escapeHTML(skill.name)}</h3>

            <p>${escapeHTML(skill.description)}</p>

            <p>Category: ${escapeHTML(skill.category)}</p>

            <p>Level: ${escapeHTML(skill.level)}</p>

            <p>Availability: ${escapeHTML(skill.availability)}</p>

            ${
                skill.student !== "You"
                    ? `<button type="button" id="send-request">
                        Request exchange
                       </button>`
                    : ""
            }
        </article>
    `;

    const requestButton = $("#send-request");

    if (requestButton) {
        requestButton.addEventListener("click", function () {
            const newId = Math.max(
                0,
                ...data.requests.map(request => request.id)
            ) + 1;

            data.requests.push({
                id: newId,
                direction: "sent",
                skill: skill.name,
                student: skill.student,
                status: "Pending",
                message: "I am interested in exchanging skills.",
                availability: ""
            });

            showMessage("Your exchange request has been sent!");
            requestButton.disabled = true;
            requestButton.textContent = "Request sent";
        });
    }
}


/* =========================================
   7. START THE FUNCTIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    if (!data) return;

    initBrowse();
    initMySkills();
    initRequests();
    initListingForm();
    initProfile();

    console.log("Skills Exchange data loaded successfully!");
});