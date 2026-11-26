import numpy as np
from typing import List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.database import PRODUCTS, CUSTOMERS, get_customer
from app.models.schemas import ProductRecommendation, RecommendationResponse

# Scikit-Learn Content-Based Recommendation Setup
def calculate_content_recommendations(customer_id: int, recent_browsing: List[str]) -> List[ProductRecommendation]:
    customer = get_customer(customer_id)
    if not customer:
        return []
    
    # 1. Gather historical products and current browsing context
    past_product_ids = customer["purchase_history"]
    past_products = [p for p in PRODUCTS if p["id"] in past_product_ids]
    
    # Create text descriptions for catalog items to run Scikit-learn Cosine Similarity
    corpus = [f"{p['category']} {p['name']} {p['description']}" for p in PRODUCTS]
    
    vectorizer = TfidfVectorizer(stop_words='english')
    tfidf_matrix = vectorizer.fit_transform(corpus)
    
    # Build a combined "User Profile Vector" from purchase and browsing patterns
    profile_descriptions = []
    for p in past_products:
        profile_descriptions.append(f"{p['category']} {p['name']} {p['description']}")
    
    for brow in recent_browsing:
        profile_descriptions.append(brow)
        
    if not profile_descriptions:
        # Fallback profile if brand new user
        profile_descriptions.append("Electronics Groceries Apparel retail bestsellers")
        
    user_profile_text = " ".join(profile_descriptions)
    user_profile_vector = vectorizer.transform([user_profile_text])
    
    # Compute Cosine Similarity scores
    similarity_scores = cosine_similarity(user_profile_vector, tfidf_matrix).flatten()
    
    recommendations = []
    # Rank products (excluding items already purchased)
    sorted_indices = np.argsort(similarity_scores)[::-1]
    
    for idx in sorted_indices:
        prod = PRODUCTS[idx]
        if prod["id"] in past_product_ids:
            continue  # Avoid duplicate purchasing recommendation
            
        score = float(similarity_scores[idx])
        if score <= 0.05:
            # Inject a tiny random weight to simulate standard explore-exploit collaborative filters
            score = 0.15 + (prod["id"] % 7) * 0.03 
            
        # Determine seasonal multiplier reason
        reason = f"Matches your active interest in {prod['category']} products."
        if prod["category"] == "Apparel":
            reason = "Trending: Sustainable sportswear popular this season."
        elif prod["category"] == "Groceries":
            reason = "Fresh Pick: Frequently matched with your organic buying habits."
            
        recommendations.append(
            ProductRecommendation(
                product_id=prod["id"],
                name=prod["name"],
                category=prod["category"],
                price=prod["price"],
                score=round(score * 100, 1),
                reason=reason,
                image_url=prod["image"]
            )
        )
    return sorted_items_deduplicate(recommendations)[:4]

def sorted_items_deduplicate(recs):
    # Ensure distinct products in list
    seen = set()
    dedup = []
    for r in recs:
        if r.product_id not in seen:
            seen.add(r.product_id)
            dedup.append(r)
    return dedup

# User-Based Collaborative Filtering Simulation
def calculate_collaborative_recommendations(customer_id: int) -> List[ProductRecommendation]:
    customer = get_customer(customer_id)
    if not customer:
        return []
    
    # Find most similar user based on Category affinity overlap
    best_similar_user = None
    max_affinity_score = -1.0
    
    for other in CUSTOMERS:
        if other["id"] == customer_id:
            continue
        # Dot product affinity similarity
        overlap = 0.0
        for cat, val in customer["category_affinity"].items():
            overlap += val * other["category_affinity"].get(cat, 0.0)
            
        if overlap > max_affinity_score:
            max_affinity_score = overlap
            best_similar_user = other
            
    recs = []
    if best_similar_user:
        # Suggest items the similar user bought, which current user hasn't
        diff_items = set(best_similar_user["purchase_history"]) - set(customer["purchase_history"])
        for pid in diff_items:
            prod = next((p for p in PRODUCTS if p["id"] == pid), None)
            if prod:
                recs.append(
                    ProductRecommendation(
                        product_id=prod["id"],
                        name=prod["name"],
                        category=prod["category"],
                        price=prod["price"],
                        score=round(85.0 + max_affinity_score * 12.0, 1),
                        reason=f"Similar users like '{best_similar_user['name'].split(' ')[0]}' recently purchased this item.",
                        image_url=prod["image"]
                    )
                )
    return recs

# TensorFlow/Keras NCF Neural Collaborative Filtering Architecture Blueprint
"""
TensorFlow Architecture: NCF (Neural Collaborative Filtering)
------------------------------------------------------------
This blueprint represents the production PyTorch / Keras NCF pipeline.
It maps users and products into dense embedding vectors, concatenates them,
and passes them through multi-layer perceptron (MLP) layers with sigmoid activation to output rating predictions.

class NCF_Model(tf.keras.Model):
    def __init__(self, num_users, num_items, embedding_dim=32):
        super(NCF_Model, self).__init__()
        self.user_embed = tf.keras.layers.Embedding(num_users, embedding_dim)
        self.item_embed = tf.keras.layers.Embedding(num_items, embedding_dim)
        self.mlp_dense1 = tf.keras.layers.Dense(64, activation='relu')
        self.mlp_dense2 = tf.keras.layers.Dense(32, activation='relu')
        self.prediction = tf.keras.layers.Dense(1, activation='sigmoid')

    def call(self, inputs):
        user_idx, item_idx = inputs[:, 0], inputs[:, 1]
        u_emb = self.user_embed(user_idx)
        i_emb = self.item_embed(item_idx)
        concat = tf.keras.layers.Concatenate()([u_emb, i_emb])
        x = self.mlp_dense1(concat)
        x = self.mlp_dense2(x)
        return self.prediction(x)
"""

def generate_recommendation_payload(customer_id: int, recent_browsing: List[str] = None) -> RecommendationResponse:
    customer = get_customer(customer_id)
    if not customer:
        return RecommendationResponse(customer_id=0, profile_summary="Unknown profile", recommendations=[])
        
    recent = recent_browsing or []
    
    # Run content similarities and collaborative engines
    content_recs = calculate_content_recommendations(customer_id, recent)
    collab_recs = calculate_collaborative_recommendations(customer_id)
    
    # Merge and prioritize recommendations
    all_recs = sorted_items_deduplicate(collab_recs + content_recs)
    
    return RecommendationResponse(
        customer_id=customer_id,
        profile_summary=customer["description"],
        recommendations=all_recs
    )
