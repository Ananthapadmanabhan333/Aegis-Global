# Aegis Global
### AI-Powered Disaster Early Warning & Intelligent Response System

Aegis Global is a CTO-grade, cloud-native architecture for predicting, alerting, and mitigating natural disasters (floods & cyclones) using deep learning, multi-modal satellite data, and scalable infrastructure.

## Directory Structure Overview
```text
Aegis Global/
├── backend/                  
│   ├── Dockerfile
│   └── app/
│       ├── main.py            # FastAPI Entry Point (API Layer)
│       └── ai_models/
│           └── flood_lstm.py  # PyTorch LSTM network for Flood Prediction
├── infrastructure/
│   ├── docker-compose.yml     # Local orchestration for Microservices
│   └── terraform/
│       └── main.tf            # AWS IaC (EKS, RDS PostGIS, ElastiCache)
└── docs/
    ├── architecture.md        # Mermaid diagrams and core technical architecture
    ├── business.md            # Market positioning, revenue strategy, and competitive analysis
    └── demo-scenario.md       # A real-time walkthrough of the system processing a threat
```

## How to Run the Backend Locally

1. **Install Requirements (if running on host):**
   ```bash
   pip install fastapi uvicorn torch torchvision pydantic
   ```

2. **Start the API Server:**
   ```bash
   cd backend/app
   uvicorn main:app --reload --port 8000
   ```

3. **Explore the Docs:**
   Open `http://127.0.0.1:8000/docs` to test out the OpenAPI Swagger UI endpoints. Use the secret API header `X-Api-Key: DEMO_ENTERPRISE_KEY_2026`.

## To Build the Full Stack 
You can spin up the mock ecosystem using Docker:
```bash
cd infrastructure
docker-compose up --build -d
```
*(Requires Docker and 8GB+ RAM to run Kafka/Zookeeper/PostGIS concurrently).*

## Key Technical Achievements
- **Model Design:** Designed an LSTM time-series predictor to evaluate localized geographic grids.
- **Microservices:** Engineered a robust ingest-to-predict pipeline utilizing Kafka, PostgreSQL (PostGIS), and Redis caching.
- **Enterprise Ready:** Infrastructure-as-code definitions provided for massive scalability via AWS EKS and GPU-based Node Groups.

**See the `docs/` folder for absolute comprehensive architecture logic.**
