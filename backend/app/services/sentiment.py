import re
from typing import List, Dict
from app.models.schemas import SentimentRequest, SentimentResponse

def analyze_review_sentiment(req: SentimentRequest) -> SentimentResponse:
    text = req.review_text.strip()
    
    if not text:
        return SentimentResponse(
            sentiment="Neutral", score=0.0, is_fake=False, fake_probability=0.0,
            linguistic_markers=[], aspect_scores={}
        )
        
    # 1. Lexicon Sentiment Scoring
    # Positive/negative anchors
    pos_words = ["love", "great", "excellent", "perfect", "good", "nice", "awesome", "amazing", "beautiful", "fast", "quality", "crisp", "comfy", "best"]
    neg_words = ["hate", "bad", "terrible", "worst", "broken", "cheap", "slow", "damaged", "awful", "waste", "disappointed", "poor", "fake", "expensive", "fail"]
    
    words = re.findall(r'\b\w+\b', text.lower())
    
    pos_count = sum(1 for w in words if w in pos_words)
    neg_count = sum(1 for w in words if w in neg_words)
    
    total = pos_count + neg_count
    sentiment_score = 0.0
    if total > 0:
        sentiment_score = (pos_count - neg_count) / total
    else:
        # Default fallback
        sentiment_score = 0.1
        
    # Label mapping
    if sentiment_score > 0.25:
        sentiment = "Positive"
    elif sentiment_score < -0.25:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"
        
    # 2. Stylometric Fake Review Detection Anomaly Engine
    # Checks for key linguistic flags common in bot or paid fake reviews:
    fake_prob = 0.1
    markers = []
    
    # Flag A: Excessive exclamations
    if text.count("!") >= 3 or "!!!" in text:
        fake_prob += 0.22
        markers.append("Excessive exclamation marks (superlative inflation)")
        
    # Flag B: Stylistic repetition / Capital inflation (shouting)
    caps_ratio = sum(1 for c in text if c.isupper()) / (len(text) + 1.0)
    if caps_ratio > 0.20:
        fake_prob += 0.18
        markers.append("High capital-to-lowercase letter ratio (exaggerated emphasis)")
        
    # Flag C: Overuse of self-referential words (paid reviewer signature)
    i_pronouns = len(re.findall(r'\b(i|me|my|we|us|our)\b', text.lower()))
    pronouns_ratio = i_pronouns / (len(words) + 1.0)
    if pronouns_ratio > 0.15:
        fake_prob += 0.15
        markers.append("High density of first-person subjective pronouns")
        
    # Flag D: Extremely short review containing absolute superlatives
    if len(words) < 12 and any(w in ["perfect", "best", "worst", "amazing"] for w in words):
        fake_prob += 0.25
        markers.append("Vague superlative review without concrete nouns or details")
        
    # Flag E: Repetitive copy-paste style phrasing (e.g. repeating the product name identically)
    # Check if a word or phrase repeats too frequently
    word_freq = {}
    for w in words:
        if len(w) > 4:
            word_freq[w] = word_freq.get(w, 0) + 1
    if any(count >= 3 for count in word_freq.values()):
        fake_prob += 0.12
        markers.append("High lexical repetition redundancy patterns detected")
        
    is_fake = fake_prob > 0.55
    
    # 3. Aspect extraction (Quality, Shipping, Price, Comfort)
    aspect_scores = {}
    
    aspect_mapping = {
        "quality": ["quality", "material", "build", "screen", "sensor", "battery"],
        "shipping": ["shipping", "delivery", "arrival", "courier", "package"],
        "price": ["price", "cost", "value", "expensive", "cheap", "worth"],
        "comfort": ["comfort", "comfy", "fit", "wear", "feel", "soft", "sizing"]
    }
    
    for aspect, terms in aspect_mapping.items():
        # Look for sentences containing the terms
        sentences = re.split(r'[.!?]', text.lower())
        for sentence in sentences:
            if any(term in sentence for term in terms):
                # Classify sentence sentiment locally
                local_pos = sum(1 for w in sentence.split() if w in pos_words)
                local_neg = sum(1 for w in sentence.split() if w in neg_words)
                if local_pos > local_neg:
                    aspect_scores[aspect] = "Positive"
                elif local_neg > local_pos:
                    aspect_scores[aspect] = "Negative"
                else:
                    aspect_scores[aspect] = "Neutral"
                break
                
    return SentimentResponse(
        sentiment=sentiment,
        score=round(sentiment_score, 2),
        is_fake=is_fake,
        fake_probability=round(min(0.99, fake_prob), 2),
        linguistic_markers=markers,
        aspect_scores=aspect_scores
    )

# Production BERT / Transformers Code Pipeline Blueprint
"""
BERT Transformer Sentiment Pipeline
-----------------------------------
This blueprint details the multi-class sequence classifier loaded from HuggingFace.

from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

class BERTReviewAnalyzer:
    def __init__(self, model_name="nlptown/bert-base-multilingual-uncased-sentiment"):
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name)
        
    def score_review(self, text):
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, padding=True, max_length=512)
        outputs = self.model(**inputs)
        probs = torch.softmax(outputs.logits, dim=-1)
        
        # nlptown model outputs ratings 1-5
        rating = torch.argmax(probs, dim=-1).item() + 1
        scores = probs.detach().numpy()[0]
        
        sentiment = "Neutral"
        if rating >= 4: sentiment = "Positive"
        elif rating <= 2: sentiment = "Negative"
        
        return {
            "sentiment": sentiment,
            "rating": rating,
            "distribution": scores.tolist()
        }
"""
