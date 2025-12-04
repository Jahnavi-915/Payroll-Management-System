let attendanceData = [];
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

async function loadEmployees() {
    const res = await fetch("/employees");
    const data = await res.json();

    const sel = document.getElementById("empSelect");
    sel.innerHTML = `<option value="">Select Employee</option>`;

    data.forEach(e => {
        sel.innerHTML += `<option value="${e.id}">${e.name}</option>`;
    });
}

async function markAttendance() {
    const emp_id = document.getElementById("empSelect").value;
    const date = document.getElementById("date").value;
    const status = document.getElementById("status").value;

    if (!emp_id || !date) return alert("Select employee & date");

    const res = await fetch("/markAttendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emp_id, date, status })
    });

    const out = await res.json();

    if (!out.success) {
        alert(out.message);
        return;
    }

    await loadAttendance();
    renderCalendar(); // update calendar colors
}

async function loadAttendance() {
    const res = await fetch("/attendance");
    attendanceData = await res.json();

    const table = document.getElementById("tableBody");
    table.innerHTML = "";

    attendanceData.forEach(a => {
        table.innerHTML += `
        <tr>
            <td>${a.emp_id}</td>
            <td>${a.date}</td>
            <td>${a.status}</td>
        </tr>`;
    });
}

/* ------------------ CALENDAR ------------------ */
function renderCalendar() {
    const empId = document.getElementById("empSelect").value;
    if (!empId) return;

    const grid = document.getElementById("calendarGrid");
    const monthLabel = document.getElementById("monthLabel");

    const monthName = new Date(currentYear, currentMonth).toLocaleString("default", { month: "long" });
    monthLabel.innerText = `${monthName} ${currentYear}`;

    grid.innerHTML = "";

    const days = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let d = 1; d <= days; d++) {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

        const record = attendanceData.find(a => a.emp_id == empId && a.date === dateStr);

        let css = "cal-day";
        if (record) css += record.status === "Present" ? " present" : " absent";

        grid.innerHTML += `<div class="${css}">${d}</div>`;
    }
}

function prevMonth() {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderCalendar();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar();
}

document.getElementById("empSelect").addEventListener("change", renderCalendar);

document.addEventListener("DOMContentLoaded", async () => {
    await loadEmployees();
    await loadAttendance();
    renderCalendar();
});
