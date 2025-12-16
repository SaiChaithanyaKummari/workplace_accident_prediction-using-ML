#!/usr/bin/env python3
"""
Fully working Workplace Accident Prediction script.
ALWAYS generates a fresh 5000-row dataset so there are
no issues with tiny datasets or weird CSV files.
"""

import numpy as np
import os
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import warnings
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, classification_report, confusion_matrix
)

warnings.filterwarnings("ignore")
RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)

# ----------------------------------------------------
# 1. SYNTHETIC DATA GENERATOR (REALISTIC, 5000 ROWS)
# ----------------------------------------------------


def generate_dataset(n=5000):
    site_types = ["construction", "industrial", "warehouse"]
    weather_types = ["clear", "rain", "wind", "snow"]
    shift_types = ["day", "night"]

    data = []
    for _ in range(n):
        site = np.random.choice(site_types, p=[0.5, 0.35, 0.15])
        weather = np.random.choice(weather_types, p=[0.7, 0.15, 0.1, 0.05])
        age = np.random.randint(18, 65)
        exp = max(0, age - np.random.randint(20, 40))
        hours = round(np.random.normal(9, 2), 1)
        prev_inc = np.random.poisson(0.05 * exp)
        ppe = np.random.choice(["yes", "no"], p=[0.85, 0.15])
        training = round(np.random.normal(10, 6), 1)
        shift = np.random.choice(shift_types, p=[0.75, 0.25])
        machinery = np.random.choice(["yes", "no"], p=[0.6, 0.4])

        safety = int(
            80
            - prev_inc * 8
            - (0 if ppe == "yes" else 15)
            + training * 0.3
            - (10 if shift == "night" else 0)
            + np.random.normal(0, 10)
        )
        safety = max(0, min(100, safety))

        accident_prob = (
            0.02
            + (100 - safety) * 0.005
            + (0.05 if ppe == "no" else 0)
            + (0.04 if shift == "night" else 0)
            + (0.03 if weather in ["rain", "snow"] else 0)
            + (0.03 if machinery == "yes" else 0)
        )

        accident_prob = np.clip(accident_prob, 0.01, 0.85)
        accident = int(np.random.rand() < accident_prob)

        data.append([
            age, exp, hours, site, weather,
            prev_inc, ppe, training, shift,
            machinery, safety, accident
        ])

    df = pd.DataFrame(data, columns=[
        "age", "experience_years", "hours_worked",
        "site_type", "weather", "previous_incidents",
        "PPE_provided", "training_hours", "shift_type",
        "machinery_used", "safety_score", "accident"
    ])

    df.to_csv("accidents.csv", index=False)
    print(f"Generated dataset: accidents.csv ({n} rows)")
    return df

# ----------------------------------------------------
# 2. PREPROCESSING
# ----------------------------------------------------


def preprocess(df):
    num_features = [
        "age", "experience_years", "hours_worked",
        "previous_incidents", "training_hours", "safety_score"
    ]
    cat_features = [
        "site_type", "weather", "PPE_provided",
        "shift_type", "machinery_used"
    ]

    pre = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), num_features),
            ("cat", OneHotEncoder(handle_unknown="ignore",
             sparse_output=False), cat_features)
        ]
    )

    X = pre.fit_transform(df)
    return X, pre

# ----------------------------------------------------
# 3. TRAINING MULTIPLE MODELS
# ----------------------------------------------------


def train_models(X_train, y_train):
    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced"),
        "Random Forest": RandomForestClassifier(n_estimators=200, class_weight="balanced"),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=200)
    }

    trained = {}
    for name, model in models.items():
        print(f"\nTraining {name}...")
        model.fit(X_train, y_train)
        trained[name] = model

    return trained

# ----------------------------------------------------
# 4. EVALUATION
# ----------------------------------------------------


def evaluate(models, X_val, y_val):
    best_model = None
    best_auc = -1

    for name, model in models.items():
        print(f"\n=== Model: {name} ===")
        probs = (
            model.predict_proba(X_val)[:, 1]
            if hasattr(model, "predict_proba")
            else model.decision_function(X_val)
        )
        preds = (probs >= 0.5).astype(int)

        acc = accuracy_score(y_val, preds)
        prec = precision_score(y_val, preds, zero_division=0)
        rec = recall_score(y_val, preds, zero_division=0)
        f1 = f1_score(y_val, preds, zero_division=0)
        auc = roc_auc_score(y_val, probs)

        print(f"Accuracy: {acc:.3f}")
        print(f"Precision: {prec:.3f}")
        print(f"Recall: {rec:.3f}")
        print(f"F1 Score: {f1:.3f}")
        print(f"ROC AUC: {auc:.3f}")

        if auc > best_auc:
            best_auc = auc
            best_model = model

    print(f"\nBest Model Selected (ROC AUC = {best_auc:.3f})")
    return best_model

# ----------------------------------------------------
# 5. MAIN
# ----------------------------------------------------


def main():
    # Use existing CSV if present (so large datasets are preserved), otherwise generate.
    if os.path.exists("accidents.csv"):
        df = pd.read_csv("accidents.csv")
        print(f"Loaded existing dataset: accidents.csv ({len(df)} rows)")
    else:
        df = generate_dataset(5000)

    X, pre = preprocess(df)
    y = df["accident"].values

    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.25, random_state=RANDOM_STATE, stratify=y
    )

    models = train_models(X_train, y_train)
    best_model = evaluate(models, X_val, y_val)

    joblib.dump({"model": best_model, "preprocessor": pre},
                "accident_model.joblib")
    print("\nSaved trained model to accident_model.joblib")


if __name__ == "__main__":
    main()
