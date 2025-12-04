# 📌 Payroll Management System  
A complete payroll management web application built using **Node.js, Express, SQLite, and Vanilla JavaScript**.

This system supports:

- 👥 Employee Management (Add, Delete, Search)
- 🗓 Attendance Management (Mark Attendance + Monthly Calendar View)
- 💰 Payroll Generation (Automatic deductions based on absents)
- 🧾 Salary Slip View + PDF Download
- 📊 Dashboard Summary
- 🌐 Fully deployable using Docker

---

## 📁 Project Structure

```
PayrollApp/
│
├── client/
│   ├── login.html
│   ├── dashboard.html
│   ├── employees.html
│   ├── attendance.html
│   ├── payroll.html
│   ├── slip.html
│   ├── css/
│   │   └── style.css
│   └── script/
│       ├── login.js
│       ├── dashboard.js
│       ├── employees.js
│       ├── attendance.js
│       ├── payroll.js
│       └── slip.js
│
├── server/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

# 🚀 How to Run the Project

## **Option A — Run Directly Without Docker**

### 1️⃣ Install Node.js (v16+ recommended)

Download: https://nodejs.org/

### 2️⃣ Install dependencies

```
cd server
npm install
```

### 3️⃣ Start the server

```
node server.js
```

Server will run at:

👉 http://localhost:3000

---

# 🐳 Option B — Run With Docker (Recommended for deployment)

### 1️⃣ Build Containers

```
docker-compose build
```

### 2️⃣ Start Application

```
docker-compose up
```

The app will run at:

👉 http://localhost:3000

### 3️⃣ Stop Containers

```
docker-compose down
```

---

# 📌 Features Explained

## 👥 Employee Management
- Add employees  
- Delete employees  
- Search employee by name/role/department  
- View employee list  

## 🗓 Attendance Management
- Mark employee attendance (Date, Present/Absent)
- Prevent duplicate attendance entries
- Monthly calendar view with:
  - Green = Present
  - Red = Absent
  - Gray = No record

## 💰 Payroll System
- Auto-fill basic salary
- Auto deductions based on absent days
- Prevent duplicate monthly payroll
- Payroll list display

## 🧾 Salary Slip + PDF Export
- Professional slip layout
- Company name branding
- PDF download button
- Mobile-friendly design

---

# 🛢 Database
SQLite is used (auto-created).  
Tables included:

- **employees**
- **attendance**
- **payroll**
- **admin**

No external DB setup needed.

---

# 🔐 Default Admin Login

```
Username: Jahnavi
Password: 181109
```

(You may change this in the database.)

---

# 🌎 Deployment Guide (Heroku / Render / Railway)

This project is fully deployable.

### Requirements:

✔ Dockerfile  
✔ docker-compose.yml  
✔ Port binding (3000)  
✔ Static client folder  

Just push your repo to GitHub, then deploy using:

- **Render.com (best for Node + Docker)**
- **Railway.app**
- **DigitalOcean App Platform**
- **Vercel (API + static separately)**

---

# 🤝 Contributing

Pull requests are welcome.  
For major changes, open an issue first.

---

# 📜 License

This project is for educational use and can be modified freely.

---

# ⭐ Show Your Support

If you use this project, give it a **GitHub star** ⭐😊

