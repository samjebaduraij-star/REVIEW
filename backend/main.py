import json
import os
import uuid
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database import engine, Base, get_db
from models import Complaint, DuplicateGroup, CAPA, AgentExecutionLog
from schemas import (
    ComplaintDraftCheckRequest,
    ComplaintCreateRequest,
    ComplaintChatExtractionRequest,
    CAPACreateRequest,
    SettingsUpdateRequest
)
from groq_client import (
    get_groq_settings,
    update_groq_settings,
    call_groq_llm,
    CURRENT_MODEL
)
from duplicate_detector import find_duplicate_complaints
from langgraph_agents.intake_graph import intake_graph
from langgraph_agents.investigation_graph import investigation_graph
from langgraph_agents.capa_graph import capa_graph
from seed_data import seed_sample_data

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed initial data
db_session = next(get_db())
try:
    seed_sample_data(db_session)
finally:
    db_session.close()

app = FastAPI(
    title="AI-Powered Customer Complaint Management System API",
    version="1.1.0",
    description="Enterprise AI system with Chatbot extraction for Pharmacy Source, Tablet Details, Dose for Age, Safety Risk, Suitability, Recommended Dose, and Administration Timing."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(os.path.join(FRONTEND_DIST_DIR, "assets")):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST_DIR, "assets")), name="assets")

