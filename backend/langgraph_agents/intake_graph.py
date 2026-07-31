import time
import json
from typing import Dict, Any, List, TypedDict
from langgraph.graph import StateGraph, END
from groq_client import call_groq_llm, CURRENT_MODEL

class IntakeState(TypedDict):
    complaint_data: Dict[str, Any]
    completeness_score: float
    missing_fields: List[Dict[str, Any]]
    clarifying_questions: List[str]
    risk_level: str
    severity: str
    priority: str
    regulatory_reportable: bool
    regulatory_reason: str
    ai_summary: str
    key_symptoms: List[str]
    execution_logs: List[Dict[str, Any]]

def node_evaluate_completeness(state: IntakeState) -> Dict[str, Any]:
    start_time = time.time()
    data = state["complaint_data"]
    
    prompt = f"""
    Analyze the following customer complaint for completeness:
    Title: {data.get('title')}
    Category: {data.get('product_category')}
    Product Name: {data.get('product_name')}
    Batch Number: {data.get('batch_number', 'NOT PROVIDED')}
    Incident Date: {data.get('incident_date', 'NOT PROVIDED')}
    Customer Name: {data.get('customer_name', 'NOT PROVIDED')}
    Customer Email: {data.get('customer_email', 'NOT PROVIDED')}
    Description: {data.get('description')}

    Return JSON with fields:
    - completeness_score (float 0.0 to 100.0)
    - missing_fields (list of objects with 'field', 'reason', 'importance')
    - clarifying_questions (list of strings to ask the user)
    """
    
    response = call_groq_llm(prompt, system_message="You are a Quality Complaint Completeness Audit AI. Respond in strict JSON.")
    
    try:
        res_json = json.loads(response)
        comp_score = float(res_json.get("completeness_score", 70.0))
        missing = res_json.get("missing_fields", [])
        questions = res_json.get("clarifying_questions", [])
    except Exception:
        # Fallback calculation if parsing fails
        missing = []
        score = 100.0
        if not data.get('batch_number'):
            missing.append({"field": "batch_number", "reason": "Manufacturing batch/lot number required for containment.", "importance": "High"})
            score -= 15.0
        if not data.get('incident_date'):
            missing.append({"field": "incident_date", "reason": "Date of occurrence helps pinpoint environmental logs.", "importance": "Medium"})
            score -= 10.0
        if not data.get('customer_email'):
            missing.append({"field": "customer_email", "reason": "Contact email missing for follow-up notifications.", "importance": "Low"})
            score -= 5.0
        comp_score = max(score, 40.0)
        questions = [f"Could you provide the missing {m['field']}?" for m in missing]

    elapsed = round((time.time() - start_time) * 1000, 2)
    log_entry = {
        "workflow_name": "IntakeGraph",
        "node_name": "evaluate_completeness",
        "execution_time_ms": elapsed,
        "model_used": CURRENT_MODEL,
        "output_summary": f"Completeness Score: {comp_score}%, Missing fields count: {len(missing)}"
    }
    
    logs = list(state.get("execution_logs", []))
    logs.append(log_entry)

    return {
        "completeness_score": comp_score,
        "missing_fields": missing,
        "clarifying_questions": questions,
        "execution_logs": logs
    }

def node_classify_risk(state: IntakeState) -> Dict[str, Any]:
    start_time = time.time()
    data = state["complaint_data"]
    
    prompt = f"""
    Classify the safety, operational, and regulatory risk for this complaint:
    Product: {data.get('product_name')} ({data.get('product_category')})
    Title: {data.get('title')}
    Description: {data.get('description')}

    Return JSON with:
    - risk_level ("Critical", "High", "Medium", "Low")
    - severity ("Critical", "Major", "Minor", "Cosmetic")
    - priority ("P1 - Urgent", "P2 - High", "P3 - Normal", "P4 - Low")
    - regulatory_reportable (boolean)
    - regulatory_reason (string explaining why it triggers regulatory notice like FDA 21 CFR 803 or ISO 13485)
    """

    response = call_groq_llm(prompt, system_message="You are a Regulatory & Safety Risk Intelligence AI. Respond in strict JSON.")
    
    try:
        res_json = json.loads(response)
        risk = res_json.get("risk_level", "Medium")
        severity = res_json.get("severity", "Major")
        priority = res_json.get("priority", "P2 - High")
        reg_reportable = bool(res_json.get("regulatory_reportable", False))
        reg_reason = res_json.get("regulatory_reason", "")
    except Exception:
        desc_lower = (data.get('description', '') + ' ' + data.get('title', '')).lower()
        is_crit = any(w in desc_lower for w in ["fire", "smoke", "shock", "explosion", "injury", "bleeding", "hazard"])
        risk = "Critical" if is_crit else ("High" if "burn" in desc_lower or "crack" in desc_lower else "Medium")
        severity = "Critical" if is_crit else "Major"
        priority = "P1 - Urgent" if is_crit else "P2 - High"
        reg_reportable = is_crit
        reg_reason = "Safety hazard flag detected in complaint description." if is_crit else "No immediate regulatory reporting threshold breached."

    elapsed = round((time.time() - start_time) * 1000, 2)
    log_entry = {
        "workflow_name": "IntakeGraph",
        "node_name": "classify_risk",
        "execution_time_ms": elapsed,
        "model_used": CURRENT_MODEL,
        "output_summary": f"Risk Level: {risk}, Regulatory Reportable: {reg_reportable}"
    }

    logs = list(state.get("execution_logs", []))
    logs.append(log_entry)

    return {
        "risk_level": risk,
        "severity": severity,
        "priority": priority,
        "regulatory_reportable": reg_reportable,
        "regulatory_reason": reg_reason,
        "execution_logs": logs
    }

def node_generate_summary(state: IntakeState) -> Dict[str, Any]:
    start_time = time.time()
    data = state["complaint_data"]

    prompt = f"""
    Summarize this complaint:
    Product: {data.get('product_name')}
    Title: {data.get('title')}
    Description: {data.get('description')}

    Return JSON with:
    - ai_summary (2-3 concise sentences)
    - key_symptoms (list of key symptom terms)
    """

    response = call_groq_llm(prompt, system_message="You are a Quality Engineering Summarization AI. Respond in strict JSON.")

    try:
        res_json = json.loads(response)
        summary = res_json.get("ai_summary", "")
        symptoms = res_json.get("key_symptoms", [])
    except Exception:
        summary = f"Customer reported issue with {data.get('product_name')}: {data.get('title')}. Investigation recommended."
        symptoms = ["Functional defect", "Performance anomaly"]

    elapsed = round((time.time() - start_time) * 1000, 2)
    log_entry = {
        "workflow_name": "IntakeGraph",
        "node_name": "generate_summary",
        "execution_time_ms": elapsed,
        "model_used": CURRENT_MODEL,
        "output_summary": f"Summary generated ({len(summary)} chars), {len(symptoms)} symptoms extracted"
    }

    logs = list(state.get("execution_logs", []))
    logs.append(log_entry)

    return {
        "ai_summary": summary,
        "key_symptoms": symptoms,
        "execution_logs": logs
    }

def build_intake_graph():
    builder = StateGraph(IntakeState)
    builder.add_node("evaluate_completeness", node_evaluate_completeness)
    builder.add_node("classify_risk", node_classify_risk)
    builder.add_node("generate_summary", node_generate_summary)

    builder.set_entry_point("evaluate_completeness")
    builder.add_edge("evaluate_completeness", "classify_risk")
    builder.add_edge("classify_risk", "generate_summary")
    builder.add_edge("generate_summary", END)

    return builder.compile()

intake_graph = build_intake_graph()
