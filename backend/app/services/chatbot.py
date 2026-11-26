import re
from typing import List
from app.database import PRODUCTS, ORDERS, get_order
from app.models.schemas import ChatbotRequest, ChatbotResponse, ChatbotMessage

def parse_chatbot_intent(req: ChatbotRequest) -> ChatbotResponse:
    query = req.query.lower().strip()
    
    # 1. Product Search Intent
    # e.g., "show me gadgets", "find electronics", "organic food under $10", "do you have hoodie"
    product_triggers = ["find", "search", "show me", "buy", "have", "products", "items", "catalog", "get"]
    
    # 2. Order Tracking Intent
    # e.g., "where is my order 1002", "track #1001", "status of order"
    order_triggers = ["track", "order", "status", "where is", "delivery"]
    
    # 3. Complaint & Return Support Intent
    # e.g., "complain", "refund", "broken", "damaged", "return", "support", "faulty"
    complaint_triggers = ["complain", "refund", "broken", "damaged", "return", "bad", "faulty", "wrong item", "damaged packaging"]
    
    # NLP Intent Classification Routing
    intent = "general"
    action_payload = None
    text_reply = ""
    voice_reply = ""
    
    # Try matching Order Tracking first
    order_match = re.search(r'(ORD\d+)', query, re.IGNORECASE)
    if any(t in query for t in order_triggers) and order_match:
        intent = "order_tracking"
        order_id = order_match.group(1).upper()
        order = get_order(order_id)
        if order:
            action_payload = {"order": order}
            text_reply = f"I've retrieved order **#{order_id}**! It is currently in **{order['status']}** status. " \
                         f"Here is the tracking route:\n- Placed: {order['tracking_steps'][0]['time']}\n" \
                         f"- Shipped: {order['tracking_steps'][2]['time']}\n" \
                         f"- Current: {order['tracking_steps'][3]['status']} ({order['tracking_steps'][3]['time']})"
            voice_reply = f"I found your order {order_id}. The current status is {order['status']}."
        else:
            text_reply = f"I couldn't locate order #{order_id} in our shipping database. Please verify the ID."
            voice_reply = "I could not find that order number."
            
    # Try matching Product Search
    elif any(t in query for t in product_triggers) or any(p["name"].lower() in query for p in PRODUCTS) or any(p["category"].lower() in query for p in PRODUCTS):
        intent = "product_search"
        matched_products = []
        
        # Check category match
        selected_category = None
        for cat in ["Electronics", "Groceries", "Apparel"]:
            if cat.lower() in query:
                selected_category = cat
                
        # Check price constraint
        price_limit = None
        price_match = re.search(r'(?:under|below|less than)?\s*\$?\s*(\d+(?:\.\d+)?)', query)
        if price_match:
            price_limit = float(price_match.group(1))
            
        for p in PRODUCTS:
            matches_name = any(word in p["name"].lower() for word in query.split() if len(word) > 3)
            matches_cat = selected_category == p["category"]
            
            if matches_name or matches_cat or (not selected_category and any(word in p["description"].lower() for word in query.split() if len(word) > 4)):
                if price_limit and p["price"] > price_limit:
                    continue
                matched_products.append(p)
                
        if matched_products:
            action_payload = {"products": matched_products[:4]}
            p_names = ", ".join([p["name"] for p in matched_products[:3]])
            text_reply = f"I found **{len(matched_products)}** matches in our catalog for your search!\n" \
                         f"Here are the top matches:\n" + \
                         "\n".join([f"- **{p['name']}** (${p['price']}) - {p['image']}" for p in matched_products[:3]])
            voice_reply = f"I found some matches for you, including {p_names}. Take a look at the product cards."
        else:
            # General search fallbacks
            action_payload = {"products": PRODUCTS[:3]} # Show bestsellers
            text_reply = "I couldn't find exact matches for that description. Here are some of our popular trending products instead:"
            voice_reply = "I didn't find any direct matches, but here are some of our popular products."
            
    # Try matching Support/Complaint
    elif any(t in query for t in complaint_triggers):
        intent = "complaint"
        ticket_id = f"TKT-{uuid_generator()}"
        action_payload = {
            "ticket_id": ticket_id,
            "status": "Auto-Approved",
            "resolution": "Refund/Replacement Initiated"
        }
        text_reply = f"I'm very sorry to hear you experienced an issue with your items. " \
                     f"I have opened a support ticket (**#{ticket_id}**). Because you are a valued customer, " \
                     f"I have **auto-approved** a return refund for your order! The transfer should reflect in 2-3 business days."
        voice_reply = "I'm sorry about the problem. I've created a support ticket and approved an immediate refund."
        
    else:
        # General dialogue NLP greetings
        text_reply = "Hello! I am your RetailAI Voice Assistant. How can I help you today?\n" \
                     f"- 🔍 *'Find sports leggings under $50'*\n" \
                     f"- 📦 *'Track order #1002'*\n" \
                     f"- 💬 *'I need to return a broken smartwatch'* "
        voice_reply = "Hi there! I am your retail assistant. You can ask me to search products, track orders, or help with complaints."
        
    return ChatbotResponse(
        text_reply=text_reply,
        voice_reply=voice_reply,
        intent=intent,
        action_payload=action_payload
    )

def uuid_generator() -> str:
    import uuid
    return uuid.uuid4().hex[:6].upper()
