/* =========================================
   UNIPEDIA - FRONT END DEMO
   No Backend
   No LocalStorage
   With Validation
========================================= */


/* =========================================
   GLOBAL VALIDATION FUNCTIONS
========================================= */

// Check empty text
function isEmpty(value) {
    return !value || value.trim() === "";
}

// Check positive number
function isValidAmount(value) {
    return (
        value !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) > 0
    );
}

// Check future or current date
function isValidDate(date) {
    if (!date) return false;

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return (
        !Number.isNaN(selectedDate.getTime()) &&
        selectedDate >= today
    );
}

// Safe HTML output
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


/* =========================================
   HOME PAGE
========================================= */

if (document.body.dataset.page === "home") {

    let roleButtons = document.querySelectorAll("[data-role]");

    roleButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            let role = button.dataset.role;

            if (role === "worker") {
                window.location.href = "worker.html";
            }
            else if (role === "student") {
                window.location.href = "student.html";
            }
            else {
                alert("Invalid user role.");
            }

        });

    });

}


/* =========================================
   WORKER PAGE
========================================= */

if (document.body.dataset.page === "worker") {

    let tripFormPanel = document.getElementById("tripFormPanel");
    let openTripForm = document.getElementById("openTripForm");
    let closeTripForm = document.getElementById("closeTripForm");
    let cancelTripForm = document.getElementById("cancelTripForm");
    let tripForm = document.getElementById("tripForm");

    let workerTrips = document.getElementById("workerTrips");
    let receivedRequests = document.getElementById("receivedRequests");


    // =========================================
    // WORKER INFORMATION VALIDATION
    // =========================================

    let workerInfoForm = document.getElementById("workerInfoForm");

    workerInfoForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let residenceInput = document.getElementById("workerResidence");
        let phoneInput = document.getElementById("workerPhone");
        let workerIdInput = document.getElementById("workerId");

        let message = document.getElementById("workerInfoMessage");

        let residence = residenceInput.value.trim();
        let phone = phoneInput.value.trim();
        let workerId = workerIdInput.value.trim();

        message.textContent = "";

        // RESIDENCE VALIDATION

        if (isEmpty(residence)) {
            alert("Please enter your residence.");
            residenceInput.focus();
            return;
        }

        if (residence.length < 2 || residence.length > 100) {
            alert("Residence must contain between 2 and 100 characters.");
            residenceInput.focus();
            return;
        }

        // PHONE NUMBER VALIDATION

        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Phone number must contain exactly 10 digits.");
            phoneInput.focus();
            return;
        }

        // WORKER ID VALIDATION

        if (isEmpty(workerId)) {
            alert("Please enter your Worker ID.");
            workerIdInput.focus();
            return;
        }

        if (!/^[A-Za-z0-9]{3,20}$/.test(workerId)) {
            alert("Worker ID must contain 3 to 20 letters or numbers only.");
            workerIdInput.focus();
            return;
        }

        // SUCCESS MESSAGE

        message.textContent = "Worker information saved successfully!";
        message.style.color = "green";

    });


    // OPEN FORM

    openTripForm.addEventListener("click", function() {
        tripFormPanel.classList.remove("hidden");
    });


    // CLOSE FORM

    closeTripForm.addEventListener("click", function() {
        tripFormPanel.classList.add("hidden");
    });

    cancelTripForm.addEventListener("click", function() {
        tripFormPanel.classList.add("hidden");
        tripForm.reset();
    });


    // CREATE TRIP WITH VALIDATION

    tripForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let locationInput = document.getElementById("tripLocation");
        let dateInput = document.getElementById("tripDate");
        let timeInput = document.getElementById("tripTime");
        let amountInput = document.getElementById("tripAmount");
        let notesInput = document.getElementById("tripNotes");

        let location = locationInput.value.trim();
        let date = dateInput.value;
        let time = timeInput.value;
        let amountValue = amountInput.value;
        let notes = notesInput.value.trim();


        // LOCATION VALIDATION

        if (isEmpty(location)) {
            alert("Please enter a location.");
            locationInput.focus();
            return;
        }

        if (location.length < 2 || location.length > 100) {
            alert("Location must contain between 2 and 100 characters.");
            locationInput.focus();
            return;
        }


        // DATE VALIDATION

        if (!date) {
            alert("Please select a date.");
            dateInput.focus();
            return;
        }

        if (!isValidDate(date)) {
            alert("Please select today or a future date.");
            dateInput.focus();
            return;
        }


        // TIME VALIDATION

        if (!time) {
            alert("Please select a time.");
            timeInput.focus();
            return;
        }


        // AMOUNT VALIDATION

        if (!isValidAmount(amountValue)) {
            alert("Please enter a valid positive amount.");
            amountInput.focus();
            return;
        }

        let amount = Number(amountValue);

        if (!Number.isSafeInteger(amount)) {
            alert("Amount must be a whole number.");
            amountInput.focus();
            return;
        }


        // NOTES VALIDATION

        if (notes.length > 500) {
            alert("Notes cannot exceed 500 characters.");
            notesInput.focus();
            return;
        }


        // CREATE TRIP

        let newTrip = {
            id: trips.length + 1,
            worker: "Worker Demo",
            location: location,
            date: date,
            time: time,
            amount: amount,
            notes: notes,
            ccp: "DEMO-CCP-NEW",
            status: "available"
        };

        trips.push(newTrip);

        tripForm.reset();
        tripFormPanel.classList.add("hidden");

        displayWorkerTrips();

        alert("Trip published successfully!");

    });


    // DISPLAY WORKER TRIPS

    function displayWorkerTrips() {

        workerTrips.innerHTML = "";

        if (trips.length === 0) {

            workerTrips.innerHTML = `
                <div class="empty-state">
                    No trips yet.
                </div>
            `;

            return;
        }

        trips.forEach(function(trip) {

            workerTrips.innerHTML += `
                <div class="trip-card">

                    <h3>${escapeHTML(trip.location)}</h3>

                    <div class="trip-meta">
                        <p>Date: ${escapeHTML(trip.date)}</p>
                        <p>Time: ${escapeHTML(trip.time)}</p>
                        <p>Maximum amount: ${trip.amount} DA</p>
                        <p>Notes: ${escapeHTML(trip.notes || "No notes")}</p>
                        <p>Status: ${escapeHTML(trip.status)}</p>
                    </div>

                </div>
            `;

        });

    }


    // DISPLAY REQUESTS RECEIVED

    function displayWorkerRequests() {

        receivedRequests.innerHTML = "";

        if (requests.length === 0) {

            receivedRequests.innerHTML = `
                <div class="empty-state">
                    No requests received.
                </div>
            `;

            return;
        }

        requests.forEach(function(req) {

            let trip = trips.find(function(t) {
                return t.id === req.tripId;
            });

            if (!trip) return;

            receivedRequests.innerHTML += `
                <div class="request-card">

                    <div class="request-top">
                        <h3>${escapeHTML(req.student)}</h3>
                        <span class="status">${escapeHTML(req.status)}</span>
                    </div>

                    <div class="trip-meta">
                        <p>Location: ${escapeHTML(trip.location)}</p>
                        <p>Requested amount: ${req.amount} DA</p>
                        <p>Meeting time: ${escapeHTML(trip.time)}</p>
                    </div>

                    ${
                        req.status === "requested"
                        ? `
                            <button class="primary-btn"
                                onclick="acceptRequest(${req.id})">
                                Accept Request
                            </button>
                          `
                        : ""
                    }

                    ${
                        req.status === "accepted"
                        ? `
                            <div class="payment-info">
                                <p>Student request accepted.</p>
                                <strong>Demo CCP: ${escapeHTML(trip.ccp)}</strong>
                            </div>

                            <button class="primary-btn"
                                onclick="workerConfirmMoney(${req.id})">
                                I Received the Money
                            </button>
                          `
                        : ""
                    }

                    ${
                        req.status === "paymentReceived"
                        ? `
                            <div class="payment-info">
                                <strong>Payment confirmed.</strong>
                            </div>

                            <p class="muted">
                                Waiting for student confirmation.
                            </p>
                          `
                        : ""
                    }

                    ${
                        req.status === "completed"
                        ? `
                            <span class="status success">
                                Completed
                            </span>
                          `
                        : ""
                    }

                </div>
            `;

        });

    }


    // WORKER ACCEPTS REQUEST

    window.acceptRequest = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req) {
            alert("Request not found.");
            return;
        }

        if (req.status !== "requested") {
            alert("This request cannot be accepted.");
            return;
        }

        req.status = "accepted";

        displayWorkerRequests();

        alert("Request accepted!");

    };


    // WORKER CONFIRMS MONEY RECEIVED

    window.workerConfirmMoney = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req) {
            alert("Request not found.");
            return;
        }

        if (req.status !== "transferPending") {
            alert("The student must confirm the transfer first.");
            return;
        }

        req.status = "paymentReceived";

        displayWorkerRequests();

        alert("Money receipt confirmed (Demo).");

    };


    // INITIAL DISPLAY

    displayWorkerTrips();
    displayWorkerRequests();

}


