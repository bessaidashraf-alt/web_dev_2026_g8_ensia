// DEMO DATA

let trips = [
    {
        id: 1,
        worker: "Ahmed",
        location: "Tlemcen - Centre",
        date: "2026-12-05",
        time: "10:00",
        amount: 5000,
        notes: "Demo trip",
        ccp: "DEMO-CCP-001",
        status: "available"
    }
];

let requests = [
    {
        id: 1,
        tripId: 1,
        student: "Student Demo",
        amount: 2000,
        status: "requested"
    }
];


// =========================================
// HOME PAGE
// =========================================

if (document.body.dataset.page === "home") {

    let roleButtons = document.querySelectorAll("[data-role]");

    roleButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            let role = button.dataset.role;

            if (role === "worker") {
                window.location.href = "worker.html";
            }

            if (role === "student") {
                window.location.href = "student.html";
            }

        });

    });

}


// =========================================
// WORKER PAGE
// =========================================

if (document.body.dataset.page === "worker") {

    let tripFormPanel = document.getElementById("tripFormPanel");
    let openTripForm = document.getElementById("openTripForm");
    let closeTripForm = document.getElementById("closeTripForm");
    let cancelTripForm = document.getElementById("cancelTripForm");
    let tripForm = document.getElementById("tripForm");

    let workerTrips = document.getElementById("workerTrips");
    let receivedRequests = document.getElementById("receivedRequests");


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


    // CREATE TRIP

    tripForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let location = document.getElementById("tripLocation").value;
        let date = document.getElementById("tripDate").value;
        let time = document.getElementById("tripTime").value;
        let amount = Number(document.getElementById("tripAmount").value);
        let notes = document.getElementById("tripNotes").value;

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

                    <h3>${trip.location}</h3>

                    <div class="trip-meta">
                        <p>Date: ${trip.date}</p>
                        <p>Time: ${trip.time}</p>
                        <p>Maximum amount: ${trip.amount} DA</p>
                        <p>Notes: ${trip.notes || "No notes"}</p>
                        <p>Status: ${trip.status}</p>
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
                        <h3>${req.student}</h3>
                        <span class="status">${req.status}</span>
                    </div>

                    <div class="trip-meta">
                        <p>Location: ${trip.location}</p>
                        <p>Requested amount: ${req.amount} DA</p>
                        <p>Meeting time: ${trip.time}</p>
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
                                <strong>Demo CCP: ${trip.ccp}</strong>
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

        if (!req) return;

        req.status = "accepted";

        displayWorkerRequests();

        alert("Request accepted!");

    };


    // WORKER CONFIRMS MONEY RECEIVED

    window.workerConfirmMoney = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req) return;

        req.status = "paymentReceived";

        displayWorkerRequests();

        alert("Money receipt confirmed (Demo).");

    };


    // INITIAL DISPLAY

    displayWorkerTrips();
    displayWorkerRequests();

}


// =========================================
// STUDENT PAGE
// =========================================

if (document.body.dataset.page === "student") {

    let availableTrips = document.getElementById("availableTrips");
    let studentRequests = document.getElementById("studentRequests");


    // DISPLAY AVAILABLE TRIPS

    function displayAvailableTrips() {

        availableTrips.innerHTML = "";

        trips.forEach(function(trip) {

            if (trip.status !== "available") return;

            availableTrips.innerHTML += `
                <div class="trip-card">

                    <h3>${trip.location}</h3>

                    <div class="trip-meta">
                        <p>Worker: ${trip.worker}</p>
                        <p>Date: ${trip.date}</p>
                        <p>Time: ${trip.time}</p>
                        <p>Maximum amount: ${trip.amount} DA</p>
                        <p>Notes: ${trip.notes || "No notes"}</p>
                    </div>

                    <button class="primary-btn"
                        onclick="studentRequestTrip(${trip.id})">
                        Request Trip
                    </button>

                </div>
            `;

        });

    }


    // STUDENT REQUESTS TRIP

    window.studentRequestTrip = function(tripId) {

        let trip = trips.find(function(t) {
            return t.id === tripId;
        });

        if (!trip) return;

        let amount = Number(
            prompt("How much money do you need?")
        );

        if (
            !amount ||
            amount <= 0 ||
            amount > trip.amount
        ) {
            alert("Please enter a valid amount.");
            return;
        }

        let newRequest = {
            id: requests.length + 1,
            tripId: trip.id,
            student: "Student Demo",
            amount: amount,
            status: "requested"
        };

        requests.push(newRequest);

        trip.status = "requested";

        displayAvailableTrips();
        displayStudentRequests();

        alert("Request sent! (Demo)");

    };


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
                        <h3>${trip.location}</h3>
                        <span class="status">${req.status}</span>
                    </div>

                    <div class="trip-meta">
                        <p>Requested amount: ${req.amount} DA</p>
                        <p>Meeting time: ${trip.time}</p>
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
                                <p>Worker: ${trip.worker}</p>
                                <strong>Demo CCP: ${trip.ccp}</strong>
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
                                <p>Meeting time: ${trip.time}</p>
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

        if (!req || req.status !== "accepted") return;

        req.status = "transferPending";

        displayStudentRequests();

        alert("Transfer notification sent (Demo).");

    };


    // STUDENT CONFIRMS RECEIPT

    window.studentConfirmReceived = function(requestId) {

        let req = requests.find(function(r) {
            return r.id === requestId;
        });

        if (!req || req.status !== "paymentReceived") return;

        req.status = "completed";

        displayStudentRequests();

        alert("Request completed successfully (Demo).");

    };


    // INITIAL DISPLAY

    displayAvailableTrips();
    displayStudentRequests();

}


// =========================================
// LOGOUT
// =========================================

document.querySelectorAll("[data-logout]").forEach(function(button) {

    button.addEventListener("click", function() {
        window.location.href = "index.html";
    });

});

