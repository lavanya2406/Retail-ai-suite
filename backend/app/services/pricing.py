from app.database import get_product, COMPETITORS
from app.models.schemas import PricingCalculationRequest, PricingCalculationResponse

def calculate_optimal_price(req: PricingCalculationRequest) -> PricingCalculationResponse:
    product = get_product(req.product_id)
    if not product:
        return PricingCalculationResponse(
            product_id=0, product_name="Unknown", base_price=0.0,
            competitor_price=0.0, optimal_price=0.0, margin_percentage=0.0,
            price_change_reason="Product not found", elasticity_score=0.0, suggested_badge="N/A"
        )
        
    base_price = req.base_price
    optimal_price = base_price
    
    reasons = []
    
    # 1. Demand Elasticity Multiplier
    # Demand multiplier goes from 1.0 (normal) to 2.5 (peak)
    demand_impact = 0.0
    if req.demand_multiplier > 1.2:
        # Increase price up to 25% for high demand
        demand_impact = (req.demand_multiplier - 1.0) * 0.15
        optimal_price *= (1.0 + demand_impact)
        reasons.append(f"High-demand spike (+{round(demand_impact * 100, 1)}%)")
    elif req.demand_multiplier < 0.8:
        # Discount up to 15% for low demand
        demand_impact = (1.0 - req.demand_multiplier) * -0.15
        optimal_price *= (1.0 + demand_impact)
        reasons.append(f"Low-demand discounting ({round(demand_impact * 100, 1)}%)")
        
    # 2. Stock Availability Index
    stock_impact = 0.0
    if req.stock_level <= 10:
        # Scarce inventory: increase price by 15%
        stock_impact = 0.15
        optimal_price *= 1.15
        reasons.append("Inventory scarcity protective threshold (+15.0%)")
    elif req.stock_level >= 200:
        # Warehouse surplus: discount by 8% to clear shelf space
        stock_impact = -0.08
        optimal_price *= 0.92
        reasons.append("Warehouse surplus clearance discount (-8.0%)")
        
    # 3. Competitor Pricing Alignment
    competitor_impact = 0.0
    # Competitor catalog lookup
    comp_price = req.competitor_price
    if comp_price > 0:
        price_diff_ratio = (optimal_price - comp_price) / comp_price
        
        # If we are more than 5% more expensive than our competitor, match closer to stay competitive
        if price_diff_ratio > 0.05:
            match_target = comp_price * 1.03 # undercut current high position, stay only 3% above
            competitor_impact = (match_target - optimal_price) / optimal_price
            optimal_price = match_target
            reasons.append(f"Competitor price matching adjustment ({round(competitor_impact * 100, 1)}%)")
        # If we are more than 15% cheaper, we can safely raise prices slightly to recapture margin
        elif price_diff_ratio < -0.15:
            capture_target = comp_price * 0.90 # pull up to 10% below competitor instead of 15%
            competitor_impact = (capture_target - optimal_price) / optimal_price
            optimal_price = capture_target
            reasons.append(f"Pricing gap closure to recapture margin (+{round(competitor_impact * 100, 1)}%)")
            
    # 4. Festival Seasons Boost
    festival_impact = 0.0
    if req.is_festival_season:
        if product["category"] in ["Electronics", "Apparel"]:
            festival_impact = 0.12
            optimal_price *= 1.12
            reasons.append("Festival holiday peak margin lift (+12.0%)")
        else: # Groceries
            festival_impact = -0.05
            optimal_price *= 0.95
            reasons.append("Festival loss-leader promotion discount (-5.0%)")
            
    # Guarantee price does not drop below cost (which is assumed to be 60% of base price)
    product_cost = base_price * 0.60
    if optimal_price < product_cost * 1.05:
        optimal_price = product_cost * 1.05
        reasons = ["Protective cost floor boundary check applied to avoid margin loss"]
        
    # Round to standard retail pricing (.99, .49, .95)
    cents = optimal_price - int(optimal_price)
    if cents > 0.75:
        optimal_price = int(optimal_price) + 0.99
    elif cents > 0.40:
        optimal_price = int(optimal_price) + 0.49
    else:
        optimal_price = int(optimal_price) + 0.95
        
    # Margin calculation
    margin = ((optimal_price - product_cost) / optimal_price) * 100.0
    
    # Calculate synthetic elasticity index (how sensitive demand will be to this price change)
    # Scale from 0.0 (inelastic) to 2.5 (highly elastic)
    elasticity = 1.0
    if product["category"] == "Electronics":
        elasticity = 1.6 # Gadgets are quite elastic
    elif product["category"] == "Groceries":
        elasticity = 0.6 # Food is inelastic
    elif product["category"] == "Apparel":
        elasticity = 1.2
        
    # If price has increased significantly, elasticity goes up (more customer resistance)
    ratio_change = optimal_price / base_price
    elasticity_score = max(0.1, round(elasticity * ratio_change, 2))
    
    # Suggested label/badge for the dashboard
    if optimal_price < base_price:
        badge = "PROMO DISCOUNT"
    elif req.stock_level <= 10:
        badge = "SCARCITY PRICING"
    elif req.demand_multiplier > 1.5:
        badge = "PEAK SURGE"
    else:
        badge = "OPTIMIZED"
        
    reason_summary = " | ".join(reasons) if reasons else "Optimized price matches base settings."
    
    return PricingCalculationResponse(
        product_id=req.product_id,
        product_name=product["name"],
        base_price=round(base_price, 2),
        competitor_price=round(comp_price, 2),
        optimal_price=round(optimal_price, 2),
        margin_percentage=round(margin, 1),
        price_change_reason=reason_summary,
        elasticity_score=elasticity_score,
        suggested_badge=badge
    )