/* =========================================
   STUDENT PAGE
========================================= */

if (document.body.dataset.page === "student") {

    let availableTrips = document.getElementById("availableTrips");
    let studentRequests = document.getElementById("studentRequests");

    // REQUEST TRIP FORM ELEMENTS

    let requestTripPanel = document.getElementById("requestTripPanel");
    let studentRequestForm = document.getElementById("studentRequestForm");
    let requestedAmountInput = document.getElementById("requestedAmount");
    let requestTripMessage = document.getElementById("requestTripMessage");
    let cancelRequestTrip = document.getElementById("cancelRequestTrip");

    let selectedTripId = null;


    // DISPLAY AVAILABLE TRIPS

    function displayAvailableTrips() {

        availableTrips.innerHTML = "";

        let foundTrips = trips.filter(function(trip) {
            return trip.status === "available";
        });

        if (foundTrips.length === 0) {

            availableTrips.innerHTML = `
                <div class="empty-state">
                    No available trips.
                </div>
            `;

            return;
        }

        foundTrips.forEach(function(trip) {

            availableTrips.innerHTML += `
                <div class="trip-card">

                    <h3>${escapeHTML(trip.location)}</h3>

                    <div class="trip-meta">
                        <p>Worker: ${escapeHTML(trip.worker)}</p>
                        <p>Date: ${escapeHTML(trip.date)}</p>
                        <p>Time: ${escapeHTML(trip.time)}</p>
                        <p>Maximum amount: ${trip.amount} DA</p>
                        <p>Notes: ${escapeHTML(trip.notes || "No notes")}</p>
                    </div>

                    <button class="primary-btn"
                        onclick="studentRequestTrip(${trip.id})">
                        Request Trip
                    </button>

                </div>
            `;

        });

    }


    // STUDENT OPENS REQUEST FORM

    window.studentRequestTrip = function(tripId) {

        let trip = trips.find(function(t) {
            return t.id === tripId;
        });

        if (!trip) {
            alert("Trip not found.");
            return;
        }

        if (trip.status !== "available") {
            alert("This trip is no longer available.");
            return;
        }


        // PREVENT DUPLICATE REQUESTS

        let existingRequest = requests.find(function(req) {
            return req.tripId === tripId;
        });

        if (existingRequest) {
            alert("You have already requested this trip.");
            return;
        }


        // SAVE SELECTED TRIP

        selectedTripId = tripId;


        // RESET FORM

        studentRequestForm.reset();
        requestTripMessage.textContent = "";


        // SHOW FORM

        requestTripPanel.classList.remove("hidden");

        requestedAmountInput.focus();

    };


    // SUBMIT STUDENT REQUEST FORM

    studentRequestForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let trip = trips.find(function(t) {
            return t.id === selectedTripId;
        });

        if (!trip) {
            alert("Trip not found.");
            return;
        }

        if (trip.status !== "available") {
            alert("This trip is no longer available.");
            return;
        }


        // AMOUNT VALIDATION

        let amountValue = requestedAmountInput.value.trim();

        if (isEmpty(amountValue)) {
            alert("Please enter the requested amount.");
            requestedAmountInput.focus();
            return;
        }

        if (!isValidAmount(amountValue)) {
            alert("Please enter a valid positive amount.");
            requestedAmountInput.focus();
            return;
        }

        let amount = Number(amountValue);

        if (!Number.isSafeInteger(amount)) {
            alert("Amount must be a whole number.");
            requestedAmountInput.focus();
            return;
        }


        // MAXIMUM AMOUNT VALIDATION

        if (amount > trip.amount) {
            alert("Amount cannot exceed " + trip.amount + " DA.");
            requestedAmountInput.focus();
            return;
        }


        // PREVENT DUPLICATE REQUESTS

        let existingRequest = requests.find(function(req) {
            return req.tripId === selectedTripId;
        });

        if (existingRequest) {
            alert("You have already requested this trip.");
            return;
        }


        // CREATE NEW REQUEST

        let newRequest = {
            id: requests.length + 1,
            tripId: trip.id,
            student: "Student Demo",
            amount: amount,
            status: "requested"
        };

        requests.push(newRequest);

        trip.status = "requested";


        // RESET AND HIDE FORM

        studentRequestForm.reset();

        requestTripPanel.classList.add("hidden");

        selectedTripId = null;


        // UPDATE DISPLAY

        displayAvailableTrips();
        displayStudentRequests();

        alert("Request sent successfully! (Demo)");

    });


    // CANCEL REQUEST FORM

    cancelRequestTrip.addEventListener("click", function() {

        studentRequestForm.reset();

        requestTripPanel.classList.add("hidden");

        selectedTripId = null;

        requestTripMessage.textContent = "";

    });


    // DISPLAY STUDENT REQUESTS

    function displayStudentRequests() {

        studentRequests.innerHTML = "";

        if (requests.length === 0) {

            studentRequests.innerHTML = `
                <div class="empty-state">
                    You have no requests.
                </div>
            `;

            return;
        }

        requests.forEach(function(req) {

            let trip = trips.find(function(t) {
                return t.id === req.tripId;
            });

            if (!trip) return;

            studentRequests.innerHTML += `
                <div class="request-card">

                    <div class="request-top">
                        <h3>${escapeHTML(trip.location)}</h3>
                        <span class="status">${escapeHTML(req.status)}</span>
                    </div>

                    <div class="trip-meta">
                        <p>Requested amount: ${req.amount} DA</p>
                        <p>Meeting time: ${escapeHTML(trip.time)}</p>
                    </div>

                    ${
                        req.status === "requested"
                        ? `
                            <p class="muted">
                                Waiting for worker acceptance.
                            </p>
                          `
                        : ""
                    }

                    ${
                        req.status === "accepted"
                        ? `
                            <div class="payment-info">
                                <p>Request accepted!</p>
                                <p>Worker: ${escapeHTML(trip.worker)}</p>
                                <strong>Demo CCP: ${escapeHTML(trip.ccp)}</strong>
                            </div>

                            <div class="notice">
                                This is demo information only.
                            </div>

                            <button class="primary-btn"
                                onclick="studentConfirmMoneySent(${req.id})">
                                I Have Transferred
                            </button>
                          `
                        : ""
                    }

                    ${
                        req.status === "paymentReceived"
                        ? `
                            <div class="payment-info">
                                <strong>Worker confirmed receipt.</strong>
                                <p>Meeting time: ${escapeHTML(trip.time)}</p>
                            </div>

                            <button class="primary-btn"
                                onclick="studentConfirmReceived(${req.id})">
                                I Received the Money
                            </button>
                          `
                        : ""
                    }

                    ${
                        req.status === "transferPending"
                        ? `
                            <div class="notice">
                                Waiting for worker to confirm.
                            </div>
                          `
                        : ""
                    }

                    ${
                        req.status === "completed"
                        ? `
                            <div class="payment-info">
                                <strong>Request completed!</strong>
                                <p>You confirmed receiving the money.</p>
                            </div>

                            <span class="status success">
                                Completed
                            </span>
                          `
                        : ""
                    }

                </div>
            `;

        });

    }


    // STUDENT SAYS TRANSFER SENT

    window.studentConfirmMoneySent = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req) {
            alert("Request not found.");
            return;
        }

        if (req.status !== "accepted") {
            alert("Invalid request status.");
            return;
        }

        req.status = "transferPending";

        displayStudentRequests();

        alert("Transfer notification sent (Demo).");

    };


    // STUDENT CONFIRMS RECEIPT

    window.studentConfirmReceived = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req) {
            alert("Request not found.");
            return;
        }

        if (req.status !== "paymentReceived") {
            alert("Payment has not been confirmed by the worker.");
            return;
        }

        req.status = "completed";

        displayStudentRequests();

        alert("Request completed successfully (Demo).");

    };


    // INITIAL DISPLAY

    displayAvailableTrips();
    displayStudentRequests();

}


/* =========================================
   LOGOUT
========================================= */

document.querySelectorAll("[data-logout]").forEach(function(button) {

    button.addEventListener("click", function() {
        window.location.href = "index.html";
    });

});
