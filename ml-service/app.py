from flask import Flask, request, jsonify
import pickle
import re

app = Flask(__name__)

# Load local ML models
model = pickle.load(open("model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z\s]", "", text)
    return text

@app.route("/")
@app.route("/health")
def health_check():
    return jsonify({"status": "ML Service is healthy", "service": "Flask"})

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    if not data or "review" not in data:
        return jsonify({"error": "No review provided"}), 400
    
    review = data["review"]
    cleaned = clean_text(review)
    vec = vectorizer.transform([cleaned])

    # ML Prediction
    ml_pred = model.predict(vec)[0] # 1 for Genuine, 0 for Fake
    prob = model.predict_proba(vec)[0] # [Prob_Fake, Prob_Genuine]
    
    # ML Confidence for "Fake"
    ml_fake_confidence = prob[0] * 100

    text = review.lower()

    # RULE-BASED SCORING (Max 5 points)
    rule_score = 0
    if "best" in text and "ever" in text:
        rule_score += 1
    if text.count("!") >= 2:
        rule_score += 1
    words = text.split()
    if len(words) != len(set(words)): # Repeated words
        rule_score += 1
    if len(words) < 5: # Too short
        rule_score += 1
    if "must buy" in text or "limited offer" in text:
        rule_score += 1

    # Convert rule_score to percentage (max 5 = 100%)
    rule_percentage = (rule_score / 5.0) * 100

    return jsonify({
        "ml_fake_confidence": round(ml_fake_confidence, 2),
        "rule_fake_confidence": round(rule_percentage, 2),
        "ml_label": "Fake" if ml_pred == 0 else "Genuine",
        "review_text": review
    })

if __name__ == "__main__":
    app.run(port=5000, debug=True)