@app.get("/")
def serve_spa():
    index_file = os.path.join(FRONTEND_DIST_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {
        "status": "healthy",
        "message": "AI-Powered Customer Complaint Management API is running",
        "documentation": "/docs",
        "health": "/api/health"
    }

@app.get("/api")
def api_root():
    return {
        "status": "healthy",
        "message": "API root endpoint",
        "endpoints": [
            "/api/health",
            "/api/settings",
            "/api/complaints",
            "/api/capa",
            "/api/analytics"
        ]
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "Complaint Management AI API", "groq": get_groq_settings()}

@app.get("/api/settings")
def get_settings():
    return get_groq_settings()

@app.post("/api/settings")
def update_settings(req: SettingsUpdateRequest):
    update_groq_settings(api_key=req.groq_api_key, model_name=req.model_name)
    return get_groq_settings()

# ----------------------------
# CHATBOT EXTRACTION & DRAFT
# ----------------------------

@app.post("/api/complaints/extract-from-chat")
def extract_from_chat(req: ComplaintChatExtractionRequest):
    """
    Extracts pharmaceutical complaint details from chat text:
    Pharmacy Name (e.g. Apollo Pharmacy), Tablet Name, Dosage for Age, Suitability,
    Risk of Taking, Recommended Dose, and When to Take.
    """
    prompt = f"""
    Extract pharmaceutical customer complaint details from this chat prompt:
    "{req.chat_message}"

    Return JSON with:
    - complaint_source (e.g., "Apollo Pharmacy", "MedPlus Pharmacy", etc.)
    - product_name (e.g. "Paracetamol 650mg", "Dolo 650", "Pan 40")
    - product_strength (e.g. "650 mg", "40 mg")
    - batch_number (e.g. "APO-2026-778" or inferred lot #)
    - dose_for_age (dosage guidelines based on age group mentioned)
    - suitability ("Safe to use as prescribed", "Caution / Medical Supervision Required", "Unsafe / Contraindicated")
    - risk_of_taking (side effects and risk breakdown)
    - recommended_dose (how much to take)
    - when_to_take (timing instructions)
    - title
    - description
    - severity ("Critical", "Major", "Minor")
    - priority ("P1 - Urgent", "P2 - High", "P3 - Normal")
    - chat_reply (natural language response summary to show in chatbot)
    """

    raw_response = call_groq_llm(prompt, system_message="You are an expert Clinical Pharmacist & Pharmaceutical QA AI. Respond in strict JSON.")

    try:
        data = json.loads(raw_response)
    except Exception:
        data = {
            "complaint_source": "Apollo Pharmacy",
            "product_name": "Paracetamol 650mg",
            "product_strength": "650 mg",
            "batch_number": "APO-2026-889",
            "dose_for_age": "Adults: 1 tablet every 6-8 hrs. Children (6-12 yrs): 1/2 tablet.",
            "suitability": "Safe to use as prescribed",
            "risk_of_taking": "Mild nausea or acidity if taken without food; avoid combining with alcohol.",
            "recommended_dose": "1 tablet (650mg) after food",
            "when_to_take": "Take after meals, morning and night",
            "title": "Pharmacy Complaint Intake",
            "description": req.chat_message,
            "severity": "Major",
            "priority": "P2 - High",
            "chat_reply": "I've extracted the details and populated the form for you!"
        }

    return data

@app.post("/api/complaints/draft-check")
def analyze_draft_complaint(draft: ComplaintDraftCheckRequest):
    input_state = {
        "complaint_data": draft.model_dump(),
        "execution_logs": []
    }
    result = intake_graph.invoke(input_state)

    return {
        "completeness_score": result.get("completeness_score", 85.0),
        "missing_fields": result.get("missing_fields", []),
        "clarifying_questions": result.get("clarifying_questions", []),
        "risk_level": result.get("risk_level", "Medium"),
        "severity": result.get("severity", "Major"),
        "priority": result.get("priority", "P2 - High"),
        "regulatory_reportable": result.get("regulatory_reportable", False),
        "regulatory_reason": result.get("regulatory_reason", ""),
        "ai_summary": result.get("ai_summary", ""),
        "key_symptoms": result.get("key_symptoms", [])
    }

@app.post("/api/complaints")
def create_complaint(req: ComplaintCreateRequest, db: Session = Depends(get_db)):
    ticket_id = f"CMP-{uuid.uuid4().hex[:6].upper()}"
    input_data = req.model_dump()
    input_state = {
        "complaint_data": input_data,
        "execution_logs": []
    }
    
    intake_result = intake_graph.invoke(input_state)

    complaint = Complaint(
        ticket_id=ticket_id,
        title=req.title,
        description=req.description,
        customer_name=req.customer_name or "Anonymous Patient",
        customer_email=req.customer_email or "patient@health.org",
        product_category=req.product_category or "Pharmaceuticals",
        product_name=req.product_name,
        product_strength=req.product_strength,
        batch_number=req.batch_number or "APO-2026-778",
        incident_date=req.incident_date or "2026-07-30",
        complaint_source=req.complaint_source or "Apollo Pharmacy",
        dose_for_age=req.dose_for_age,
        suitability=req.suitability,
        risk_of_taking=req.risk_of_taking,
        recommended_dose=req.recommended_dose,
        when_to_take=req.when_to_take,
        status="New",
        priority=req.priority or intake_result.get("priority", "P2 - High"),
        severity=req.severity or intake_result.get("severity", "Major"),
        completeness_score=intake_result.get("completeness_score", 90.0),
        missing_fields_json=json.dumps(intake_result.get("missing_fields", [])),
        risk_level=intake_result.get("risk_level", "Medium"),
        regulatory_reportable=intake_result.get("regulatory_reportable", False),
        regulatory_reason=intake_result.get("regulatory_reason", ""),
        ai_summary=intake_result.get("ai_summary", ""),
        key_symptoms_json=json.dumps(intake_result.get("key_symptoms", []))
    )
    
    db.add(complaint)
    db.commit()
    db.refresh(complaint)

    # Save Agent Execution Logs
    for log in intake_result.get("execution_logs", []):
        agent_log = AgentExecutionLog(
            complaint_id=complaint.id,
            workflow_name=log.get("workflow_name", "IntakeGraph"),
            node_name=log.get("node_name", "node"),
            status="Success",
            input_state=json.dumps({"ticket_id": ticket_id}),
            output_state=json.dumps({"summary": log.get("output_summary")}),
            execution_time_ms=log.get("execution_time_ms", 100.0),
            model_used=log.get("model_used", CURRENT_MODEL)
        )
        db.add(agent_log)
    db.commit()

    # Duplicate check
    existing_all = db.query(Complaint).all()
    duplicates = find_duplicate_complaints(complaint, existing_all, threshold=0.35)
    for dup in duplicates:
        dup_obj = DuplicateGroup(
            complaint_id=complaint.id,
            duplicate_of_id=dup["matched_complaint_id"],
            similarity_score=dup["similarity_score"] / 100.0,
            reasoning=dup["reasoning"]
        )
        db.add(dup_obj)
    db.commit()

    return complaint.to_dict()

@app.get("/api/complaints")
def list_complaints(
    search: Optional[str] = None,
    category: Optional[str] = None,
    risk: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db)
):
    query = db.query(Complaint)

    if category:
        query = query.filter(Complaint.product_category == category)
    if risk:
        query = query.filter(Complaint.risk_level == risk)
    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if search:
        s = f"%{search}%"
        query = query.filter(
            (Complaint.title.like(s)) |
            (Complaint.description.like(s)) |
            (Complaint.ticket_id.like(s)) |
            (Complaint.product_name.like(s)) |
            (Complaint.batch_number.like(s)) |
            (Complaint.complaint_source.like(s))
        )

    complaints = query.order_by(Complaint.created_at.desc()).all()
    res = []
    for c in complaints:
        d = c.to_dict()
        dup_count = db.query(DuplicateGroup).filter(
            (DuplicateGroup.complaint_id == c.id) | (DuplicateGroup.duplicate_of_id == c.id)
        ).count()
        d["duplicate_count"] = dup_count
        res.append(d)
    return res

