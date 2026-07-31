from pydantic import BaseModel
from typing import Optional, List

class ComplaintDraftCheckRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    product_category: Optional[str] = "Pharmaceuticals"
    product_name: Optional[str] = None
    product_strength: Optional[str] = None
    batch_number: Optional[str] = None
    incident_date: Optional[str] = None
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    complaint_source: Optional[str] = "Apollo Pharmacy"

class ComplaintChatExtractionRequest(BaseModel):
    chat_message: str
    existing_form_data: Optional[dict] = None

class ComplaintCreateRequest(BaseModel):
    title: str
    description: str
    product_category: str = "Pharmaceuticals"
    product_name: str
    product_strength: Optional[str] = None
    batch_number: Optional[str] = None
    incident_date: Optional[str] = None
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    complaint_source: Optional[str] = "Apollo Pharmacy"
    dose_for_age: Optional[str] = None
    suitability: Optional[str] = None
    risk_of_taking: Optional[str] = None
    recommended_dose: Optional[str] = None
    when_to_take: Optional[str] = None
    severity: Optional[str] = "Major"
    priority: Optional[str] = "P2 - High"

class CAPACreateRequest(BaseModel):
    complaint_id: int
    title: str
    capa_type: str = "Corrective"
    action_description: str
    owner: str = "Quality Assurance Team"
    target_date: Optional[str] = None
    effectiveness_criteria: Optional[str] = None

class SettingsUpdateRequest(BaseModel):
    groq_api_key: Optional[str] = None
    model_name: Optional[str] = "gemma2-9b-it"
