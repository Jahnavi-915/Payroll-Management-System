// server/server.js
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const PDFDocument = require("pdfkit");   // PDF SUPPORT

const app = express();
app.use(cors());
app.use(express.json());

// Serve client static files
const clientPath = path.join(__dirname, "..", "client");
app.use(express.static(clientPath));

// Default route → login
app.get("/", (req, res) => {
  res.redirect("/login.html");
});

// SQLite DB
const DB_FILE = path.join(__dirname, "payroll.db");
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error("DB ERROR:", err);
    process.exit(1);
  }
  console.log("✔ SQLite Connected:", DB_FILE);
  initializeDatabase();
});

// ------------------------ PROMISE HELPERS ------------------------
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

// ------------------------ INITIALIZE DB ------------------------
async function initializeDatabase() {
  try {
    await runAsync(`
      CREATE TABLE IF NOT EXISTS admin (
        username TEXT PRIMARY KEY,
        password TEXT
      )
    `);

    await runAsync(`
      CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        role TEXT,
        department TEXT,
        salary REAL
      )
    `);

    await runAsync(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        emp_id INTEGER,
        date TEXT,
        status TEXT
      )
    `);

    await runAsync(`
      CREATE TABLE IF NOT EXISTS payroll (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        emp_id INTEGER,
        basic REAL,
        bonus REAL,
        deductions REAL,
        net REAL,
        month TEXT
      )
    `);

    // Insert default admin if missing
    const admin = await getAsync(`SELECT * FROM admin WHERE username=?`, ["Jahnavi"]);

    if (!admin) {
      await runAsync(
        `INSERT INTO admin(username, password) VALUES (?, ?)`,
        ["Jahnavi", "181109"]
      );
      console.log("✔ Default admin created.");
    }

    // Auto populate data
    const oneEmp = await getAsync(`SELECT id FROM employees LIMIT 1`);
    if (!oneEmp) {
      console.log("⚡ Populating 100 sample employees + attendance + payroll...");
      await populateSampleData();
    } else {
      console.log("✔ Employees already exist – skipping sample data.");
    }

  } catch (err) {
    console.log("DB Initialization Error:", err);
  }
}

// ------------------------ SAMPLE DATA ------------------------
async function populateSampleData() {
  const roles = ["Developer", "Tester", "Designer", "Manager", "Analyst", "HR"];
  const depts = ["IT", "Marketing", "Finance", "Operations", "Sales", "HR"];

  for (let i = 1; i <= 100; i++) {
    const name = `Employee ${i}`;
    const role = roles[i % roles.length];
    const dept = depts[i % depts.length];
    const salary = Math.round(30000 + Math.random() * 40000);

    await runAsync(
      `INSERT INTO employees(name, role, department, salary) VALUES (?, ?, ?, ?)`,
      [name, role, dept, salary]
    );
  }

  const empRows = await allAsync(`SELECT id FROM employees`);
  const today = new Date();

  for (const emp of empRows) {
    for (let d = 1; d <= 3; d++) {
      const dt = new Date(
        today.getFullYear(),
        today.getMonth() - d,
        1 + (emp.id % 20)
      );
      const iso = dt.toISOString().slice(0, 10);
      const status = (emp.id + d) % 4 === 0 ? "Absent" : "Present";

      await runAsync(
        `INSERT INTO attendance(emp_id, date, status) VALUES (?, ?, ?)`,
        [emp.id, iso, status]
      );
    }
  }

  for (const emp of empRows) {
    const basic = Math.round(20000 + Math.random() * 30000);
    const bonus = Math.round(Math.random() * 5000);
    const absentDays = Math.floor(Math.random() * 5);
    const deductions = absentDays * 50;

    const net = basic + bonus - deductions;

    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

    await runAsync(
      `INSERT INTO payroll(emp_id, basic, bonus, deductions, net, month)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [emp.id, basic, bonus, deductions, net, month]
    );
  }
}

// ------------------------ LOGIN ------------------------
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const row = await getAsync(
    `SELECT username FROM admin WHERE username = ? AND password = ?`,
    [username, password]
  );

  res.json({ success: !!row });
});

// ------------------------ EMPLOYEES ------------------------
app.get("/employees", async (req, res) => {
  const rows = await allAsync(`SELECT * FROM employees ORDER BY id`);
  res.json(rows);
});

app.post("/addEmployee", async (req, res) => {
  const { name, role, department, salary } = req.body;

  const exists = await getAsync(
    `SELECT id FROM employees WHERE LOWER(name)=LOWER(?)`,
    [name]
  );

  if (exists) {
    return res.json({ success: false, message: "Employee already exists" });
  }

  const result = await runAsync(
    `INSERT INTO employees(name, role, department, salary) VALUES (?, ?, ?, ?)`,
    [name, role, department, salary]
  );

  res.json({ success: true, id: result.lastID });
});

app.post("/deleteEmployee", async (req, res) => {
  await runAsync(`DELETE FROM employees WHERE id=?`, [req.body.id]);
  res.json({ success: true });
});

// ------------------------ ATTENDANCE ------------------------
app.get("/attendance", async (req, res) => {
  const rows = await allAsync(`SELECT * FROM attendance ORDER BY date DESC`);
  res.json(rows);
});

