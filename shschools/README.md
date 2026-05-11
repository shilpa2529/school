# 🏫 SHSchools — School Management System

A full-stack web application for managing schools, students, teachers, attendance, exams, and events.  
Built with **FastAPI** (Python) + **React** (Vite) + **SQLite**.

---

## 🗂 Project Structure

```
shschools/
├── backend/                  # FastAPI REST API
│   ├── main.py               # App entry point + CORS + router mounts
│   ├── database.py           # SQLAlchemy engine & session
│   ├── models.py             # ORM table definitions
│   ├── schemas.py            # Pydantic request/response schemas
│   ├── seed.py               # Demo data seeder
│   ├── requirements.txt
│   └── routers/
│       ├── stats.py          # GET /api/stats  — dashboard summary
│       ├── students.py       # CRUD /api/students
│       ├── teachers.py       # CRUD /api/teachers
│       ├── attendance.py     # CRUD /api/attendance
│       ├── exams.py          # CRUD /api/exams
│       └── events.py         # CRUD /api/events
│
└── frontend/                 # React + Vite SPA
    ├── index.html
    ├── vite.config.js        # Dev proxy → http://localhost:8000
    ├── package.json
    └── src/
        ├── main.jsx          # ReactDOM entry
        ├── App.jsx           # Shell: sidebar, topbar, page router, toasts
        ├── api.js            # Centralized fetch client
        ├── index.css         # Full design system (CSS variables + components)
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Topbar.jsx
        │   ├── Modal.jsx
        │   ├── Toast.jsx
        │   ├── Calendar.jsx
        │   └── PerformanceChart.jsx
        └── pages/
            ├── Dashboard.jsx   # Stats, calendar, events, charts, quick actions
            ├── Students.jsx    # Full CRUD table
            ├── Teachers.jsx    # Full CRUD table
            ├── Attendance.jsx  # Mark & filter attendance
            ├── Exams.jsx       # Schedule & track exams
            └── Events.jsx      # Manage school events (card grid)
```

---

## ⚡ Quick Start

### 1 — Backend

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with demo data
python seed.py

# Start the API server
uvicorn main:app --reload --port 8000
```

API is now live at **http://localhost:8000**  
Interactive docs: **http://localhost:8000/docs**

---

### 2 — Frontend

```bash
cd frontend

npm install
npm run dev
```

App is now live at **http://localhost:5173**

---

## 🔌 API Reference

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | `/api/stats`              | Dashboard summary        |
| GET    | `/api/students`           | List all students        |
| POST   | `/api/students`           | Create a student         |
| PUT    | `/api/students/{id}`      | Update a student         |
| DELETE | `/api/students/{id}`      | Delete a student         |
| GET    | `/api/teachers`           | List all teachers        |
| POST   | `/api/teachers`           | Create a teacher         |
| PUT    | `/api/teachers/{id}`      | Update a teacher         |
| DELETE | `/api/teachers/{id}`      | Delete a teacher         |
| GET    | `/api/attendance`         | List attendance records  |
| POST   | `/api/attendance`         | Mark attendance          |
| DELETE | `/api/attendance/{id}`    | Remove a record          |
| GET    | `/api/exams`              | List exams               |
| POST   | `/api/exams`              | Schedule an exam         |
| DELETE | `/api/exams/{id}`         | Delete an exam           |
| GET    | `/api/events`             | List events              |
| POST   | `/api/events`             | Create an event          |
| PUT    | `/api/events/{id}`        | Update an event          |
| DELETE | `/api/events/{id}`        | Delete an event          |

---

## 🎨 Features

| Module      | Features                                                                 |
|-------------|--------------------------------------------------------------------------|
| Dashboard   | Live stat counters, performance bar chart, top scorers, calendar, events |
| Students    | Search, add, edit, delete with colour-coded avatars                      |
| Teachers    | Subject-colour-coded table, full CRUD                                    |
| Attendance  | Date/status filters, summary pills, per-student marking                  |
| Exams       | Subject overview bars, grade auto-calculation, schedule & delete         |
| Events      | Card grid, category filter chips, countdown labels, full CRUD            |

---

## 🛠 Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18, Vite 5, CSS Custom Properties |
| Backend  | FastAPI 0.111, Uvicorn, Pydantic v2     |
| Database | SQLite via SQLAlchemy 2.0               |
| Fonts    | Sora (headings) + DM Sans (body)        |

---

## 📦 Production Build

```bash
# Build the frontend
cd frontend && npm run build

# Serve the built files from FastAPI (optional)
# Add StaticFiles mount in main.py:
# from fastapi.staticfiles import StaticFiles
# app.mount("/", StaticFiles(directory="../frontend/dist", html=True), name="static")

# Then run:
cd backend && uvicorn main:app --host 0.0.0.0 --port 8000
```