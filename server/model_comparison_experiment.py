#!/usr/bin/env python3

import json
from pathlib import Path

import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split

from workplace_accident_prediction import (
    RANDOM_STATE,
    create_pipeline,
    validate_dataset,
)


BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "accidents.csv"
RESULTS_PATH = BASE_DIR / "model_comparison_results.json"

THRESHOLDS = [0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60]


def calculate_metrics(y_true, predictions, probabilities):
    tn, fp, fn, tp = confusion_matrix(
        y_true,
        predictions,
        labels=[0, 1],
    ).ravel()

    return {
        "accuracy": float(accuracy_score(y_true, predictions)),
        "precision": float(precision_score(y_true, predictions, zero_division=0)),
        "recall": float(recall_score(y_true, predictions, zero_division=0)),
        "f1_score": float(f1_score(y_true, predictions, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_true, probabilities)),
        "confusion_matrix": {
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp),
        },
    }


def evaluate_threshold(model, X, y, threshold):
    probabilities = model.predict_proba(X)[:, 1]
    predictions = (probabilities >= threshold).astype(int)
    return calculate_metrics(y, predictions, probabilities)


def select_validation_threshold(model, X_val, y_val):
    candidates = []

    for threshold in THRESHOLDS:
        metrics = evaluate_threshold(model, X_val, y_val, threshold)
        candidates.append({
            "threshold": threshold,
            "metrics": metrics,
        })

    return max(
        candidates,
        key=lambda candidate: (
            candidate["metrics"]["f1_score"],
            candidate["metrics"]["precision"],
            candidate["metrics"]["recall"],
            -candidate["threshold"],
        ),
    )


def main():
    dataset = validate_dataset(pd.read_csv(DATASET_PATH))
    X = dataset.drop(columns=["accident"])
    y = dataset["accident"]

    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=RANDOM_STATE,
        stratify=y,
    )

    X_train, X_val, y_train, y_val = train_test_split(
        X_train_val,
        y_train_val,
        test_size=0.25,
        random_state=RANDOM_STATE,
        stratify=y_train_val,
    )

    algorithms = {
        "Logistic Regression": LogisticRegression(
            max_iter=3000,
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=200,
            random_state=RANDOM_STATE,
        ),
    }

    validation_results = {}
    trained_models = {}

    for name, algorithm in algorithms.items():
        pipeline = create_pipeline(algorithm)
        pipeline.fit(X_train, y_train)
        trained_models[name] = pipeline

        selected = select_validation_threshold(pipeline, X_val, y_val)
        validation_results[name] = {
            "selected_threshold": selected["threshold"],
            "metrics": selected["metrics"],
            "threshold_candidates": [
                {
                    "threshold": threshold,
                    "accuracy": evaluate_threshold(
                        pipeline,
                        X_val,
                        y_val,
                        threshold,
                    )["accuracy"],
                    "precision": evaluate_threshold(
                        pipeline,
                        X_val,
                        y_val,
                        threshold,
                    )["precision"],
                    "recall": evaluate_threshold(
                        pipeline,
                        X_val,
                        y_val,
                        threshold,
                    )["recall"],
                    "f1_score": evaluate_threshold(
                        pipeline,
                        X_val,
                        y_val,
                        threshold,
                    )["f1_score"],
                }
                for threshold in THRESHOLDS
            ],
        }

    selected_model_name = max(
        validation_results,
        key=lambda name: (
            validation_results[name]["metrics"]["f1_score"],
            validation_results[name]["metrics"]["precision"],
            validation_results[name]["metrics"]["recall"],
        ),
    )
    selected_threshold = validation_results[selected_model_name]["selected_threshold"]
    selected_model = trained_models[selected_model_name]

    test_metrics = evaluate_threshold(
        selected_model,
        X_test,
        y_test,
        selected_threshold,
    )

    results = {
        "experiment": "validation-selected model comparison",
        "dataset": "accidents.csv",
        "dataset_synthetic": True,
        "split": {
            "training": 0.60,
            "validation": 0.20,
            "test": 0.20,
            "random_state": RANDOM_STATE,
            "stratified": True,
        },
        "sample_counts": {
            "training": int(len(X_train)),
            "validation": int(len(X_val)),
            "test": int(len(X_test)),
        },
        "threshold_selection": {
            "candidates": THRESHOLDS,
            "selection_rule": "Highest validation F1-score; ties favor precision, recall, then lower threshold",
        },
        "model_selection": {
            "rule": "Highest validation F1-score; ties favor precision, then recall",
            "selected_model": selected_model_name,
            "selected_threshold": selected_threshold,
        },
        "validation_results": validation_results,
        "held_out_test_selected_model": {
            "model": selected_model_name,
            "threshold": selected_threshold,
            "metrics": test_metrics,
        },
        "production_artifact": {
            "path": "accident_model.joblib",
            "modified": False,
            "note": "Experimental comparison did not overwrite the production model artifact.",
        },
    }

    with RESULTS_PATH.open("w", encoding="utf-8") as results_file:
        json.dump(results, results_file, indent=2)

    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
