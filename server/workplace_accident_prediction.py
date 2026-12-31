
#!/usr/bin/env python3

import numpy as np
import pandas as pd
import warnings
import joblib
import json

from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    classification_report,
    confusion_matrix,
    roc_curve
)

warnings.filterwarnings("ignore")

RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)

# ----------------------------------------------------
# FILE PATHS
# ----------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

CSV_PATH = BASE_DIR / "accidents.csv"
MODEL_PATH = BASE_DIR / "accident_model.joblib"
PERFORMANCE_PATH = BASE_DIR / "model_performance.json"


# ----------------------------------------------------
# 1. SYNTHETIC DATA GENERATOR
# ----------------------------------------------------

def generate_dataset(n=5000):

    site_types = ["construction", "industrial", "warehouse"]
    weather_types = ["clear", "rain", "wind", "snow"]
    shift_types = ["day", "night"]

    data = []

    for _ in range(n):

        site = np.random.choice(site_types, p=[0.5, 0.35, 0.15])

        weather = np.random.choice(
            weather_types,
            p=[0.7, 0.15, 0.1, 0.05]
        )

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
            age,
            exp,
            hours,
            site,
            weather,
            prev_inc,
            ppe,
            training,
            shift,
            machinery,
            safety,
            accident
        ])

    df = pd.DataFrame(data, columns=[
        "age",
        "experience_years",
        "hours_worked",
        "site_type",
        "weather",
        "previous_incidents",
        "PPE_provided",
        "training_hours",
        "shift_type",
        "machinery_used",
        "safety_score",
        "accident"
    ])

    df.to_csv(CSV_PATH, index=False)

    print(f"\nGenerated dataset: {CSV_PATH}")
    print(f"Total rows: {len(df)}")

    return df


# ----------------------------------------------------
# 2. DATASET VALIDATION
# ----------------------------------------------------

def validate_dataset(df):

    required_columns = [
        "age",
        "experience_years",
        "hours_worked",
        "site_type",
        "weather",
        "previous_incidents",
        "PPE_provided",
        "training_hours",
        "shift_type",
        "machinery_used",
        "safety_score",
        "accident"
    ]

    missing_columns = set(required_columns) - set(df.columns)

    if missing_columns:
        raise ValueError(
            f"Dataset is missing columns: {missing_columns}"
        )

    if df["accident"].isnull().any():
        raise ValueError("Target column contains missing values.")

    if not set(df["accident"].unique()).issubset({0, 1}):
        raise ValueError(
            "Target column must contain only 0 and 1."
        )

    if df.empty:
        raise ValueError("Dataset is empty.")

    if df["accident"].nunique() < 2:
        raise ValueError(
            "Dataset must contain both accident classes: 0 and 1."
        )

    return df[required_columns].copy()


# ----------------------------------------------------
# 3. PREPROCESSING + MODEL PIPELINE
# ----------------------------------------------------

def create_pipeline(model):

    numerical_features = [
        "age",
        "experience_years",
        "hours_worked",
        "previous_incidents",
        "training_hours",
        "safety_score"
    ]

    categorical_features = [
        "site_type",
        "weather",
        "PPE_provided",
        "shift_type",
        "machinery_used"
    ]

    numerical_pipeline = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ])

    categorical_pipeline = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    preprocessor = ColumnTransformer(transformers=[
        ("num", numerical_pipeline, numerical_features),
        ("cat", categorical_pipeline, categorical_features)
    ])

    complete_pipeline = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("model", model)
    ])

    return complete_pipeline


# ----------------------------------------------------
# 4. TRAIN MODELS
# ----------------------------------------------------

def train_models(X_train, y_train):

    models = {
        "Logistic Regression": LogisticRegression(
            max_iter=3000,
            class_weight="balanced",
            random_state=RANDOM_STATE
        ),

        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            class_weight="balanced",
            random_state=RANDOM_STATE
        ),

        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=200,
            random_state=RANDOM_STATE
        )
    }

    trained_models = {}

    for name, algorithm in models.items():

        print(f"\nTraining {name}...")

        pipeline = create_pipeline(algorithm)

        pipeline.fit(X_train, y_train)

        trained_models[name] = pipeline

    return trained_models


