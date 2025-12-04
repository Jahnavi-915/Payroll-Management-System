async function loadPayroll() {
    const res = await fetch("/payroll");
    const rows = await res.json();
    const t = document.querySelector("#payTable tbody");
    t.innerHTML = "";
    rows.forEach(r =>
        t.insertAdjacentHTML("beforeend",
            `<tr>
                <td>${r.emp_id}</td>
                <td>${r.basic}</td>
                <td>${r.bonus}</td>
                <td>${r.deductions}</td>
                <td>${r.net}</td>
                <td>${r.month}</td>
            </tr>`
        )
    );
}

document.getElementById("gen").addEventListener("click", async () => {
    const emp = document.getElementById("payEmp").value;
    const basic = document.getElementById("basic").value || 0;
    const bonus = document.getElementById("bonus").value || 0;
    const deductions = document.getElementById("deductions").value || 0;
    const month = document.getElementById("month").value || "";

    if (!emp) {
        alert("Select employee");
        return;
    }

    const res = await fetch("/generatePayroll", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emp_id: emp, basic, bonus, deductions, month })
    });

    const out = await res.json();

    if (!out.success) {
        alert(out.message);
        return;
    }

    loadPayroll();
});

async function populate() {
    const r = await fetch("/employees");
    const rows = await r.json();
    const sel = document.getElementById("payEmp");
    sel.innerHTML = '<option value="">Select Employee</option>';
    rows.forEach(e =>
        sel.insertAdjacentHTML("beforeend", `<option value="${e.id}">${e.name}</option>`)
    );
}

populate();
loadPayroll();
