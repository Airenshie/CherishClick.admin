const STORAGE_KEY = "cherishclickBookings";
const ADMIN_PASSWORD = "cherishclick";
const ADMIN_SESSION_KEY = "cherishclickAdmin";

function getBookings() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveBookings(bookings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

function initializeAdminPage() {
    const loginPage = document.getElementById("admin-login");
    const dashboardPage = document.getElementById("admin-dashboard");
    const loginForm = document.getElementById("login-form");
    const pinInput = document.getElementById("admin-pin");
    const loginError = document.getElementById("login-error");
    const logoutButton = document.getElementById("logout-btn");
    const bookingRows = document.getElementById("booking-rows");
    const emptyRecords = document.getElementById("empty-records");
    const searchInput = document.getElementById("search-bookings");

    if (!loginForm) return;

    function showLogin() {
        loginPage.classList.add("active");
        dashboardPage.classList.remove("active");
        logoutButton.classList.add("hidden");
    }

    function showDashboard() {
        loginPage.classList.remove("active");
        dashboardPage.classList.add("active");
        logoutButton.classList.remove("hidden");

        document.getElementById("dashboard-date").textContent =
            new Date().toLocaleDateString("en-PH", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });

        renderBookings();
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (pinInput.value === ADMIN_PASSWORD) {
            sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
            loginError.textContent = "";
            pinInput.value = "";
            showDashboard();
        } else {
            loginError.textContent = "Incorrect administrator PIN. Please try again.";
        }
    });

    logoutButton.addEventListener("click", function () {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        showLogin();
    });

    function updateStats(bookings) {
        document.getElementById("total-count").textContent = bookings.length;

        document.getElementById("pending-count").textContent =
            bookings.filter(item => item.status === "Pending").length;

        document.getElementById("confirmed-count").textContent =
            bookings.filter(item => item.status === "Confirmed").length;

        document.getElementById("completed-count").textContent =
            bookings.filter(item => item.status === "Completed").length;
    }

    function renderBookings() {
        const bookings = getBookings();
        const searchText = searchInput.value.trim().toLowerCase();

        updateStats(bookings);

        const filteredBookings = bookings.filter(function (booking) {
            return [
                booking.reference,
                booking.name,
                booking.email,
                booking.phone,
                booking.eventType,
                booking.package
            ].some(function (value) {
                return String(value || "").toLowerCase().includes(searchText);
            });
        });

        bookingRows.innerHTML = "";

        emptyRecords.style.display = filteredBookings.length ? "none" : "block";

        filteredBookings.forEach(function (booking) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td><strong>${escapeHTML(booking.reference)}</strong></td>
                <td>
                    <strong>${escapeHTML(booking.name)}</strong><br>
                    <small>${escapeHTML(booking.email)}</small>
                </td>
                <td>${escapeHTML(booking.eventType)}</td>
                <td>
                    ${escapeHTML(booking.date)}<br>
                    <small>${escapeHTML(booking.time)}</small>
                </td>
                <td>${escapeHTML(booking.package)}</td>
                <td>
                    <select class="status-select" data-reference="${escapeHTML(booking.reference)}">
                        <option value="Pending" ${booking.status === "Pending" ? "selected" : ""}>Pending</option>
                        <option value="Confirmed" ${booking.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
                        <option value="Completed" ${booking.status === "Completed" ? "selected" : ""}>Completed</option>
                        <option value="Cancelled" ${booking.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                    </select>
                </td>
                <td>
                    <button class="delete-btn" data-reference="${escapeHTML(booking.reference)}">Delete</button>
                </td>
            `;

            bookingRows.appendChild(row);
        });

        bookingRows.querySelectorAll(".status-select").forEach(function (select) {
            select.addEventListener("change", function () {
                updateBookingStatus(this.dataset.reference, this.value);
            });
        });

        bookingRows.querySelectorAll(".delete-btn").forEach(function (button) {
            button.addEventListener("click", function () {
                deleteBooking(this.dataset.reference);
            });
        });
    }

    function updateBookingStatus(reference, newStatus) {
        const bookings = getBookings();

        const updatedBookings = bookings.map(function (booking) {
            if (booking.reference === reference) {
                return {
                    ...booking,
                    status: newStatus
                };
            }

            return booking;
        });

        saveBookings(updatedBookings);
        renderBookings();
    }

    function deleteBooking(reference) {
        const confirmed = confirm("Are you sure you want to delete this booking record?");

        if (!confirmed) return;

        const updatedBookings = getBookings().filter(function (booking) {
            return booking.reference !== reference;
        });

        saveBookings(updatedBookings);
        renderBookings();
    }

    searchInput.addEventListener("input", renderBookings);

    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "true") {
        showDashboard();
    } else {
        showLogin();
    }
}

document.addEventListener("DOMContentLoaded", initializeAdminPage);
