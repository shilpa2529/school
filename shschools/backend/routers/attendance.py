from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
import schemas

router = APIRouter()


@router.get("/attendance", response_model=List[schemas.AttendanceOut])
def list_attendance(
    date: Optional[str] = None,
    class_name: Optional[str] = None,
    skip: int = 0,
    limit: int = 200,
    db: Session = Depends(get_db),
):
    query = db.query(models.Attendance)
    if date:
        query = query.filter(models.Attendance.date == date)
    if class_name:
        query = query.filter(models.Attendance.class_name == class_name)
    return query.offset(skip).limit(limit).all()


@router.post("/attendance", response_model=schemas.AttendanceOut, status_code=201)
def create_attendance(record: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    db_record = models.Attendance(**record.model_dump())
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


@router.put("/attendance/{record_id}", response_model=schemas.AttendanceOut)
def update_attendance(record_id: int, data: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    record = db.query(models.Attendance).filter(models.Attendance.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(record, key, val)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/attendance/{record_id}")
def delete_attendance(record_id: int, db: Session = Depends(get_db)):
    record = db.query(models.Attendance).filter(models.Attendance.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Record deleted"}