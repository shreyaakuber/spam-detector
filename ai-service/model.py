"""Loads model.json and predicts. Same maths as scikit-learn's TF-IDF + Logistic Regression."""
import json
import math
import os
import re
from collections import Counter

from features import COMMON, MONEY, PHONE, URL, tokens

_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model.json")
with open(_path, encoding="utf-8") as f:
    _data = json.load(f)
VOCAB, INTERCEPT = _data["vocab"], _data["intercept"]

# Warning signs shown to the user. They explain a result; they do not change it.
FLAGS = [
    ("Contains a link", URL),
    ("Asks for KYC, OTP, PIN or password", re.compile(
        r"\b(?:update|verify|complete|share|send|confirm|submit|enter)\b.{0,40}\b(?:kyc|otp|pin|password|cvv|pan|aadhaa?r|account)\b", re.I)),
    ("Pressures you to act fast", re.compile(
        r"\b(?:urgent|immediately|today only|last chance|expires?|act now|within \d+ hours?|tonight|blocked|suspended|disconnected)\b", re.I)),
    ("Promises money or a prize", re.compile(
        r"\b(?:won|winner|prize|lottery|cashback|reward|bonus|free|earn|jackpot)\b", re.I)),
    ("Asks you to call or message a number", re.compile(
        r"\b(?:call|whatsapp|contact|text|sms|telegram)\b.{0,40}\d{5,}", re.I)),
]


def predict(message):
    # TF-IDF value of every known token in the message
    counts = Counter(t for t in tokens(message) if t in VOCAB)
    tfidf = {t: (1 + math.log(n)) * VOCAB[t][0] for t, n in counts.items()}
    length = math.sqrt(sum(v * v for v in tfidf.values())) or 1

    # Each token pushes the score towards spam (+) or ham (-)
    push = {t: v / length * VOCAB[t][1] for t, v in tfidf.items()}
    p_spam = 1 / (1 + math.exp(-(INTERCEPT + sum(push.values()))))

    label = "spam" if p_spam >= 0.5 else "ham"
    return {
        "label": label,
        "confidence": round(p_spam if label == "spam" else 1 - p_spam, 3),
        "keywords": _keywords(message, push) if label == "spam" else [],
        "flags": [name for name, pattern in FLAGS if pattern.search(message)],
    }


def _keywords(message, push, limit=6):
    """The words from the message that pushed hardest towards spam."""
    found = []
    originals = {"xxurl": URL, "xxmoney": MONEY, "xxphone": PHONE}
    for token in sorted(push, key=push.get, reverse=True):
        if push[token] <= 0.05:
            break
        for word in token.split():
            if word in originals:
                match = originals[word].search(message)
                word = match.group().strip() if match else None
            elif word in COMMON or word == "xxnum":
                word = None
            if word and word not in found:
                found.append(word)
    return found[:limit]
