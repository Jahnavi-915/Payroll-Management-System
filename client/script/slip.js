// ---------------- GET ID FROM URL ----------------
const urlParams = new URLSearchParams(window.location.search);
const slipId = urlParams.get("id");

const slipBox = document.getElementById("slipBox");
const pdfBtn = document.getElementById("pdfBtn");
const printBtn = document.getElementById("printBtn");

async function loadSlip() {
    try {
        const res = await fetch(`/slipData/${slipId}`);
        const data = await res.json();

        if (data.error) {
            slipBox.innerHTML = `<p style="color:red;">Slip not found.</p>`;
            return;
        }

        // --------- DISPLAY PROFESSIONAL SLIP ---------
        slipBox.innerHTML = `
            <div class="sectionTitle">Employee Details</div>
            <div class="infoRow"><b>Name:</b> ${data.name}</div>
            <div class="infoRow"><b>Employee ID:</b> ${data.emp_id}</div>
            <div class="infoRow"><b>Role:</b> ${data.role}</div>
            <div class="infoRow"><b>Department:</b> ${data.department}</div>

            <div class="sectionTitle">Pay Details</div>
            <div class="infoRow"><b>Month:</b> ${data.month}</div>
            <div class="infoRow"><b>Basic Salary:</b> ₹${data.basic}</div>
            <div class="infoRow"><b>Bonus:</b> ₹${data.bonus}</div>
            <div class="infoRow"><b>Absents:</b> ${data.absents}</div>
            <div class="infoRow"><b>Deductions:</b> ₹${data.deductions}</div>

            <div class="sectionTitle">Net Salary</div>
            <div class="infoRow" style="font-size:20px; color:#00ff99;">
                <b>₹${data.net}</b>
            </div>
        `;
    } catch (err) {
        slipBox.innerHTML = `<p style="color:red;">Error loading slip.</p>`;
    }
}

pdfBtn.addEventListener("click", () => {
    window.location.href = `/slipPdf/${slipId}`;
});

printBtn.addEventListener("click", () => {
    window.print();
});

loadSlip();
