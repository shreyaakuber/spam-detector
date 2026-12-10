"""
Trains the spam model and saves it as model.json.

    pip install -r requirements-train.txt
    python train.py

Data:
  spam.csv           SMS Spam Collection (UCI), 5,572 messages
  indian_train.csv   extra Indian-style messages written by our team
  indian_test.csv    Indian-style messages the model never trains on
"""
import json

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

from features import tokens


def score(name, model, X, y):
    pred = model.predict(X)
    p, r, f, _ = precision_recall_fscore_support(y, pred, labels=["spam"], zero_division=0)
    tn, fp, fn, tp = confusion_matrix(y, pred, labels=["ham", "spam"]).ravel()
    out = {"accuracy": accuracy_score(y, pred), "precision": p[0], "recall": r[0], "f1": f[0]}
    out = {k: round(float(v), 4) for k, v in out.items()}
    out.update(tn=int(tn), fp=int(fp), fn=int(fn), tp=int(tp))
    print(f"{name:32}", out)
    return out


# 1. Load. Duplicates are removed so the same message cannot be in both train and test.
uci = pd.read_csv("spam.csv", encoding="latin-1", usecols=["v1", "v2"])
uci.columns = ["label", "message"]
uci = uci.drop_duplicates("message")
ind_train = pd.read_csv("indian_train.csv")
ind_test = pd.read_csv("indian_test.csv")

# 2. Keep 20% of the UCI messages hidden for testing.
train, test = train_test_split(uci, test_size=0.2, stratify=uci.label, random_state=42)

# 3. Baseline: our first version (Naive Bayes, UCI data only).
baseline = make_pipeline(TfidfVectorizer(), MultinomialNB()).fit(train.message, train.label)

# 4. Final model: Logistic Regression on UCI + Indian messages.
#    class_weight="balanced" because only about 13% of messages are spam.
#    The Indian messages are few, so each counts three times.
both = pd.concat([train, ind_train, ind_train, ind_train])
model = make_pipeline(
    TfidfVectorizer(analyzer=tokens, min_df=2, sublinear_tf=True),
    LogisticRegression(class_weight="balanced", C=10, max_iter=2000),
).fit(both.message, both.label)

# 5. Compare on messages neither model has seen.
metrics = {
    "baseline_uci": score("Naive Bayes, UCI test", baseline, test.message, test.label),
    "final_uci": score("Final model, UCI test", model, test.message, test.label),
    "baseline_indian": score("Naive Bayes, Indian test", baseline, ind_test.message, ind_test.label),
    "final_indian": score("Final model, Indian test", model, ind_test.message, ind_test.label),
    "train_size": len(train) + len(ind_train), "uci_test_size": len(test), "indian_test_size": len(ind_test),
}
json.dump(metrics, open("metrics.json", "w"), indent=2)

# 6. Save as plain JSON: for every token, [idf, weight].
#    app.py can then predict without scikit-learn, which keeps the live service small and fast.
vec, clf = model[0], model[1]
vocab = {t: [round(float(vec.idf_[i]), 5), round(float(clf.coef_[0][i]), 5)] for t, i in vec.vocabulary_.items()}
json.dump({"intercept": float(clf.intercept_[0]), "vocab": vocab}, open("model.json", "w"))
print("Saved model.json with", len(vocab), "tokens")
