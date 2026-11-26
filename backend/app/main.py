import uvicorn
from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional

from app.config import settings
from app.database import PRODUCTS, CUSTOMERS, USERS, save_users
from app.models.schemas import (
    RecommendationRequest, RecommendationResponse,
    ForecastRequest, ForecastResponse,
    PricingCalculationRequest, PricingCalculationResponse,
    CheckoutFrameRequest, CheckoutResponse,
    ChatbotRequest, ChatbotResponse,
    SentimentRequest, SentimentResponse,
    TransactionRequest, FraudDetectionResponse,
    RegisterRequest, LoginRequest
)
from app.services.recommendation import generate_recommendation_payload
from app.services.forecasting import compute_sarima_forecast
from app.services.pricing import calculate_optimal_price
from app.services.checkout import process_checkout_frame
from app.services.chatbot import parse_chatbot_intent
from app.services.sentiment import analyze_review_sentiment
from app.services.fraud import analyze_transaction_risk
from app.services.auth import (
    hash_password, verify_password,
    create_access_token, verify_access_token
)

# Authentication Dependency Injection
security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload

def check_role(allowed_roles: List[str], current_user: dict):
    username = current_user.get("username")
    user = USERS.get(username)
    if not user or user.get("role") not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Insufficient permissions for this operational feature"
        )
    return user



# Initialize FastAPI with metadata
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Enterprise API orchestrating RetailAI-360 models and analytics dashboard"
)

# Enable CORS for frontend cross-origin sharing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow access from all domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core general resource endpoints
@app.get("/api/health", tags=["System"])
def health_check():
    return {"status": "healthy", "service": settings.PROJECT_NAME, "version": settings.VERSION}
# =====================================================
# MODULE: Seller Authentication & Onboarding
# =====================================================

@app.post("/api/auth/register", tags=["Authentication"])
def register_seller(req: RegisterRequest):
    username_lower = req.username.strip().lower()
    if not username_lower:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username cannot be empty"
        )
        
    if username_lower in USERS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username is already registered under a seller profile"
        )
        
    new_user = {
        "username": username_lower,
        "password_hash": hash_password(req.password),
        "name": req.name,
        "email": req.email,
        "role": req.role or "Staff"
    }
    
    USERS[username_lower] = new_user
    save_users(USERS)
    
    access_token = create_access_token({"username": username_lower})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "username": new_user["username"],
            "name": new_user["name"],
            "email": new_user["email"],
            "role": new_user["role"]
        }
    }

@app.post("/api/auth/login", tags=["Authentication"])
def login_seller(req: LoginRequest):
    username_lower = req.username.strip().lower()
    user = USERS.get(username_lower)
    
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid seller credentials. Please verify username and password."
        )
        
    access_token = create_access_token({"username": username_lower})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "username": user["username"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }

@app.get("/api/auth/me", tags=["Authentication"])
def get_me(current_user: dict = Depends(get_current_user)):
    username = current_user.get("username")
    user = USERS.get(username)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Seller profile not found"
        )
    return {
        "username": user["username"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }

@app.get("/api/products", tags=["Catalog"])
def get_products(q: Optional[str] = None, limit: int = 50, current_user: dict = Depends(get_current_user)):
    if not q:
        return PRODUCTS[:limit]
    
    # Try ID lookup first
    if q.isdigit():
        prod_id = int(q)
        matches = [p for p in PRODUCTS if p["id"] == prod_id]
        if matches:
            return matches

    q_lower = q.lower()
    matches = []
    for p in PRODUCTS:
        if q_lower in p["name"].lower() or q_lower in p["category"].lower() or q_lower in p["description"].lower():
            matches.append(p)
            if len(matches) >= limit:
                break
    return matches

@app.get("/api/customers", tags=["Profiles"])
def get_customers(q: Optional[str] = None, limit: int = 50, current_user: dict = Depends(get_current_user)):
    check_role(["Admin", "Manager"], current_user)
    if not q:
        return CUSTOMERS[:limit]

    # Try ID lookup first
    if q.isdigit():
        cust_id = int(q)
        matches = [c for c in CUSTOMERS if c["id"] == cust_id]
        if matches:
            return matches

    q_lower = q.lower()
    matches = []
    for c in CUSTOMERS:
        if q_lower in c["name"].lower() or q_lower in c["email"].lower():
            matches.append(c)
            if len(matches) >= limit:
                break
    return matches

# Module 1: AI Recommendation System
@app.post("/api/recommend", response_model=RecommendationResponse, tags=["Module 1: Recommendations"])
def recommend_products(req: RecommendationRequest, current_user: dict = Depends(get_current_user)):
    check_role(["Admin", "Manager"], current_user)
    try:
        return generate_recommendation_payload(req.customer_id, req.recent_browsing)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Recommendation engine error: {str(e)}"
        )

# Module 2: Demand Forecasting
@app.post("/api/forecast", response_model=ForecastResponse, tags=["Module 2: Forecasting"])
def forecast_demand(req: ForecastRequest, current_user: dict = Depends(get_current_user)):
    check_role(["Admin", "Manager"], current_user)
    try:
        return compute_sarima_forecast(req.product_id, req.days_to_forecast, req.seasonal_event)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ARIMA forecasting model failure: {str(e)}"
        )

# Module 3: Dynamic Pricing Engine
@app.post("/api/pricing/calculate", response_model=PricingCalculationResponse, tags=["Module 3: Dynamic Pricing"])
def calculate_dynamic_price(req: PricingCalculationRequest, current_user: dict = Depends(get_current_user)):
    check_role(["Admin", "Manager"], current_user)
    try:
        return calculate_optimal_price(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Pricing engine calculation failure: {str(e)}"
        )

# Module 4: Smart CV Checkout
@app.post("/api/checkout/detect", response_model=CheckoutResponse, tags=["Module 4: Computer Vision"])
def cv_checkout(req: CheckoutFrameRequest, current_user: dict = Depends(get_current_user)):
    try:
        res = process_checkout_frame(req.image_base64)
        if "error" in res:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=res["error"]
            )
        return res
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CV frame processing failure: {str(e)}"
        )

# Module 5: AI Chatbot & Voice Assistant
@app.post("/api/chatbot/query", response_model=ChatbotResponse, tags=["Module 5: Chatbot Assistant"])
def chatbot_query(req: ChatbotRequest, current_user: dict = Depends(get_current_user)):
    try:
        return parse_chatbot_intent(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"NLP dialog processing failure: {str(e)}"
        )

# Module 6: Sentiment Analysis & Fake Reviews
@app.post("/api/sentiment/analyze", response_model=SentimentResponse, tags=["Module 6: Review Sentiment"])
def analyze_review(req: SentimentRequest, current_user: dict = Depends(get_current_user)):
    check_role(["Admin", "Manager"], current_user)
    try:
        return analyze_review_sentiment(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sentiment parser analysis failure: {str(e)}"
        )

# Extra: Fraud & Risk Detection
@app.post("/api/fraud/verify", response_model=FraudDetectionResponse, tags=["Extra: Fraud Detection"])
def verify_transaction(req: TransactionRequest, current_user: dict = Depends(get_current_user)):
    check_role(["Admin"], current_user)
    try:
        return analyze_transaction_risk(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Fraud engine scoring failure: {str(e)}"
        )


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
