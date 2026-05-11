from sqlalchemy import Column, Integer, String, Float, Text
from database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    class_name = Column(String(20), nullable=False)
    parent_name = Column(String(100), nullable=True)
    created_at = Column(String(30), nullable=True)


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    subject = Column(String(50), nullable=False)
    email = Column(String(120), nullable=True)
    phone = Column(String(20), nullable=True)


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String(100), nullable=False)
    class_name = Column(String(20), nullable=True)
    date = Column(String(20), nullable=False)
    status = Column(String(10), nullable=False)  # present | absent | late


class Exam(Base):
    __tablename__ = "exams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    subject = Column(String(50), nullable=False)
    date = Column(String(20), nullable=False)
    avg_score = Column(Float, default=0.0)
    grade = Column(String(5), nullable=True)


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    date = Column(String(20), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(30), nullable=True, default="general")