# ----------------------------------------------------
# 5. THRESHOLD COMPARISON
# ----------------------------------------------------

def compare_thresholds(model, X_val, y_val):

    probabilities = model.predict_proba(X_val)[:, 1]

    print("\n" + "=" * 55)
    print("LOGISTIC REGRESSION - THRESHOLD COMPARISON")
    print("=" * 55)

    thresholds = [
        0.30,
        0.35,
        0.40,
        0.45,
        0.50,
        0.55,
        0.60
    ]

    for threshold in thresholds:

        predictions = (
            probabilities >= threshold
        ).astype(int)

        precision = precision_score(
            y_val,
            predictions,
            zero_division=0
        )

        recall = recall_score(
            y_val,
            predictions,
            zero_division=0
        )

        f1 = f1_score(
            y_val,
            predictions,
            zero_division=0
        )

        tn, fp, fn, tp = confusion_matrix(
            y_val,
            predictions,
            labels=[0, 1]
        ).ravel()

        print(f"\nThreshold: {threshold:.2f}")

        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1 Score: {f1:.4f}")

        print(f"False Alarms: {fp}")
        print(f"Missed Accidents: {fn}")
        print(f"Detected Accidents: {tp}")


# ----------------------------------------------------
# 6. MODEL EVALUATION
# ----------------------------------------------------

def evaluate_models(models, X_val, y_val):

    best_model = None
    best_name = None
    best_f1 = -1

    for name, model in models.items():

        print("\n" + "=" * 50)
        print(f"MODEL: {name}")
        print("=" * 50)

        predictions = model.predict(X_val)

        probabilities = model.predict_proba(X_val)[:, 1]

        accuracy = accuracy_score(
            y_val,
            predictions
        )

        precision = precision_score(
            y_val,
            predictions,
            zero_division=0
        )

        recall = recall_score(
            y_val,
            predictions,
            zero_division=0
        )

        f1 = f1_score(
            y_val,
            predictions,
            zero_division=0
        )

        auc = roc_auc_score(
            y_val,
            probabilities
        )

        print(f"Accuracy:  {accuracy:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall:    {recall:.4f}")
        print(f"F1 Score:  {f1:.4f}")
        print(f"ROC AUC:   {auc:.4f}")

        print("\nConfusion Matrix:")

        print(confusion_matrix(y_val, predictions))

        print("\nClassification Report:")

        print(classification_report(
            y_val,
            predictions,
            zero_division=0
        ))

        if f1 > best_f1:

            best_f1 = f1
            best_model = model
            best_name = name

    print("\n" + "=" * 50)
    print(f"BEST MODEL: {best_name}")
    print(f"BEST F1 SCORE: {best_f1:.4f}")
    print("=" * 50)

    return best_model, best_name

# ----------------------------------------------------
# FINAL TEST EVALUATION
# ----------------------------------------------------

