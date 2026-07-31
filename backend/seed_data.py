import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models import Complaint, DuplicateGroup, CAPA, AgentExecutionLog

def seed_sample_data(db: Session):
    # Check if complaints exist
    if db.query(Complaint).first():
        return

    now = datetime.utcnow()
    
    sample_complaints = [
        {
            "ticket_id": "CMP-2026-001",
            "title": "Thermal Runaway Anomaly During Fast Charging Cycle",
            "description": "Customer reported battery temperature exceeding 72°C during standard 45W fast charging mode, causing device thermal throttling and casing discoloration on unit.",
            "customer_name": "Elena Rostova",
            "customer_email": "elena.r@techcorp.com",
            "product_category": "Consumer Electronics",
            "product_name": "PowerPro Max Smartphone 15",
            "batch_number": "BATCH-2026-X89",
            "incident_date": "2026-07-22",
            "status": "Root Cause Identified",
            "priority": "P1 - Urgent",
            "severity": "Critical",
            "completeness_score": 95.0,
            "missing_fields_json": json.dumps([]),
            "risk_level": "Critical",
            "regulatory_reportable": True,
            "regulatory_reason": "Thermal battery anomaly exceeds consumer electronics safety threshold; potential fire hazard requirement notification under CPSC guidelines.",
            "ai_summary": "Device experienced severe thermal buildup during 45W charging. Casing reached 72°C with surface discoloration. High safety containment priority.",
            "key_symptoms_json": json.dumps(["Thermal runaway", "Battery overheating", "Casing discoloration", "Fast charging malfunction"]),
            "root_cause": "Intracell separator membrane breakdown caused by localized dendrite growth during high-current charging profile.",
            "root_cause_confidence": 0.92,
            "root_cause_5whys_json": json.dumps([
                {"why": "Why did the device overheat?", "answer": "Battery cell internal resistance spiked above 450mΩ during fast charging."},
                {"why": "Why did resistance spike?", "answer": "Localized micro-short circuit developed inside cathode layer."},
                {"why": "Why did micro-short develop?", "answer": "Lithium dendrites pierced polymer separator membrane."},
                {"why": "Why did dendrites pierce membrane?", "answer": "Separator membrane thickness tolerance was reduced by 15% in Batch X89 supplier batch."},
                {"why": "Why was thinner separator accepted?", "answer": "Supplier material specification change bypass check in incoming QA."}
            ]),
            "created_at": now - timedelta(days=5)
        },
        {
            "ticket_id": "CMP-2026-002",
            "title": "Battery Overheating and Housing Warping on Charging Stand",
            "description": "Unit became extremely hot to touch (approx 70°C) while connected to OEM charger. Battery expanded slightly, causing back panel to warp.",
            "customer_name": "Marcus Vance",
            "customer_email": "m.vance@innovate.org",
            "product_category": "Consumer Electronics",
            "product_name": "PowerPro Max Smartphone 15",
            "batch_number": "BATCH-2026-X89",
            "incident_date": "2026-07-24",
            "status": "Under Investigation",
            "priority": "P1 - Urgent",
            "severity": "Critical",
            "completeness_score": 90.0,
            "missing_fields_json": json.dumps([]),
            "risk_level": "Critical",
            "regulatory_reportable": True,
            "regulatory_reason": "Matches active thermal incident cluster on Batch X89.",
            "ai_summary": "Second report of battery thermal expansion and housing warping during charging on Batch X89.",
            "key_symptoms_json": json.dumps(["Battery swelling", "Overheating", "Housing deformation"]),
            "root_cause": "Suspected identical separator membrane defect in Batch BATCH-2026-X89.",
            "root_cause_confidence": 0.88,
            "root_cause_5whys_json": json.dumps([]),
            "created_at": now - timedelta(days=3)
        },
        {
            "ticket_id": "CMP-2026-003",
            "title": "Infusion Pump Pressure Alarm False Positive During Saline Delivery",
            "description": "Infusion pump stopped flow and raised occlusion alarm despite unobstructed IV catheter line. Occurred twice in ICU Ward 4 during 50ml/hr delivery.",
            "customer_name": "Dr. Sarah Lin",
            "customer_email": "slin@stjude-health.org",
            "product_category": "Medical Devices",
            "product_name": "CareFlow IV Infusion System 500",
            "batch_number": "MED-2026-044",
            "incident_date": "2026-07-25",
            "status": "CAPA Pending",
            "priority": "P2 - High",
            "severity": "Major",
            "completeness_score": 85.0,
            "missing_fields_json": json.dumps([
                {"field": "firmware_version", "reason": "Firmware revision missing; helps verify software filtering patch level.", "importance": "Medium"}
            ]),
            "risk_level": "High",
            "regulatory_reportable": True,
            "regulatory_reason": "Medical device occlusion false alarm caused interruption to critical fluid delivery (FDA 21 CFR 803 MDR criteria).",
            "ai_summary": "ICU infusion pump triggered intermittent occlusion alarms with clear lines. Caused minor therapy delay.",
            "key_symptoms_json": json.dumps(["Occlusion false alarm", "Flow interruption", "Pressure sensor drift"]),
            "root_cause": "Piezoelectric pressure sensor baseline voltage drift due to moisture ingress through degraded rubber silicone gasket seal.",
            "root_cause_confidence": 0.91,
            "root_cause_5whys_json": json.dumps([
                {"why": "Why did the alarm trigger?", "answer": "Pressure sensor reading exceeded 15 psi occlusion threshold."},
                {"why": "Why was reading high?", "answer": "Sensor piezoelectric output voltage drifted baseline by +120mV."},
                {"why": "Why did baseline voltage drift?", "answer": "Trace moisture penetrated internal sensor cavity."},
                {"why": "Why did moisture penetrate?", "answer": "Silicone gasket seal compression set degraded under automated cleaning protocol."},
                {"why": "Why did gasket degrade?", "answer": "Cleaning disinfectant chemical compatibility was not validated for gasket elastomer."}
            ]),
            "created_at": now - timedelta(days=2)
        },
        {
            "ticket_id": "CMP-2026-004",
            "title": "Sterility Packaging Seal Micro-Void in Surgical Pack",
            "description": "Operating room nurse noticed 1mm unsealed gap along the heat-sealed edge of Tyvek pouch containing sterile laparoscopic forceps prior to surgical prep.",
            "customer_name": "Nurse Janet Miller",
            "customer_email": "j.miller@cityhospital.com",
            "product_category": "Medical Devices",
            "product_name": "SurgiSterile Laparoscopic Pack",
            "batch_number": "ST-2026-902",
            "incident_date": "2026-07-27",
            "status": "New",
            "priority": "P2 - High",
            "severity": "Major",
            "completeness_score": 100.0,
            "missing_fields_json": json.dumps([]),
            "risk_level": "High",
            "regulatory_reportable": True,
            "regulatory_reason": "Breach of sterile barrier requirement prior to surgical procedure.",
            "ai_summary": "Sterility barrier defect found before surgical use. Heat seal micro-void present on Tyvek pouch.",
            "key_symptoms_json": json.dumps(["Sterile barrier breach", "Seal void", "Packaging defect"]),
            "root_cause": "",
            "root_cause_confidence": 0.0,
            "root_cause_5whys_json": json.dumps([]),
            "created_at": now - timedelta(days=1)
        },
        {
            "ticket_id": "CMP-2026-005",
            "title": "Label Peeling and Faded Barcode on Tablet Blister Pack",
            "description": "Outer carton lot number label peeling off during transit and 2D matrix barcode scanning failure on automated pharmacy dispensing machine.",
            "customer_name": "PharmDist Logistics",
            "customer_email": "support@pharmdist.com",
            "product_category": "Pharmaceuticals",
            "product_name": "CardioGuard 10mg Tablets",
            "batch_number": "PH-2026-112",
            "incident_date": "2026-07-28",
            "status": "Resolved",
            "priority": "P3 - Normal",
            "severity": "Minor",
            "completeness_score": 75.0,
            "missing_fields_json": json.dumps([
                {"field": "humidity_storage_log", "reason": "Storage environment temperature/humidity log requested.", "importance": "Low"}
            ]),
            "risk_level": "Low",
            "regulatory_reportable": False,
            "regulatory_reason": "Cosmetic packaging and scanning defect; drug product integrity unaffected.",
            "ai_summary": "Barcode print opacity below scanner readability threshold on carton label batch PH-2026-112.",
            "key_symptoms_json": json.dumps(["Barcode scan failure", "Label adhesion issue", "Print fading"]),
            "root_cause": "Low thermal transfer ribbon ink density combined with insufficient adhesive coat weight during label application.",
            "root_cause_confidence": 0.85,
            "root_cause_5whys_json": json.dumps([]),
            "created_at": now - timedelta(hours=18)
        }
    ]

    c_objs = []
    for comp in sample_complaints:
        obj = Complaint(**comp)
        db.add(obj)
        c_objs.append(obj)
    
    db.commit()
    for obj in c_objs:
        db.refresh(obj)

    # Seed Duplicate Group
    # CMP-2026-002 is duplicate of CMP-2026-001
    dup = DuplicateGroup(
        complaint_id=c_objs[1].id,
        duplicate_of_id=c_objs[0].id,
        similarity_score=0.94,
        reasoning="Identical product 'PowerPro Max Smartphone 15' and matching Batch #BATCH-2026-X89 exhibiting thermal runaway failure pattern during fast charging."
    )
    db.add(dup)

    # Seed CAPAs
    capa1 = CAPA(
        complaint_id=c_objs[0].id,
        capa_code="CAPA-2026-101",
        title="Supplier Quality Audit & Containment for Battery Separator Lot X89",
        capa_type="Corrective",
        action_description="1. Issue immediate global quarantine hold for all unsold PowerPro Max units containing Battery Batch X89.\n2. Dispatch Supplier Quality Engineering team to cell manufacturer facility for on-site audit of separator membrane slitting line.\n3. Implement 100% X-ray CT inspection of incoming cell inventory.",
        owner="Global Quality Assurance & Supply Chain",
        target_date="2026-08-20",
        status="In Progress",
        effectiveness_criteria="Zero thermal anomalies detected in 5,000 unit stress-test sampling under accelerated thermal aging protocol.",
        ai_generated=True
    )
    capa2 = CAPA(
        complaint_id=c_objs[2].id,
        capa_code="CAPA-2026-102",
        title="CareFlow IV Infusion Pressure Sensor Gasket Elastomer Upgrade",
        capa_type="Preventive",
        action_description="1. Qualify medical-grade Fluorosilicone (FVMQ) gasket material to replace standard silicone.\n2. Release updated Cleaning & Disinfection Validation Matrix in Service Manual v4.2.\n3. Issue Field Service Advisory for ICU infusion pump recalibration during annual PM.",
        owner="Medical Device Sustaining R&D",
        target_date="2026-09-15",
        status="Proposed",
        effectiveness_criteria="3,000 hour continuous exposure test under hospital-grade disinfectants with <1% baseline voltage drift across pressure sensors.",
        ai_generated=True
    )
    db.add(capa1)
    db.add(capa2)

    # Seed Agent Traces
    logs = [
        AgentExecutionLog(
            complaint_id=c_objs[0].id,
            workflow_name="IntakeGraph",
            node_name="evaluate_completeness",
            status="Success",
            input_state=json.dumps({"ticket_id": "CMP-2026-001"}),
            output_state=json.dumps({"completeness_score": 95.0, "missing_fields": []}),
            execution_time_ms=340.5,
            model_used="gemma2-9b-it"
        ),
        AgentExecutionLog(
            complaint_id=c_objs[0].id,
            workflow_name="IntakeGraph",
            node_name="classify_risk",
            status="Success",
            input_state=json.dumps({"title": "Thermal Runaway Anomaly"}),
            output_state=json.dumps({"risk_level": "Critical", "regulatory_reportable": True}),
            execution_time_ms=412.0,
            model_used="gemma2-9b-it"
        ),
        AgentExecutionLog(
            complaint_id=c_objs[0].id,
            workflow_name="InvestigationGraph",
            node_name="generate_5whys",
            status="Success",
            input_state=json.dumps({"product": "PowerPro Max Smartphone 15"}),
            output_state=json.dumps({"confidence": 0.92, "root_cause": "Intracell separator membrane breakdown"}),
            execution_time_ms=580.2,
            model_used="llama-3.3-70b-versatile"
        )
    ]
    for log in logs:
        db.add(log)

    db.commit()
