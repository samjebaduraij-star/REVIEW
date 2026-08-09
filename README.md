# 🏥 Enterprise AI-Powered Customer Complaint Management System

An intelligent, multi-agent Quality Assurance (QA) and Complaint Intake platform designed for the pharmaceutical and enterprise manufacturing sectors. Built with **FastAPI**, **React + Redux Toolkit**, **LangGraph**, **Groq LLM Acceleration**, and **Scikit-Learn**.

---

## 🌟 Key Features

### 1. 🤖 Intelligent Chatbot Intake & Details Extraction
- **Natural Language Intake**: Customer/pharmacist complaints can be ingested from simple chat messages or unstructured text.
- **Pharma-Specific Extraction**: Automatically extracts critical metadata:
  - **Pharmacy / Complaint Source** (e.g., *Apollo Pharmacy*, *MedPlus*)
  - **Product Name & Strength** (e.g., *Paracetamol 650mg*, *Dolo 650*)
  - **Batch / Lot Numbers** for manufacturing containment
  - **Dose for Age** guidelines
  - **Clinical Safety Risk & Suitability Assessment**
  - **Recommended Dosage & Administration Timing**
- **Completeness Auditing**: AI identifies missing critical fields and auto-generates clarifying follow-up questions.

### 2. ⚡ Multi-Agent LangGraph Workflows
Powered by structured LangGraph state graphs for automated decision-making:
- 📥 **Intake Graph Agent**: Assesses report completeness, assigns severity/priority, calculates risk scores, and flags regulatory compliance mandates.
- 🔬 **Investigation Graph Agent**: Conducts automated root-cause analysis (5 Whys methodology, Fishbone/Ishikawa diagrams), recommends laboratory testing protocols, and logs diagnostic trails.
- 🛡️ **CAPA Graph Agent**: Generates structured Corrective and Preventive Actions (CAPA), immediate containment strategies, implementation timelines, and effectiveness verification criteria.

### 3. 🔍 Smart Duplicate Complaint Detection
- Uses **Scikit-Learn TF-IDF vector similarity** and cosine distance algorithms to scan historical records.
- Automatically clusters duplicate or recurring batch issues, preventing duplicate investigation workflows and identifying systemic batch defects.

### 4. 🎛️ Groq LLM Acceleration & Runtime Configuration
- Supports ultra-fast inference via **Groq Cloud API** (e.g., `llama-3.3-70b-versatile`, `mixtral-8x7b`).
- Dynamic runtime model selection and API key management directly from the frontend settings panel.

### 5. 📊 Interactive Dashboard & Analytics
- Comprehensive overview of active complaints, CAPA lifecycle stages, risk metrics, and batch distribution.
- Real-time visibility into AI Agent Execution Logs.

---

## 🏗️ Architecture Overview

```
                          ┌──────────────────────────┐
                          │   React + Redux Frontend │
                          │   (Vite, Lucide Icons)   │
                          └─────────────┬────────────┘
                                        │ HTTP / REST API
                                        ▼
                          ┌──────────────────────────┐
                          │     FastAPI Backend      │
                          └─────────────┬────────────┘
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│ Scikit-Learn         │     │ LangGraph Sub-Agents │     │ Groq LLM Client      │
│ Vector Similarity    │     │ (Intake, Investigate,│     │ (Fast AI Inference)  │
│ Duplicate Detector   │     │  CAPA Workflows)     │     └──────────────────────┘
└──────────────────────┘     └──────────────────────┘
```

---

## 🛠️ Tech Stack

- **Backend**: Python 3.10+, FastAPI, SQLAlchemy, SQLite, Pydantic v2, LangGraph, LangChain Core, Groq SDK, Scikit-Learn, Uvicorn
- **Frontend**: React 18, Vite, Redux Toolkit, Lucide React, Modern CSS & Responsive Layouts
- **Database**: SQLite (`backend/complaints.db`)

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: 18+ and `npm`
- **Groq API Key**: Optional, but recommended for live LLM response execution (get one at [Groq Console](https://console.groq.com/)).

---

### 1. Backend Setup

Navigate to the `backend` folder:
```bash
cd backend
```

Create a virtual environment & activate it:
```bash
# macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Windows (Command Prompt)
venv\Scripts\activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up environment variables (optional):
Create a `.env` file inside `backend/`:
```env
GROQ_API_KEY=your_groq_api_key_here
```

Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```
The API server will start at `http://localhost:8000`. API Swagger Docs available at `http://localhost:8000/docs`.

---

### 2. Frontend Setup

Navigate to the `frontend` folder:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The application UI will open at `http://localhost:5173`.

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status and current LLM model configuration |
| `POST` | `/api/settings` | Update Groq API Key and select model at runtime |
| `POST` | `/api/complaints/extract-from-chat` | Chatbot extraction for pharma complaints & safety guidelines |
| `POST` | `/api/complaints/check-draft` | Scans draft complaints for duplicates & completeness before submission |
| `POST` | `/api/complaints/` | Ingests new complaint and initiates LangGraph Intake Agent |
| `POST` | `/api/complaints/{id}/investigate` | Triggers AI Investigation Graph Agent (5 Whys / Root Cause) |
| `POST` | `/api/complaints/{id}/capa` | Triggers AI CAPA Graph Agent to generate corrective actions |
| `GET` | `/api/analytics` | Returns aggregated metrics, severity breakdown, and trends |

---

## 📜 License

This project is licensed under the MIT License.
