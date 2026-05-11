"""
Run this once to populate the database with demo data:
    python seed.py
"""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine, Base
import models

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ── STUDENTS ─────────────────────────────────────────────────────────────────
students = [
    {"name": "Alex Morgan",    "class_name": "10-A", "parent_name": "James Morgan"},
    {"name": "Sam Taylor",     "class_name": "9-B",  "parent_name": "Carol Taylor"},
    {"name": "Jordan Lee",     "class_name": "11-C", "parent_name": "Robert Lee"},
    {"name": "Riley Chen",     "class_name": "10-A", "parent_name": "Wei Chen"},
    {"name": "Casey Brown",    "class_name": "8-D",  "parent_name": "Lisa Brown"},
    {"name": "Priya Sharma",   "class_name": "12-A", "parent_name": "Ravi Sharma"},
    {"name": "Arjun Kumar",    "class_name": "11-B", "parent_name": "Suresh Kumar"},
    {"name": "Meera Reddy",    "class_name": "10-C", "parent_name": "Venkat Reddy"},
    {"name": "Rahul Singh",    "class_name": "9-A",  "parent_name": "Amit Singh"},
    {"name": "Ananya Patel",   "class_name": "8-B",  "parent_name": "Dinesh Patel"},
    {"name": "Kiran Rao",      "class_name": "12-B", "parent_name": "Gopala Rao"},
    {"name": "Divya Nair",     "class_name": "11-A", "parent_name": "Mohan Nair"},
]

for s in students:
    db.add(models.Student(**s))

# ── TEACHERS ─────────────────────────────────────────────────────────────────
teachers = [
    {"name": "Dr. Ramesh Gupta",   "subject": "Mathematics", "email": "r.gupta@shschools.edu",  "phone": "9876543210"},
    {"name": "Mrs. Lakshmi Iyer",  "subject": "Science",     "email": "l.iyer@shschools.edu",   "phone": "9876543211"},
    {"name": "Mr. David Smith",    "subject": "English",     "email": "d.smith@shschools.edu",   "phone": "9876543212"},
    {"name": "Ms. Fatima Khan",    "subject": "History",     "email": "f.khan@shschools.edu",    "phone": "9876543213"},
    {"name": "Mr. Sanjay Verma",   "subject": "Arts",        "email": "s.verma@shschools.edu",   "phone": "9876543214"},
    {"name": "Dr. Anita Mehta",    "subject": "Computer",    "email": "a.mehta@shschools.edu",   "phone": "9876543215"},
    {"name": "Mr. Vikram Pillai",  "subject": "Physics",     "email": "v.pillai@shschools.edu",  "phone": "9876543216"},
    {"name": "Mrs. Sunita Das",    "subject": "Chemistry",   "email": "s.das@shschools.edu",     "phone": "9876543217"},
]

for t in teachers:
    db.add(models.Teacher(**t))

# ── ATTENDANCE ───────────────────────────────────────────────────────────────
attendance_records = [
    {"student_name": "Alex Morgan",  "class_name": "10-A", "date": "2025-05-11", "status": "present"},
    {"student_name": "Sam Taylor",   "class_name": "9-B",  "date": "2025-05-11", "status": "absent"},
    {"student_name": "Jordan Lee",   "class_name": "11-C", "date": "2025-05-11", "status": "late"},
    {"student_name": "Riley Chen",   "class_name": "10-A", "date": "2025-05-11", "status": "present"},
    {"student_name": "Casey Brown",  "class_name": "8-D",  "date": "2025-05-11", "status": "present"},
    {"student_name": "Priya Sharma", "class_name": "12-A", "date": "2025-05-11", "status": "present"},
    {"student_name": "Arjun Kumar",  "class_name": "11-B", "date": "2025-05-11", "status": "present"},
    {"student_name": "Meera Reddy",  "class_name": "10-C", "date": "2025-05-11", "status": "absent"},
    {"student_name": "Rahul Singh",  "class_name": "9-A",  "date": "2025-05-10", "status": "present"},
    {"student_name": "Ananya Patel", "class_name": "8-B",  "date": "2025-05-10", "status": "late"},
]

for a in attendance_records:
    db.add(models.Attendance(**a))

# ── EXAMS ─────────────────────────────────────────────────────────────────────
exams = [
    {"name": "Mid-Term Mathematics", "subject": "Mathematics", "date": "2025-05-20", "avg_score": 82.0, "grade": "A"},
    {"name": "Science Unit Test",    "subject": "Science",     "date": "2025-05-22", "avg_score": 78.0, "grade": "B+"},
    {"name": "English Quarterly",    "subject": "English",     "date": "2025-05-25", "avg_score": 90.0, "grade": "A+"},
    {"name": "History Assessment",   "subject": "History",     "date": "2025-06-01", "avg_score": 71.0, "grade": "B"},
    {"name": "Arts Practical",       "subject": "Arts",        "date": "2025-06-05", "avg_score": 95.0, "grade": "A+"},
]

for e in exams:
    db.add(models.Exam(**e))

# ── EVENTS ────────────────────────────────────────────────────────────────────
events = [
    {"name": "Annual Sports Day",         "date": "2025-02-22", "description": "Inter-school athletics and sports competitions. All students are encouraged to participate.", "category": "sports"},
    {"name": "Science Exhibition",         "date": "2025-02-25", "description": "Students showcase innovative science projects. Open to parents and public.", "category": "academic"},
    {"name": "Parent-Teacher Meeting",     "date": "2025-03-09", "description": "Quarterly progress review meetings for all classes.", "category": "meeting"},
    {"name": "Republic Day Celebration",   "date": "2025-01-26", "description": "National holiday celebration with cultural programs.", "category": "cultural"},
    {"name": "Annual Day Ceremony",        "date": "2025-04-17", "description": "Grand annual day with prize distribution and cultural performances.", "category": "cultural"},
]

for ev in events:
    db.add(models.Event(**ev))

db.commit()
db.close()

print("✅ Database seeded successfully!")
print(f"   → {len(students)} students")
print(f"   → {len(teachers)} teachers")
print(f"   → {len(attendance_records)} attendance records")
print(f"   → {len(exams)} exams")
print(f"   → {len(events)} events")