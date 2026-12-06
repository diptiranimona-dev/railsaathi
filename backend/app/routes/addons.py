"""Additive passenger support endpoints: reports and opt-in learning feedback."""
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError
from ..database import get_db

router = APIRouter(prefix="/api/passenger", tags=["passenger-support"])

class ReportPayload(BaseModel):
    category: str = Field(..., min_length=3, max_length=40)
    description: str = Field(..., min_length=5, max_length=1200)
    train_number: str | None = Field(default=None, max_length=10)
    station: str | None = Field(default=None, max_length=100)
    contact: str | None = Field(default=None, max_length=120)
    consent_to_store: bool = False

@router.post('/reports')
def create_report(payload: ReportPayload):
    if not payload.consent_to_store:
        raise HTTPException(status_code=400, detail="Please consent to save this report, or use the official emergency/complaint links.")
    record = payload.model_dump(exclude={'consent_to_store'})
    record.update({"created_at": datetime.now(timezone.utc), "status": "saved_in_railsathi_not_sent_to_authorities"})
    try:
        result = get_db()["passenger_reports"].insert_one(record)
    except PyMongoError:
        raise HTTPException(status_code=503, detail="RailSaathi report storage is temporarily unavailable. For urgent help, call 112 or 139, or use RailMadad.")
    return {"report_id": str(result.inserted_id), "status": record["status"], "message": "Saved in RailSaathi. This does not notify Railway or emergency services; use the official contacts shown in the app."}

class LearningPayload(BaseModel):
    feedback: str = Field(..., min_length=2, max_length=500)
    consent: bool = False

@router.post('/learning-feedback')
def learning_feedback(payload: LearningPayload):
    if not payload.consent:
        raise HTTPException(status_code=400, detail="Explicit opt-in is required.")
    # This stores voluntary feedback only. It does not train or update a model.
    record = {"feedback": payload.feedback, "created_at": datetime.now(timezone.utc), "purpose": "product_feedback_only"}
    try:
        result = get_db()["passenger_learning_feedback"].insert_one(record)
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Feedback storage is temporarily unavailable. Your feedback was not saved.")
    return {"feedback_id": str(result.inserted_id), "status": "received", "message": "Feedback received for product review; no AI model was trained."}

@router.get('/industry/availability')
def industry_availability():
    try:
        count = get_db()["freight_trains"].count_documents({})
    except PyMongoError:
        return {"available": False, "records": 0, "message": "Freight dataset is currently unreachable. Use official Freight Operations links; RailSaathi does not estimate cargo, quantity, or company."}
    return {"available": count > 0, "records": count, "message": "Freight records exist in this database." if count else "No verified freight consist/load records are configured in this dataset. Use official Freight Operations links; RailSaathi does not estimate cargo, quantity, or company."}
