"""
Spam Detector: AI service (Flask)

    pip install -r requirements.txt
    python app.py            -> http://localhost:5001

POST /predict   { "message": "..." }
             -> { "label": "spam", "confidence": 0.97, "keywords": [...], "flags": [...] }
"""
from flask import Flask, jsonify, request

from model import predict as predict_message

app = Flask(__name__)
MAX_LENGTH = 1000


@app.get("/")
def home():
    return jsonify({"service": "Spam Detector AI", "ok": True})


@app.post("/predict")
def predict():
    data = request.get_json(silent=True)
    message = data.get("message") if isinstance(data, dict) else None

    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "message is required"}), 400
    if len(message) > MAX_LENGTH:
        return jsonify({"error": f"message is too long (max {MAX_LENGTH} characters)"}), 400

    return jsonify(predict_message(message))


if __name__ == "__main__":
    app.run(port=5001)
