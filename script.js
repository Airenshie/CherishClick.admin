const STORAGE_KEY = "cherishclickBookings";
let bookings = getBookings();
function getBookings() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveBookings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

document.getElementById("login-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const pin = document.getElementById("admin-pin").value;
    const error = document.getElementById("login-error");

    if (pin === "cherishclick") {
        sessionStorage.setItem("cherishclickAdmin", "yes");
        error.textContent = "";
        showDashboard();
    } else {
        error.textContent = "Incorrect PIN. Please try again.";
    }
});

function showDashboard() {
    document.getElementById("admin-login").classList.remove("active");
    document.getElementById("admin-dashboard").classList.add("active");
    document.getElementById("logout-btn").classList.remove("hidden");

    renderDashboard();
}
document.getElementById("logout-btn").addEventListener("click", function() {
    sessionStorage.removeItem("snapspotAdmin");

    document.getElementById("admin-dashboard").classList.remove("active");
    document.getElementById("admin-login").classList.add("active");
    document.getElementById("logout-btn").classList.add("hidden");

    document.getElementById("admin-pin").value = "";
    document.getElementById("login-error").textContent = "";
});

function renderDashboard() {
    bookings = getBookings();

    document.getElementById("total-count").textContent = bookings.length;

    document.getElementById("pending-count").textContent =
        bookings.filter(item => item.status === "Pending").length;

    document.getElementById("confirmed-count").textContent =
        bookings.filter(item => item.status === "Confirmed").length;

    document.getElementById("completed-count").textContent =
        bookings.filter(item => item.status === "Completed").length;

    const search = document.getElementById("search-bookings")
        .value.trim().toLowerCase();

    const filtered = bookings.filter(item => {
        return [
            item.name,
            item.reference,
            item.eventType,
            item.package,
            item.phone,
            item.email
        ].some(value =>
            String(value || "").toLowerCase().includes(search)
        );
    });

    const rows = document.getElementById("booking-rows");
    rows.innerHTML = "";

    filtered.forEach(item => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <strong>${escapeHTML(item.reference || "N/A")}</strong>
            </td>

            <td>
                ${escapeHTML(item.name || "N/A")}
                <small>${escapeHTML(item.phone || "No contact")}</small>
            </td>

            <td>
                ${escapeHTML(item.eventType || "N/A")}
                <small>${escapeHTML(item.location || "No location")}</small>
            </td>

            <td>
                ${escapeHTML(item.date || "N/A")}
                <small>${escapeHTML(item.time || "No time")}</small>
            </td>

            <td>
                ${escapeHTML(item.package || "N/A")}
                <small>₱${Number(item.price || 0).toLocaleString("en-PH")}</small>
            </td>

            <td>
                <select class="status-select" aria-label="Booking status">
                    ${["Pending", "Confirmed", "Completed", "Cancelled"].map(status => `
                        <option value="${status}"
                            ${item.status === status ? "selected" : ""}>
                            ${status}
                        </option>
                    `).join("")}
                </select>
            </td>

            <td>
                <button class="delete-btn" type="button">Delete</button>
            </td>
        `;

        row.querySelector(".status-select").addEventListener("change", function(event) {
            updateStatus(item.reference, event.target.value);
        });

        row.querySelector(".delete-btn").addEventListener("click", function() {
            deleteBooking(item.reference);
        });

        rows.appendChild(row);
    });

    document.getElementById("empty-records")
        .classList.toggle("hidden", filtered.length > 0);
}

function updateStatus(reference, status) {
    bookings = getBookings();

    const booking = bookings.find(item =>
        item.reference === reference
    );

    if (!booking) return;

    booking.status = status;

    saveBookings();
    renderDashboard();
}

function deleteBooking(reference) {
    const answer = confirm(
        "Are you sure you want to delete this booking?"
    );

    if (!answer) return;

    bookings = getBookings().filter(item =>
        item.reference !== reference
    );

    saveBookings();
    renderDashboard();
}

document.getElementById("search-bookings")
    .addEventListener("input", renderDashboard);

if (sessionStorage.getItem("cherishclickAdmin") === "yes") {
    showDashboard();
}