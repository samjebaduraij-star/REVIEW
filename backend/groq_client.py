import os
import json
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

CURRENT_GROQ_KEY = os.getenv("GROQ_API_KEY", "")
CURRENT_MODEL = os.getenv("DEFAULT_MODEL", "gemma2-9b-it")

def update_groq_settings(api_key: Optional[str] = None, model_name: Optional[str] = None):
    global CURRENT_GROQ_KEY, CURRENT_MODEL
    if api_key is not None:
        CURRENT_GROQ_KEY = api_key.strip()
    if model_name is not None and model_name in ["gemma2-9b-it", "llama-3.3-70b-versatile"]:
        CURRENT_MODEL = model_name

def get_groq_settings() -> Dict[str, Any]:
    has_key = bool(CURRENT_GROQ_KEY)
    masked_key = f"{CURRENT_GROQ_KEY[:4]}...{CURRENT_GROQ_KEY[-4:]}" if len(CURRENT_GROQ_KEY) > 8 else ("Configured" if has_key else "Not Configured (Demo Mode Active)")
    return {
        "has_key": has_key,
        "masked_key": masked_key,
        "current_model": CURRENT_MODEL,
        "available_models": ["gemma2-9b-it", "llama-3.3-70b-versatile"]
    }

def call_groq_llm(prompt: str, system_message: str = "You are an expert Quality Assurance & Regulatory Intelligence AI for customer complaints.", model: Optional[str] = None) -> str:
    model_to_use = model or CURRENT_MODEL
    api_key = CURRENT_GROQ_KEY

    if api_key:
        try:
            import httpx
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": model_to_use,
                "messages": [
                    {"role": "system", "content": system_message},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.2,
                "max_tokens": 1500
            }
            response = httpx.post(url, headers=headers, json=payload, timeout=30.0)
            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"]
            else:
                logger.warning(f"Groq API returned status {response.status_code}: {response.text}")
        except Exception as e:
            logger.error(f"Error calling Groq API: {e}")

    return generate_mock_groq_response(prompt, system_message, model_to_use)

def generate_mock_groq_response(prompt: str, system_message: str, model: str) -> str:
    prompt_lower = prompt.lower()
    
    if "extract" in prompt_lower or "chat" in prompt_lower or "pharmacy" in prompt_lower or "tablet" in prompt_lower:
        # Detect pharmacy name
        source = "Apollo Pharmacy"
        if "apollo" in prompt_lower: source = "Apollo Pharmacy"
        elif "medplus" in prompt_lower: source = "MedPlus Pharmacy"
        elif "netmeds" in prompt_lower: source = "Netmeds Store"
        elif "pharmeasy" in prompt_lower: source = "PharmEasy Outlet"
        elif "hospital" in prompt_lower: source = "Hospital Retail Outlet"

        # Detect tablet
        tablet = "Paracetamol 650mg"
        strength = "650 mg"
        if "paracetamol" in prompt_lower:
            tablet = "Paracetamol 650mg"
            strength = "650 mg"
        elif "dolo" in prompt_lower:
            tablet = "Dolo 650"
            strength = "650 mg"
        elif "pan 40" in prompt_lower or "pantoprazole" in prompt_lower:
            tablet = "Pan 40 (Pantoprazole)"
            strength = "40 mg"
        elif "amoxicillin" in prompt_lower:
            tablet = "Amoxicillin 500mg"
            strength = "500 mg"
        elif "combiflam" in prompt_lower:
            tablet = "Combiflam"
            strength = "400mg/325mg"

        # Suitability & Risk Analysis
        is_pediatric = any(w in prompt_lower for w in ["child", "kid", "son", "daughter", "year old", "yr", "8 year", "10 year", "5 year"])
        is_high_dose = any(w in prompt_lower for w in ["2 tablet", "3 tablet", "overdose", "double", "pain", "stomach", "acidity"])
        
        if is_pediatric:
            dose_age = "Pediatric (6-12 yrs): 250mg to 325mg per dose. Adult 650mg tablet is excessive for young children."
            suitability = "Caution / Medical Supervision Required"
            risks = "Risk of liver strain or nausea if full adult strength (650mg) is administered to children."
            rec_dose = "Give 1/2 tablet (approx 325mg) or switch to pediatric syrup suspension."
            timing = "Take strictly after food, with a minimum gap of 6 to 8 hours between doses."
            chat_reply = f"I've updated the form details for **{tablet}** purchased at **{source}**.\n\n⚠️ **Medical Caution**: For children, a full 650mg adult tablet is too high. I recommend half a tablet (325mg) or pediatric syrup after meals."
        elif is_high_dose:
            dose_age = "Adult (18-65 yrs): Maximum 3000mg per day (max 4 tablets of 650mg in 24 hours)."
            suitability = "Caution Required - Reduce Single Dose"
            risks = "Gastric irritation, acidity, and potential hepatic strain when taking multiple doses simultaneously."
            rec_dose = "Take 1 single tablet (650mg) per dose with plenty of water."
            timing = "Take after meals, morning and night, spaced at least 6 hours apart."
            chat_reply = f"Extracted details for **{tablet}** from **{source}**!\n\n💡 **Usage Recommendation**: Avoid taking multiple tablets at once. Take 1 tablet after food every 6 to 8 hours."
        else:
            dose_age = "Adults (18+ yrs): 1 tablet (500mg-650mg) every 6 to 8 hours as needed."
            suitability = "Safe to use as prescribed"
            risks = "Mild stomach discomfort if taken on an empty stomach; safe when taken with food."
            rec_dose = "1 tablet per dose (650mg)."
            timing = "Take after meals (morning and evening) for maximum 3 consecutive days."
            chat_reply = f"Parsed complaint for **{tablet}** from **{source}**! All sections auto-populated on the left."

        return json.dumps({
            "complaint_source": source,
            "product_name": tablet,
            "product_strength": strength,
            "batch_number": "APO-2026-778",
            "dose_for_age": dose_age,
            "suitability": suitability,
            "risk_of_taking": risks,
            "recommended_dose": rec_dose,
            "when_to_take": timing,
            "title": f"Quality & Dosage Query for {tablet} from {source}",
            "description": prompt,
            "severity": "Major" if (is_pediatric or is_high_dose) else "Minor",
            "priority": "P2 - High" if (is_pediatric or is_high_dose) else "P3 - Normal",
            "chat_reply": chat_reply
        })
    elif "completeness" in prompt_lower or "missing" in prompt_lower:
        return json.dumps({
            "completeness_score": 90.0,
            "missing_fields": [],
            "clarifying_questions": ["What exact date was the medication purchased?"]
        })
    elif "risk" in prompt_lower or "severity" in prompt_lower:
        return json.dumps({
            "risk_level": "Medium",
            "severity": "Major",
            "priority": "P2 - High",
            "regulatory_reportable": False,
            "regulatory_reason": "Pharmacovigilance adverse event monitor active."
        })
    else:
        return json.dumps({
            "ai_summary": "Extracted pharmaceutical complaint details successfully.",
            "key_symptoms": ["Dosage query", "Adverse effect"]
        })
