from app.models.schemas import TransactionRequest, FraudDetectionResponse

def analyze_transaction_risk(req: TransactionRequest) -> FraudDetectionResponse:
    risk_score = 0.05
    triggered_rules = []
    
    # Rule 1: High Transaction Velocity (Rate Limiting check)
    if req.velocity_1h > 5:
        risk_score += 0.35
        triggered_rules.append("High velocity threshold exceeded (>5 purchases in past hour)")
    elif req.velocity_1h > 3:
        risk_score += 0.15
        triggered_rules.append("Moderate velocity warning (>3 purchases in past hour)")
        
    # Rule 2: Country Mismatch check (Geo-spoofing indicator)
    if req.shipping_country != req.billing_country:
        risk_score += 0.25
        triggered_rules.append(f"Geographic mismatch: Billing ({req.billing_country}) differs from Shipping ({req.shipping_country})")
        
    # Rule 3: High Value Prepaid Card purchases
    if req.amount > 500.0 and req.payment_method.lower() in ["gift_card", "prepaid"]:
        risk_score += 0.30
        triggered_rules.append("High-value prepaid gift card transaction risk")
        
    # Rule 4: Extremely High Value check
    if req.amount > 2000.0:
        risk_score += 0.20
        triggered_rules.append("Transaction amount exceeds standard customer velocity average ($2,000+)")
        
    # Rule 5: Empty/Default Device Fingerprint check
    if len(req.device_fingerprint) < 10 or "anonymous" in req.device_fingerprint.lower():
        risk_score += 0.15
        triggered_rules.append("Suspicious device fingerprint signature (anonymous/spoofed user-agent)")
        
    # Cap risk score
    risk_score = min(0.99, max(0.01, risk_score))
    
    # Status determination based on risk thresholds
    if risk_score >= 0.70:
        status = "Blocked"
        is_fraudulent = True
    elif risk_score >= 0.40:
        status = "Flagged_For_Review"
        is_fraudulent = False
    else:
        status = "Approved"
        is_fraudulent = False
        
    return FraudDetectionResponse(
        is_fraudulent=is_fraudulent,
        risk_score=round(risk_score, 2),
        triggered_rules=triggered_rules,
        status=status
    )
