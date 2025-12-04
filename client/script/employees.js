// employees.js

let allEmployees = [];  // ⭐ Added: store all for filtering

function loadEmployees() {
    fetch("/employees")
        .then(res => res.json())
        .then(data => {

            allEmployees = data;   // ⭐ store original list

            const table = document.getElementById("empTable");
            table.innerHTML = data.map(emp => `
                <tr>
                    <td>${emp.id}</td>
                    <td>${emp.name}</td>
                    <td>${emp.role}</td>
                    <td>${emp.department}</td>
                    <td>${emp.salary}</td>
                    <td>
                        <button class="delete-btn" onclick="deleteEmp(${emp.id})">Delete</button>
                    </td>
                </tr>
            `).join("");

            // ⭐ Apply search filter automatically after loading
            if (typeof filterEmployees === "function") {
                filterEmployees();
            }
        });
}

function addEmployee() {
    const name = document.getElementById("name").value.trim();
    const role = document.getElementById("role").value.trim();
    const dept = document.getElementById("dept").value.trim();
    const salary = document.getElementById("salary").value.trim();

    if (!name || !role || !dept || !salary) {
        alert("Please fill all fields!");
        return;
    }

    fetch("/addEmployee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            role,
            department: dept,
            salary
        })
    })
    .then(res => res.json())
    .then(result => {
        if (!result.success) {
            alert(result.message || "Error adding employee");
            return;
        }

        // Clear fields
        document.getElementById("name").value = "";
        document.getElementById("role").value = "";
        document.getElementById("dept").value = "";
        document.getElementById("salary").value = "";

        loadEmployees();
    });
}

function deleteEmp(id) {
    fetch("/deleteEmployee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
    })
    .then(() => loadEmployees());
}

loadEmployees();
