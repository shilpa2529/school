from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter()


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    students_count = db.query(models.Student).count()
    teachers_count = db.query(models.Teacher).count()
    events_count = db.query(models.Event).count()

    # Attendance summary
    total_att = db.query(models.Attendance).count()
    present_att = db.query(models.Attendance).filter(models.Attendance.status == "present").count()
    attendance_rate = round((present_att / total_att * 100), 1) if total_att > 0 else 0

    return {
        "schools": 6000,
        "students": students_count,
        "teachers": teachers_count,
        "parents": 11020,
        "events": events_count,
        "attendance_rate": attendance_rate,
        "performance": [
            {"label": "Q1", "govt": 85, "private": 60, "avg": 72},
            {"label": "Q2", "govt": 70, "private": 55, "avg": 62},
            {"label": "Q3", "govt": 60, "private": 80, "avg": 70},
            {"label": "Q4", "govt": 90, "private": 65, "avg": 77},
        ],
        "top_scorers": [
            {"name": "Priya S.", "school": "Govt HS Warangal", "score": "98.5", "rank": 1},
            {"name": "Arjun K.", "school": "Private HS Hyderabad", "score": "97.2", "rank": 2},
            {"name": "Meera R.", "school": "Govt MS Karimnagar", "score": "96.8", "rank": 3},
        ],
        "exam_results": [
            {"subject": "Mathematics", "avg": "82%", "grade": "A"},
            {"subject": "Science", "avg": "78%", "grade": "B+"},
            {"subject": "English", "avg": "90%", "grade": "A+"},
            {"subject": "History", "avg": "71%", "grade": "B"},
            {"subject": "Arts", "avg": "95%", "grade": "A+"},
        ],
    }