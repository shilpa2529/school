from pydantic import BaseModel, EmailStr
from typing import Optional


# ── STUDENT ──────────────────────────────────────────────────────────────────
class StudentBase(BaseModel):
    name: str
    class_name: str
    parent_name: Optional[str] = None
    created_at: Optional[str] = None


class StudentCreate(StudentBase):
    pass


class StudentOut(StudentBase):
    id: int

    class Config:
        from_attributes = True


# ── TEACHER ──────────────────────────────────────────────────────────────────
class TeacherBase(BaseModel):
    name: str
    subject: str
    email: Optional[str] = None
    phone: Optional[str] = None


class TeacherCreate(TeacherBase):
    pass


class TeacherOut(TeacherBase):
    id: int

    class Config:
        from_attributes = True


# ── ATTENDANCE ───────────────────────────────────────────────────────────────
class AttendanceBase(BaseModel):
    student_name: str
    class_name: Optional[str] = None
    date: str
    status: str  # present | absent | late


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceOut(AttendanceBase):
    id: int

    class Config:
        from_attributes = True


# ── EXAM ─────────────────────────────────────────────────────────────────────
class ExamBase(BaseModel):
    name: str
    subject: str
    date: str
    avg_score: Optional[float] = 0.0
    grade: Optional[str] = None


class ExamCreate(ExamBase):
    pass


class ExamOut(ExamBase):
    id: int

    class Config:
        from_attributes = True


# ── EVENT ─────────────────────────────────────────────────────────────────────
class EventBase(BaseModel):
    name: str
    date: str
    description: Optional[str] = None
    category: Optional[str] = "general"


class EventCreate(EventBase):
    pass


class EventOut(EventBase):
    id: int

    class Config:
        from_attributes = True