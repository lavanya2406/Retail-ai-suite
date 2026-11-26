from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

# Recommendation Schemas
class RecommendationRequest(BaseModel):
    customer_id: int
    recent_browsing: Optional[List[str]] = []

class ProductRecommendation(BaseModel):
    product_id: int
    name: str
    category: str
    price: float
    score: float
    reason: str
    image_url: Optional[str] = None

class RecommendationResponse(BaseModel):
    customer_id: int
    profile_summary: str
    recommendations: List[ProductRecommendation]

# Demand Forecasting Schemas
class ForecastRequest(BaseModel):
    product_id: int
    days_to_forecast: int = Field(default=30, ge=7, le=90)
    seasonal_event: Optional[str] = "None" # e.g. "Black Friday", "Summer Sale", "None"

class SalesDataPoint(BaseModel):
    date: str
    sales: float

class ForecastResponse(BaseModel):
    product_id: int
    product_name: str
    historical_sales: List[SalesDataPoint]
    forecasted_sales: List[SalesDataPoint]
    confidence_lower: List[SalesDataPoint]
    confidence_upper: List[SalesDataPoint]
    recommended_restock_qty: int
    stockout_risk_score: float # 0.0 to 1.0
    demand_level: str # "High", "Medium", "Low"

# Dynamic Pricing Schemas
class PricingCalculationRequest(BaseModel):
    product_id: int
    base_price: float
    stock_level: int
    demand_multiplier: float # e.g. 1.0 to 2.5
    competitor_price: float
    is_festival_season: bool = False

class PricingCalculationResponse(BaseModel):
    product_id: int
    product_name: str
    base_price: float
    competitor_price: float
    optimal_price: float
    margin_percentage: float
    price_change_reason: str
    elasticity_score: float
    suggested_badge: str

# Computer Vision Checkout Schemas
class CheckoutFrameRequest(BaseModel):
    image_base64: str  # Base64 data URI

class BoundingBox(BaseModel):
    xmin: int
    ymin: int
    xmax: int
    ymax: int

class DetectedItem(BaseModel):
    class_name: str
    confidence: float
    price: float
    box: BoundingBox

class CheckoutResponse(BaseModel):
    annotated_image: str # Base64 image with bounding boxes drawn
    detected_items: List[DetectedItem]
    total_bill: float
    cart_id: str
    timestamp: str

# AI Chatbot & Voice Assistant Schemas
class ChatbotMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class ChatbotRequest(BaseModel):
    query: str
    history: List[ChatbotMessage] = []
    voice_enabled: bool = False

class ChatbotResponse(BaseModel):
    text_reply: str
    voice_reply: Optional[str] = None
    intent: str # "product_search", "order_tracking", "complaint", "general"
    action_payload: Optional[Dict[str, Any]] = None

# Review Sentiment & Authenticity Schemas
class SentimentRequest(BaseModel):
    review_text: str
    product_id: int

class SentimentResponse(BaseModel):
    sentiment: str # "Positive", "Neutral", "Negative"
    score: float # -1.0 to 1.0
    is_fake: bool
    fake_probability: float # 0.0 to 1.0
    linguistic_markers: List[str]
    aspect_scores: Dict[str, str] # e.g. {"quality": "positive", "delivery": "negative"}

# Fraud & Risk Detection Schemas
class TransactionRequest(BaseModel):
    customer_id: int
    amount: float
    payment_method: str
    shipping_country: str
    billing_country: str
    device_fingerprint: str
    velocity_1h: int # Number of transactions in the past hour

class FraudDetectionResponse(BaseModel):
    is_fraudulent: bool
    risk_score: float # 0.0 to 1.0
    triggered_rules: List[str]
    status: str # "Approved", "Flagged_For_Review", "Blocked"

# Authentication Schemas
class RegisterRequest(BaseModel):
    username: str
    password: str
    name: str
    email: str
    role: Optional[str] = "Staff"

class LoginRequest(BaseModel):
    username: str
    password: str

