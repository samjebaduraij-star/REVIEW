import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    customer_name = Column(String(100), nullable=True)
    customer_email = Column(String(100), nullable=True)
    product_category = Column(String(100), nullable=False)
    product_name = Column(String(100), nullable=False)
    batch_number = Column(String(100), nullable=True)
    incident_date = Column(String(50), nullable=True)
    
    # Extended Pharmacy & Pharmaceutical Fields
    complaint_source = Column(String(150), default="Apollo Pharmacy")
    product_strength = Column(String(100), nullable=True)
    dose_for_age = Column(Text, nullable=True)
    suitability = Column(String(100), default="Safe to use as prescribed")
    risk_of_taking = Column(Text, nullable=True)
    recommended_dose = Column(Text, nullable=True)
    when_to_take = Column(Text, nullable=True)

    # Status & Severity
    status = Column(String(50), default="New", index=True)
    priority = Column(String(20), default="Medium")
    severity = Column(String(20), default="Minor")
    
    # AI Analysis Fields
    completeness_score = Column(Float, default=0.0)
    missing_fields_json = Column(Text, default="[]")
    
    risk_level = Column(String(20), default="Low") # Critical, High, Medium, Low
    regulatory_reportable = Column(Boolean, default=False)
    regulatory_reason = Column(Text, nullable=True)
    
    ai_summary = Column(Text, nullable=True)
    key_symptoms_json = Column(Text, default="[]")
    
    root_cause = Column(Text, nullable=True)
    root_cause_confidence = Column(Float, default=0.0)
    root_cause_5whys_json = Column(Text, default="[]")
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    capas = relationship("CAPA", back_populates="complaint", cascade="all, delete-orphan")
    agent_logs = relationship("AgentExecutionLog", back_populates="complaint", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "ticket_id": self.ticket_id,
            "title": self.title,
            "description": self.description,
            "customer_name": self.customer_name or "N/A",
            "customer_email": self.customer_email or "N/A",
            "product_category": self.product_category,
            "product_name": self.product_name,
            "batch_number": self.batch_number or "N/A",
            "incident_date": self.incident_date or "N/A",
            "complaint_source": self.complaint_source or "Apollo Pharmacy",
            "product_strength": self.product_strength or "N/A",
            "dose_for_age": self.dose_for_age or "Consult healthcare provider for age specific dose",
            "suitability": self.suitability or "Safe to use as prescribed",
            "risk_of_taking": self.risk_of_taking or "None reported",
            "recommended_dose": self.recommended_dose or "Take as advised by physician",
            "when_to_take": self.when_to_take or "After food",
            "status": self.status,
            "priority": self.priority,
            "severity": self.severity,
            "completeness_score": round(self.completeness_score or 0.0, 1),
            "missing_fields": json.loads(self.missing_fields_json or "[]"),
            "risk_level": self.risk_level,
            "regulatory_reportable": self.regulatory_reportable,
            "regulatory_reason": self.regulatory_reason or "",
            "ai_summary": self.ai_summary or "",
            "key_symptoms": json.loads(self.key_symptoms_json or "[]"),
            "root_cause": self.root_cause or "",
            "root_cause_confidence": round(self.root_cause_confidence or 0.0, 2),
            "root_cause_5whys": json.loads(self.root_cause_5whys_json or "[]"),
            "created_at": self.created_at.isoformat() if self.created_at else "",
            "updated_at": self.updated_at.isoformat() if self.updated_at else ""
        }

class DuplicateGroup(Base):
    __tablename__ = "duplicate_groups"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    duplicate_of_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    similarity_score = Column(Float, nullable=False)
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class CAPA(Base):
    __tablename__ = "capas"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    capa_code = Column(String(50), unique=True, nullable=False)
    title = Column(String(255), nullable=False)
    capa_type = Column(String(50), default="Corrective")
    action_description = Column(Text, nullable=False)
    owner = Column(String(100), default="Quality Assurance Team")
    target_date = Column(String(50), nullable=True)
    status = Column(String(50), default="Proposed")
    effectiveness_criteria = Column(Text, nullable=True)
    ai_generated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="capas")

    def to_dict(self):
        return {
            "id": self.id,
            "complaint_id": self.complaint_id,
            "capa_code": self.capa_code,
            "title": self.title,
            "capa_type": self.capa_type,
            "action_description": self.action_description,
            "owner": self.owner,
            "target_date": self.target_date or "",
            "status": self.status,
            "effectiveness_criteria": self.effectiveness_criteria or "",
            "ai_generated": self.ai_generated,
            "created_at": self.created_at.isoformat() if self.created_at else ""
        }

class AgentExecutionLog(Base):
    __tablename__ = "agent_execution_logs"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=True)
    workflow_name = Column(String(100), nullable=False)
    node_name = Column(String(100), nullable=False)
    status = Column(String(50), default="Success")
    input_state = Column(Text, default="{}")
    output_state = Column(Text, default="{}")
    execution_time_ms = Column(Float, default=0.0)
    model_used = Column(String(100), default="gemma2-9b-it")
    created_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="agent_logs")

    def to_dict(self):
        return {
            "id": self.id,
            "complaint_id": self.complaint_id,
            "workflow_name": self.workflow_name,
            "node_name": self.node_name,
            "status": self.status,
            "input_state": json.loads(self.input_state or "{}"),
            "output_state": json.loads(self.output_state or "{}"),
            "execution_time_ms": round(self.execution_time_ms, 2),
            "model_used": self.model_used,
            "created_at": self.created_at.isoformat() if self.created_at else ""
        }
