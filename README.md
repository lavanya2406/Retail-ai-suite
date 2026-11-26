# RetailAI-360: Enterprise AI Retail Management Suite

RetailAI-360 is a comprehensive, enterprise-grade retail intelligence dashboard designed to optimize customer experiences, automate conveyor-belt inventories, and dynamic pricing metrics. It orchestrates six advanced AI pipelines into a unified control room.

---

## ⚡ Key Intelligence Modules & Tech

1. **AI Recommendation System**: Collaborative User filtering + Cosine similarity Content vector clustering mapping customer purchase history and browsing logs. *(Python, Scikit-learn, TensorFlow MLP structure)*
2. **Demand Forecasting & Inventory**: ARIMA/SARIMA time-series projection model including safety stocks math and stockout triggers. *(Statsmodels, PyTorch LSTM blueprint)*
3. **Dynamic Pricing Engine**: Automated reactive margin calculator optimizing pricing models in real-time based on competitor catalogs, stock scarcity, consumer demand spikes, and holiday promotions.
4. **Computer Vision Smart Checkout**: Browser-webcam and preloaded conveyor canvas capturing frames to decoders, drawing YOLOv8 glowing annotation reticles and corners via OpenCV. *(OpenCV, YOLOv8 CNN blueprint)*
5. **AI Voice Chatbot & Assistant**: Dynamic natural language shopping dialogue processor supporting browser Web SpeechRecognition inputs, SpeechSynthesis spoken feedback, and structured tracker renders. *(FastAPI NLP parser, SpeechRecognition / Synthesis APIs)*
6. **Sentiment & Authenticity Audit**: Text-analysis engine scoring aspects (Quality, Price, Shipping) and applying stylometric analysis to catch fake review spammers. *(Transformers/BERT structures, Scikit-learn fallback classifiers)*
7. **AI Transaction Fraud Monitoring**: Built-in payment-channel verification check tracking velocity loops and geographic mismatched billing regions to auto-block bot hijackers.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[React+Tailwind CSS Premium Frontend] -->|Web Speech / Canvas Webcams| B[FastAPI Backend Port 8000]
    B --> C1[Recommendation Cosine Engine]
    B --> C2[ARIMA / SARIMAX Forecasting]
    B --> C3[Elasticity Pricing Calculator]
    B --> C4[OpenCV YOLO Bbox Annotator]
    B --> C5[NLP Dialog & Tracking Parser]
    B --> C6[BERT Stylometric Review Auditor]
    B --> C7[Velocity Transaction Fraud Check]
    B --> D[(In-Memory Seeded DB / SQL Blueprints)]
```

---

## 🚀 Rapid Local Setup

### Mode A: Multi-Container Docker Compose (Recommended)
Verify you have Docker installed, then spin up the entire unified suite with a single command from the project root:
```bash
docker-compose up --build
```
* **Frontend Dashboard**: Open [http://localhost:3000](http://localhost:3000)
* **FastAPI Swagger Spec**: Open [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Mode B: Native Production Setup

#### 1. Start FastAPI Backend
Ensure Python 3.10+ is loaded, navigate to `backend/` and run:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app/main.py
```
Backend will start on [http://localhost:8000](http://localhost:8000).

#### 2. Start Vite-React Frontend
Ensure Node.js 18+ is loaded, navigate to `frontend/` and run:
```bash
cd frontend
npm install
npm run dev
```
Frontend will compile and start on [http://localhost:3000](http://localhost:3000).

---

## ☁️ Production Deployment on AWS Fargate (ECS)

Deploy this multi-container application securely inside AWS VPC using **AWS Elastic Container Service (ECS)** and **AWS Fargate**:

### 1. Build and Push Container Images to AWS ECR
Create ECR repositories in your AWS console (`retail-ai-backend` and `retail-ai-frontend`), authenticate your local CLI, and push:
```bash
# Authenticate ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Tag & Push Backend
docker build -t retail-ai-backend ./backend
docker tag retail-ai-backend:latest YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/retail-ai-backend:latest
docker push YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/retail-ai-backend:latest

# Tag & Push Frontend
docker build -t retail-ai-frontend ./frontend
docker tag retail-ai-frontend:latest YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/retail-ai-frontend:latest
docker push YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/retail-ai-frontend:latest
```

### 2. Register ECS Fargate Task Definition
Use the pre-coded task blueprint in `deployment/aws-ecs-task.json`:
```bash
aws ecs register-task-definition --cli-input-json file://deployment/aws-ecs-task.json --region us-east-1
```

### 3. Launch the ECS Cluster Service
Create an ECS cluster (`retail-ai-cluster`) and launch the service within your secure VPC public subnets, mapping port 3000 to an **AWS Application Load Balancer (ALB)** for public traffic:
```bash
aws ecs create-service \
    --cluster retail-ai-cluster \
    --service-name retail-ai-service \
    --task-definition retail-ai-suite:1 \
    --desired-count 2 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[subnet-12345,subnet-67890],securityGroups=[sg-abc1234],assignPublicIp=ENABLED}" \
    --region us-east-1
```
*Your enterprise suite is now auto-scalable and highly available under secure AWS load balancers!*
