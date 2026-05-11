from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import students, teachers, attendance, exams, events, stats

# Create all database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SHSchools API",
    version="1.0.0",
    description="School Management System — REST API powered by FastAPI & SQLite",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── ROUTERS ──────────────────────────────────────────────────────────────────
app.include_router(stats.router,      prefix="/api", tags=["Stats"])
app.include_router(students.router,   prefix="/api", tags=["Students"])
app.include_router(teachers.router,   prefix="/api", tags=["Teachers"])
app.include_router(attendance.router, prefix="/api", tags=["Attendance"])
app.include_router(exams.router,      prefix="/api", tags=["Exams"])
app.include_router(events.router,     prefix="/api", tags=["Events"])


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "SHSchools API is running ✅",
        "docs": "/docs",
        "redoc": "/redoc",
    }