app.post("/markAttendance", async (req, res) => {
  const { emp_id, date, status } = req.body;

  const exists = await getAsync(
    `SELECT id FROM attendance WHERE emp_id=? AND date=?`,
    [emp_id, date]
  );

  if (exists) {
    return res.json({ success: false, message: "Attendance already marked for this date" });
  }

  await runAsync(
    `INSERT INTO attendance(emp_id, date, status) VALUES (?, ?, ?)`,
    [emp_id, date, status]
  );

  res.json({ success: true });
});

// ------------------------ PAYROLL WITH AUTO-DEDUCTION ------------------------
app.get("/payroll", async (req, res) => {
  const rows = await allAsync(`SELECT * FROM payroll ORDER BY id DESC`);
  res.json(rows);
});

app.post("/generatePayroll", async (req, res) => {
  try {
    const { emp_id, basic, bonus, month } = req.body;
    if (!emp_id || !month)
      return res.status(400).json({ success: false });

    const exists = await getAsync(
      `SELECT id FROM payroll WHERE emp_id=? AND month=?`,
      [emp_id, month]
    );

    if (exists) {
      return res.json({ success: false, message: "Payroll already generated" });
    }

    const base = parseFloat(basic) || 0;
    const bns = parseFloat(bonus) || 0;

    const absentRow = await getAsync(
      `SELECT COUNT(*) AS absents FROM attendance 
       WHERE emp_id=? AND date LIKE ? AND status='Absent'`,
      [emp_id, month + "%"]
    );

    const absents = absentRow?.absents || 0;
    const ded = absents * 50;
    const net = base + bns - ded;

    await runAsync(
      `INSERT INTO payroll(emp_id, basic, bonus, deductions, net, month)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [emp_id, base, bns, ded, net, month]
    );

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// ------------------------ SUMMARY ------------------------
app.get("/summary", async (req, res) => {
  const e = await getAsync(`SELECT COUNT(*) AS c FROM employees`);
  const a = await getAsync(`SELECT COUNT(*) AS c FROM attendance`);
  const p = await getAsync(`SELECT COUNT(*) AS c FROM payroll`);

  res.json({
    employees: e.c,
    attendance: a.c,
    payroll: p.c,
  });
});

// ===================================================================
//                        🎉 SLIP FEATURE 🎉
// ===================================================================

// ------------------------ SLIP DATA API ------------------------
app.get("/slipData/:id", async (req, res) => {
  const id = req.params.id;

  const pay = await getAsync(`SELECT * FROM payroll WHERE id=?`, [id]);
  if (!pay) return res.json({ error: "Slip not found" });

  const emp = await getAsync(`SELECT * FROM employees WHERE id=?`, [pay.emp_id]);

  const abs = await getAsync(
    `SELECT COUNT(*) AS absents FROM attendance 
     WHERE emp_id=? AND date LIKE ? AND status='Absent'`,
    [pay.emp_id, pay.month + "%"]
  );

  res.json({
    emp_id: pay.emp_id,
    name: emp.name,
    role: emp.role,
    department: emp.department,
    month: pay.month,
    basic: pay.basic,
    bonus: pay.bonus,
    deductions: pay.deductions,
    net: pay.net,
    absents: abs.absents
  });
});

// ------------------------ PROFESSIONAL SLIP PDF API ------------------------
app.get("/slipPdf/:id", async (req, res) => {
  const id = req.params.id;

  const pay = await getAsync(`SELECT * FROM payroll WHERE id=?`, [id]);
  if (!pay) return res.status(404).send("Slip not found");

  const emp = await getAsync(`SELECT * FROM employees WHERE id=?`, [pay.emp_id]);

  const abs = await getAsync(
    `SELECT COUNT(*) AS absents FROM attendance 
     WHERE emp_id=? AND date LIKE ? AND status='Absent'`,
    [pay.emp_id, pay.month + "%"]
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=slip_${id}.pdf`);

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);

  // ---------------- HEADER ----------------
  doc
    .fontSize(26)
    .fillColor("#007bff")
    .text("ABC Technologies", { align: "center" })
    .moveDown(0.5);

  doc
    .fontSize(18)
    .fillColor("black")
    .text("Salary Slip", { align: "center" })
    .moveDown(1);

  // -------------- EMPLOYEE DETAILS BOX --------------
  doc.rect(40, 130, 520, 140).stroke("#007bff");

  doc.fontSize(14).fillColor("black");
  doc.text(`Employee Name : ${emp.name}`, 50, 140);
  doc.text(`Employee ID   : ${pay.emp_id}`, 300, 140);

  doc.text(`Role          : ${emp.role}`, 50, 170);
  doc.text(`Department    : ${emp.department}`, 300, 170);

  doc.text(`Salary Month  : ${pay.month}`, 50, 200);
  doc.text(`Absents       : ${abs.absents}`, 300, 200);

  // -------------- PAY DETAILS HEADER --------------
  doc
    .moveDown(2)
    .fontSize(16)
    .fillColor("#007bff")
    .text("Earnings & Deductions", { underline: true });

  doc.moveDown(0.5);

  // -------------- PAY TABLE --------------
  doc.fontSize(14).fillColor("black");

  doc.text(`Basic Salary     : ₹${pay.basic}`);
  doc.text(`Bonus            : ₹${pay.bonus}`);
  doc.text(`Deductions       : ₹${pay.deductions}`);
  doc.moveDown(1);

  doc
    .fontSize(16)
    .fillColor("black")
    .text(`Net Salary       : ₹${pay.net}`, { underline: true });

  doc.end();
});



// ------------------------ SERVER START ------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running at", PORT));

