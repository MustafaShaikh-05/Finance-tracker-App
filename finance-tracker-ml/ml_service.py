from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import os
import numpy as np

# -----------------------------
# 1️⃣ Load trained model
# -----------------------------
model_path = os.path.join("models", "category_model.pkl")
if not os.path.exists(model_path):
    raise FileNotFoundError(f"Model not found at {model_path}")

vectorizer, model = pickle.load(open(model_path, "rb"))
print("✅ Model loaded successfully!")

# -----------------------------
# 2️⃣ Create Flask app
# -----------------------------
app = Flask(__name__)
CORS(app)

# -----------------------------
# 3️⃣ API endpoint
# -----------------------------
@app.route("/predict-category", methods=["POST"])
def predict_category():
    data = request.json

    if 'description' not in data:
        return jsonify({"error": "Missing 'description' in request"}), 400

    description = data['description'].lower()  # lowercase for consistency
    X = vectorizer.transform([description])

    # Predict probabilities for all categories
    proba = model.predict_proba(X)[0]
    top_indices = np.argsort(proba)[::-1][:3]  # top-3 probabilities
    top_categories = [(model.classes_[i], float(proba[i])) for i in top_indices]

    # Always return the top predicted category, no Unknown
    predicted_category = top_categories[0][0]

    return jsonify({
        "predicted_category": predicted_category,
        "top_categories": top_categories
    })

# -----------------------------
# 4️⃣ Run server
# -----------------------------
if __name__ == "__main__":
    print("🚀 Starting Flask ML service on http://localhost:5000 ...")
    app.run(port=5000, debug=True)