def evaluate_final_test(model, X_test, y_test, threshold, model_name):

    print("\n" + "=" * 50)
    print("FINAL TEST DATASET EVALUATION")
    print("=" * 50)

    # Get accident probabilities
    probabilities = model.predict_proba(X_test)[:, 1]

    # Apply selected threshold
    predictions = (probabilities >= threshold).astype(int)

    # Calculate metrics
    accuracy = accuracy_score(y_test, predictions)

    precision = precision_score(
        y_test, predictions, zero_division=0
    )

    recall = recall_score(
        y_test, predictions, zero_division=0
    )

    f1 = f1_score(
        y_test, predictions, zero_division=0
    )

    auc = roc_auc_score(y_test, probabilities)

    print(f"Selected Threshold: {threshold:.2f}")

    print(f"Accuracy:  {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall:    {recall:.4f}")
    print(f"F1 Score:  {f1:.4f}")
    print(f"ROC AUC:   {auc:.4f}")

    print("\nConfusion Matrix:")

    print(confusion_matrix(y_test, predictions))

    print("\nClassification Report:")

    print(classification_report(
        y_test,
        predictions,
        zero_division=0
    ))

    tn, fp, fn, tp = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1]
    ).ravel()

    print("\nAccident Detection Summary:")
    print(f"Actual accidents detected: {tp}")
    print(f"Actual accidents missed: {fn}")
    print(f"False alarms: {fp}")
    print(f"Correctly identified safe cases: {tn}")

    fpr, tpr, _ = roc_curve(y_test, probabilities)

    return {
        "model_name": model_name,
        "threshold": float(threshold),
        "metrics": {
            "accuracy": float(accuracy),
            "precision": float(precision),
            "recall": float(recall),
            "f1_score": float(f1),
            "roc_auc": float(auc)
        },
        "confusion_matrix": {
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp)
        },
        "roc_curve": {
            "fpr": [float(value) for value in fpr],
            "tpr": [float(value) for value in tpr]
        },
        "test_sample_count": int(len(X_test)),
        "evaluation_dataset": {
            "dataset": "accidents.csv",
            "split": "held-out test set",
            "test_size": 0.20,
            "random_state": RANDOM_STATE,
            "stratified": True,
            "synthetic_dataset": True
        }
    }

# ----------------------------------------------------
# 7. MAIN FUNCTION
# ----------------------------------------------------

def main():

    print("\nWORKPLACE ACCIDENT PREDICTION")
    print("=" * 50)

    # Load existing dataset or generate a new dataset

    if CSV_PATH.exists():

        df = pd.read_csv(CSV_PATH)

        print(f"\nLoaded existing dataset: {CSV_PATH}")
        print(f"Rows: {len(df)}")

    else:

        df = generate_dataset(5000)

    # Validate dataset

    df = validate_dataset(df)

    # Separate features and target

    X = df.drop(columns=["accident"])

    y = df["accident"]

    print("\nTarget Distribution:")

    print(y.value_counts())

    # Split dataset BEFORE preprocessing

    # First split: 80% development data and 20% test data

    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=RANDOM_STATE,
        stratify=y
    )

    # Second split: 60% training and 20% validation

    X_train, X_val, y_train, y_val = train_test_split(
        X_train_val,
        y_train_val,
        test_size=0.25,
        random_state=RANDOM_STATE,
        stratify=y_train_val
    )

    print(f"\nTraining rows: {len(X_train)}")
    print(f"Validation rows: {len(X_val)}")
    print(f"Testing rows: {len(X_test)}")

    # Train models

    trained_models = train_models(
        X_train,
        y_train
    )

    # Evaluate models

    best_model, best_name = evaluate_models(
        trained_models,
        X_val,
        y_val
    )

    # Final threshold selected for initial testing

    selected_threshold = 0.40

    # Evaluate on untouched test dataset

    performance_results = evaluate_final_test(
        best_model,
        X_test,
        y_test,
        selected_threshold,
        best_name
    )
    
    # Compare thresholds for Logistic Regression

    if "Logistic Regression" in trained_models:

        compare_thresholds(
            trained_models["Logistic Regression"],
            X_val,
            y_val
        )

    # Save complete model artifact
    # Threshold is set to 0.50 for now.
    # We will update it after reviewing threshold results.

    model_artifact = {
        "model": best_model,
        "model_name": best_name,
        "threshold": selected_threshold,
        "target": "accident",
        "random_state": RANDOM_STATE
    }

    joblib.dump(
        model_artifact,
        MODEL_PATH
    )

    with PERFORMANCE_PATH.open("w", encoding="utf-8") as performance_file:
        json.dump(performance_results, performance_file, indent=2)

    print("\n" + "=" * 50)
    print("MODEL SAVED SUCCESSFULLY")
    print("=" * 50)

    print(f"Best Model: {best_name}")
    print(f"Model File: {MODEL_PATH}")
    print(f"Performance File: {PERFORMANCE_PATH}")
    print(f"Current Threshold: {selected_threshold:.2f}")


# ----------------------------------------------------
# 8. EXECUTION
# ----------------------------------------------------

if __name__ == "__main__":

    main()
