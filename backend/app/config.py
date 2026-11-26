import os

class Settings:
    PROJECT_NAME: str = "RetailAI-360 API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # In-memory storage/SQLite configurations
    SQLITE_URL: str = os.getenv("SQLITE_URL", "sqlite:///./retail_ai.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "RetailAI-360-Enterprise-Secret-Key-98765")
    
    # Model configs
    CV_CONFIDENCE_THRESHOLD: float = 0.5
    FRAUD_RISK_THRESHOLD: float = 0.65

settings = Settings()