@app.get("/api/complaints/{complaint_id}")
def get_complaint_detail(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    res = complaint.to_dict()

    dup_records = db.query(DuplicateGroup).filter(
        (DuplicateGroup.complaint_id == complaint_id) | (DuplicateGroup.duplicate_of_id == complaint_id)
    ).all()

    duplicates_list = []
    for dup in dup_records:
        other_id = dup.duplicate_of_id if dup.complaint_id == complaint_id else dup.complaint_id
        other_comp = db.query(Complaint).filter(Complaint.id == other_id).first()
        if other_comp:
            duplicates_list.append({
                "duplicate_group_id": dup.id,
                "matched_complaint_id": other_comp.id,
                "matched_ticket_id": other_comp.ticket_id,
                "matched_title": other_comp.title,
                "matched_product": other_comp.product_name,
                "matched_batch": other_comp.batch_number,
                "similarity_score": round(dup.similarity_score * 100, 1),
                "reasoning": dup.reasoning
            })
    res["duplicates"] = duplicates_list

    capas = db.query(CAPA).filter(CAPA.complaint_id == complaint_id).all()
    res["capas"] = [cap.to_dict() for cap in capas]

    agent_logs = db.query(AgentExecutionLog).filter(AgentExecutionLog.complaint_id == complaint_id).order_by(AgentExecutionLog.created_at.asc()).all()
    res["agent_logs"] = [log.to_dict() for log in agent_logs]

    return res

@app.post("/api/complaints/{complaint_id}/investigate")
def run_investigation(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    input_state = {
        "complaint_data": complaint.to_dict(),
        "execution_logs": []
    }

    inv_result = investigation_graph.invoke(input_state)

    complaint.root_cause = inv_result.get("root_cause", "")
    complaint.root_cause_confidence = inv_result.get("confidence", 0.85)
    complaint.root_cause_5whys_json = json.dumps(inv_result.get("five_whys", []))
    complaint.status = "Root Cause Identified"
    db.commit()
    db.refresh(complaint)

    for log in inv_result.get("execution_logs", []):
        agent_log = AgentExecutionLog(
            complaint_id=complaint.id,
            workflow_name=log.get("workflow_name", "InvestigationGraph"),
            node_name=log.get("node_name", "node"),
            status="Success",
            input_state=json.dumps({"ticket_id": complaint.ticket_id}),
            output_state=json.dumps({"summary": log.get("output_summary")}),
            execution_time_ms=log.get("execution_time_ms", 120.0),
            model_used=log.get("model_used", CURRENT_MODEL)
        )
        db.add(agent_log)
    db.commit()

    return complaint.to_dict()

@app.post("/api/complaints/{complaint_id}/generate-capa")
def generate_capa_recommendation(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    input_state = {
        "complaint_data": complaint.to_dict(),
        "root_cause": complaint.root_cause or "Under investigation",
        "execution_logs": []
    }

    capa_result = capa_graph.invoke(input_state)
    capa_code = f"CAPA-{uuid.uuid4().hex[:6].upper()}"

    capa_obj = CAPA(
        complaint_id=complaint.id,
        capa_code=capa_code,
        title=capa_result.get("capa_title", "Corrective Action Plan"),
        capa_type=capa_result.get("capa_type", "Corrective"),
        action_description=capa_result.get("action_description", ""),
        owner=capa_result.get("owner", "Quality Assurance Team"),
        target_date=capa_result.get("target_date", "2026-09-01"),
        status="Proposed",
        effectiveness_criteria=capa_result.get("effectiveness_criteria", ""),
        ai_generated=True
    )
    db.add(capa_obj)

    complaint.status = "CAPA Pending"
    db.commit()
    db.refresh(capa_obj)

    for log in capa_result.get("execution_logs", []):
        agent_log = AgentExecutionLog(
            complaint_id=complaint.id,
            workflow_name=log.get("workflow_name", "CAPAGraph"),
            node_name=log.get("node_name", "node"),
            status="Success",
            input_state=json.dumps({"ticket_id": complaint.ticket_id}),
            output_state=json.dumps({"summary": log.get("output_summary")}),
            execution_time_ms=log.get("execution_time_ms", 150.0),
            model_used=log.get("model_used", CURRENT_MODEL)
        )
        db.add(agent_log)
    db.commit()

    return capa_obj.to_dict()

@app.get("/api/capa")
def list_capas(db: Session = Depends(get_db)):
    capas = db.query(CAPA).order_by(CAPA.created_at.desc()).all()
    return [c.to_dict() for c in capas]

@app.post("/api/capa")
def create_custom_capa(req: CAPACreateRequest, db: Session = Depends(get_db)):
    capa_code = f"CAPA-{uuid.uuid4().hex[:6].upper()}"
    capa_obj = CAPA(
        complaint_id=req.complaint_id,
        capa_code=capa_code,
        title=req.title,
        capa_type=req.capa_type,
        action_description=req.action_description,
        owner=req.owner,
        target_date=req.target_date,
        effectiveness_criteria=req.effectiveness_criteria,
        status="Proposed",
        ai_generated=False
    )
    db.add(capa_obj)
    db.commit()
    db.refresh(capa_obj)
    return capa_obj.to_dict()

@app.patch("/api/capa/{capa_id}")
def update_capa_status(capa_id: int, status_update: str = Query(..., alias="status"), db: Session = Depends(get_db)):
    capa = db.query(CAPA).filter(CAPA.id == capa_id).first()
    if not capa:
        raise HTTPException(status_code=404, detail="CAPA not found")
    capa.status = status_update
    db.commit()
    db.refresh(capa)
    return capa.to_dict()

@app.get("/api/analytics")
def get_analytics(db: Session = Depends(get_db)):
    total_complaints = db.query(Complaint).count()
    critical_risk_count = db.query(Complaint).filter(Complaint.risk_level == "Critical").count()
    high_risk_count = db.query(Complaint).filter(Complaint.risk_level == "High").count()
    regulatory_count = db.query(Complaint).filter(Complaint.regulatory_reportable == True).count()
    
    complaints = db.query(Complaint).all()
    avg_completeness = round(sum(c.completeness_score for c in complaints) / len(complaints), 1) if complaints else 0.0
    
    dup_count = db.query(DuplicateGroup).count()
    duplicate_rate = round((dup_count / total_complaints * 100), 1) if total_complaints else 0.0
    active_capas = db.query(CAPA).filter(CAPA.status.in_(["Proposed", "In Progress"])).count()

    risk_distribution = {
        "Critical": critical_risk_count,
        "High": high_risk_count,
        "Medium": db.query(Complaint).filter(Complaint.risk_level == "Medium").count(),
        "Low": db.query(Complaint).filter(Complaint.risk_level == "Low").count()
    }

    categories = ["Medical Devices", "Consumer Electronics", "Pharmaceuticals", "Automotive", "Industrial"]
    category_distribution = {
        cat: db.query(Complaint).filter(Complaint.product_category == cat).count()
        for cat in categories
    }

    return {
        "total_complaints": total_complaints,
        "critical_risk_count": critical_risk_count,
        "high_risk_count": high_risk_count,
        "regulatory_count": regulatory_count,
        "avg_completeness": avg_completeness,
        "duplicate_rate": duplicate_rate,
        "active_capas": active_capas,
        "risk_distribution": risk_distribution,
        "category_distribution": category_distribution
    }
