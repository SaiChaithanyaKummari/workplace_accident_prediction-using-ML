
from pathlib import Path
import math

import joblib
import pandas as pd
import json
import re

from flask import Flask, request, jsonify
from flask_cors import CORS


# --------------------------------------------------
# 1. INITIALIZE FLASK
# --------------------------------------------------

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:8080",
                "http://127.0.0.1:8080",
                "https://workplace-accident-prediction-using-vercel.app",
                re.compile(r"https://.*\.vercel\.app")
            ]
        }
    }
)


# --------------------------------------------------
# 2. LOAD TRAINED MODEL
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "accident_model.joblib"
DATASET_PATH = BASE_DIR / "accidents.csv"
PERFORMANCE_PATH = BASE_DIR / "model_performance.json"

model = None
threshold = None
model_name = "Unavailable"
model_error = None

try:
    model_artifact = joblib.load(MODEL_PATH)

    if not isinstance(model_artifact, dict):
        raise ValueError("model artifact must be a dictionary")

    model = model_artifact["model"]
    threshold = model_artifact["threshold"]
    model_name = model_artifact["model_name"]

    if not hasattr(model, "predict_proba"):
        raise ValueError("model does not support predict_proba")

    if (
        isinstance(threshold, bool)
        or not isinstance(threshold, (int, float))
        or not math.isfinite(float(threshold))
        or not 0 <= float(threshold) <= 1
    ):
        raise ValueError("threshold must be a finite number between 0 and 1")

    if not isinstance(model_name, str) or not model_name.strip():
        raise ValueError("model_name must be a non-empty string")

    threshold = float(threshold)

except Exception as error:
    model_error = f"Unable to load model artifact: {error}"

FEATURE_COLUMNS = [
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
    "safety_score"
]


# --------------------------------------------------
# 3. HEALTH CHECK
# --------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():

    if model_error:
        return jsonify({
            "status": "error",
            "error": model_error
        }), 503

    return jsonify({
        "status": "success",
        "message": "Workplace Accident Prediction API is running",
        "model": model_name,
        "threshold": threshold
    })


# --------------------------------------------------
# 4. SINGLE ACCIDENT PREDICTION
# --------------------------------------------------

@app.route("/api/predict", methods=["POST"])
def predict():

    if model_error:
        return jsonify({
            "status": "error",
            "error": model_error
        }), 503

    try:

        if not request.is_json:
            return jsonify({
                "error": "Request Content-Type must be application/json"
            }), 415

        data = request.get_json(silent=True)

        if data is None:
            return jsonify({
                "error": "Request body must contain valid JSON"
            }), 400

        if not isinstance(data, dict):
            return jsonify({
                "error": "JSON body must be an object"
            }), 400

        required_fields = [
            "age",
            "experience",
            "hoursWorked",
            "siteType",
            "weather",
            "previousIncidents",
            "ppeProvided",
            "trainingHours",
            "shiftType",
            "machineryUsed",
            "safetyScore"
        ]

        missing_fields = []

        for field in required_fields:
            if field not in data or data[field] is None:
                missing_fields.append(field)
            elif isinstance(data[field], str) and not data[field].strip():
                missing_fields.append(field)

        if missing_fields:
            return jsonify({
                "error": "Missing required fields",
                "fields": missing_fields
            }), 400

        numeric_fields = {
            "age": (18, 70),
            "experience": (0, 50),
            "hoursWorked": (0, 16),
            "previousIncidents": (0, 100),
            "trainingHours": (0, 100),
            "safetyScore": (0, 100)
        }

        invalid_fields = []

        for field, (minimum, maximum) in numeric_fields.items():
            value = data[field]

            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(float(value))
                or not minimum <= float(value) <= maximum
            ):
                invalid_fields.append(
                    f"{field} must be a finite number between {minimum} and {maximum}"
                )

        for field in ["ppeProvided", "machineryUsed"]:
            if not isinstance(data[field], bool):
                invalid_fields.append(f"{field} must be a boolean")

        categorical_values = {
            "siteType": {"construction", "industrial", "warehouse"},
            "weather": {"clear", "rain", "wind", "snow"},
            "shiftType": {"day", "night"}
        }

        for field, allowed_values in categorical_values.items():
            value = data[field]

            if not isinstance(value, str):
                invalid_fields.append(f"{field} must be a string")
            elif value.lower() not in allowed_values:
                invalid_fields.append(
                    f"{field} must be one of: {', '.join(sorted(allowed_values))}"
                )

        if invalid_fields:
            return jsonify({
                "error": "Invalid input",
                "details": invalid_fields
            }), 400

        # Convert React form data into ML model columns

        input_data = {
            "age": float(data["age"]),

            "experience_years": float(data["experience"]),

            "hours_worked": float(data["hoursWorked"]),

            "site_type": data["siteType"].lower(),

            "weather": data["weather"].lower(),

            "previous_incidents": float(data["previousIncidents"]),

            "PPE_provided": (
                "yes" if data["ppeProvided"] else "no"
            ),

            "training_hours": float(data["trainingHours"]),

            "shift_type": data["shiftType"].lower(),

            "machinery_used": (
                "yes" if data["machineryUsed"] else "no"
            ),

            "safety_score": float(data["safetyScore"])
        }

        # Create DataFrame in the exact training feature order

        input_df = pd.DataFrame(
            [input_data],
            columns=FEATURE_COLUMNS
        )

        # Predict accident probability

        probability = model.predict_proba(input_df)[0][1]

        probability_percentage = round(
            float(probability) * 100, 2
        )

        # Apply saved classification threshold

        accident_prediction = int(probability >= threshold)

        # Display risk category

        if probability_percentage < 30:
            risk = "low"

        elif probability_percentage < 60:
            risk = "medium"

        else:
            risk = "high"

        return jsonify({

            "status": "success",

            "model": model_name,

            "probability": probability_percentage,

            "risk": risk,

            "accident_prediction": accident_prediction,

            "threshold": threshold

        })

    except Exception as error:

        return jsonify({
            "status": "error",
            "error": f"Prediction failed: {error}"
        }), 500


# --------------------------------------------------
# 5. DATASET ANALYTICS
# --------------------------------------------------

@app.route("/api/analytics", methods=["GET"])
def analytics():

    if not DATASET_PATH.is_file():
        return jsonify({
            "status": "error",
            "error": f"Dataset file not found: {DATASET_PATH.name}"
        }), 404

    try:
        dataset = pd.read_csv(DATASET_PATH)

    except Exception as error:
        return jsonify({
            "status": "error",
            "error": f"Unable to read dataset: {error}"
        }), 422

    required_columns = {
        "site_type",
        "weather",
        "shift_type",
        "safety_score",
        "accident"
    }

    missing_columns = sorted(required_columns - set(dataset.columns))

    if missing_columns:
        return jsonify({
            "status": "error",
            "error": "Dataset is missing required columns",
            "fields": missing_columns
        }), 422

    if dataset.empty:
        return jsonify({
            "status": "error",
            "error": "Dataset contains no records"
        }), 422

    try:
        accident_values = pd.to_numeric(dataset["accident"], errors="raise")

        if accident_values.isna().any() or not accident_values.isin([0, 1]).all():
            raise ValueError("accident values must be 0 or 1")

        safety_scores = pd.to_numeric(
            dataset["safety_score"],
            errors="raise"
        )

        if safety_scores.isna().any() or not safety_scores.map(math.isfinite).all():
            raise ValueError("safety_score values must be finite numbers")

        categorical_columns = ["site_type", "weather", "shift_type"]

        for column in categorical_columns:
            values = dataset[column]

            if values.isna().any() or values.astype(str).str.strip().eq("").any():
                raise ValueError(f"{column} contains missing or empty values")

        accident_mask = accident_values.eq(1)
        accident_count = int(accident_mask.sum())
        total_records = len(dataset)
        non_accident_count = total_records - accident_count

        accident_percentage = round(
            (accident_count / total_records) * 100,
            2
        )
        non_accident_percentage = round(
            (non_accident_count / total_records) * 100,
            2
        )

        accident_counts_by_category = {}

        for column in categorical_columns:
            category_counts = (
                dataset.assign(_accident=accident_values)
                .groupby(column, sort=True)["_accident"]
                .sum()
            )
            accident_counts_by_category[column] = {
                str(category): int(count)
                for category, count in category_counts.items()
            }

        accident_safety_average = (
            float(safety_scores[accident_mask].mean())
            if accident_count > 0
            else None
        )
        non_accident_safety_average = (
            float(safety_scores[~accident_mask].mean())
            if non_accident_count > 0
            else None
        )

        return jsonify({
            "status": "success",
            "dataset": "accidents.csv",
            "summary": {
                "total_records": total_records,
                "total_accidents": accident_count,
                "total_non_accidents": non_accident_count,
                "accident_percentage": accident_percentage,
                "non_accident_percentage": non_accident_percentage
            },
            "accident_counts_by": accident_counts_by_category,
            "average_safety_score": {
                "accident_records": (
                    round(accident_safety_average, 2)
                    if accident_safety_average is not None
                    else None
                ),
                "non_accident_records": (
                    round(non_accident_safety_average, 2)
                    if non_accident_safety_average is not None
                    else None
                )
            }
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "error": f"Invalid dataset contents: {error}"
        }), 422


# --------------------------------------------------
# 6. MODEL PERFORMANCE
# --------------------------------------------------

@app.route("/api/model-performance", methods=["GET"])
def model_performance():

    if not PERFORMANCE_PATH.is_file():
        return jsonify({
            "status": "error",
            "error": f"Model performance file not found: {PERFORMANCE_PATH.name}"
        }), 404

    try:
        with PERFORMANCE_PATH.open("r", encoding="utf-8") as performance_file:
            performance = json.load(performance_file)

    except Exception as error:
        return jsonify({
            "status": "error",
            "error": f"Unable to read model performance artifact: {error}"
        }), 422

    if not isinstance(performance, dict):
        return jsonify({
            "status": "error",
            "error": "Model performance artifact must be a JSON object"
        }), 422

    required_sections = {
        "model_name",
        "threshold",
        "metrics",
        "confusion_matrix",
        "roc_curve",
        "test_sample_count",
        "evaluation_dataset"
    }

    missing_sections = sorted(required_sections - set(performance))

    if missing_sections:
        return jsonify({
            "status": "error",
            "error": "Model performance artifact is missing required fields",
            "fields": missing_sections
        }), 422

    try:
        metrics = performance["metrics"]
        confusion_matrix_data = performance["confusion_matrix"]
        roc_curve_data = performance["roc_curve"]

        required_metrics = {"accuracy", "precision", "recall", "f1_score", "roc_auc"}
        required_matrix = {"tn", "fp", "fn", "tp"}

        if not required_metrics.issubset(metrics):
            raise ValueError("metrics section is incomplete")

        if not required_matrix.issubset(confusion_matrix_data):
            raise ValueError("confusion_matrix section is incomplete")

        if not isinstance(performance["model_name"], str) or not performance["model_name"].strip():
            raise ValueError("model_name must be a non-empty string")

        if not isinstance(performance["evaluation_dataset"], dict):
            raise ValueError("evaluation_dataset must be an object")

        if not isinstance(roc_curve_data, dict):
            raise ValueError("roc_curve must be an object")

        fpr = roc_curve_data.get("fpr")
        tpr = roc_curve_data.get("tpr")

        if not isinstance(fpr, list) or not isinstance(tpr, list):
            raise ValueError("ROC curve coordinates must be lists")

        if len(fpr) != len(tpr) or not fpr:
            raise ValueError("ROC curve coordinate lists must be non-empty and equal in length")

        for coordinate in fpr + tpr:
            if (
                isinstance(coordinate, bool)
                or not isinstance(coordinate, (int, float))
                or not math.isfinite(float(coordinate))
                or not 0 <= float(coordinate) <= 1
            ):
                raise ValueError("ROC curve coordinates must be finite values between 0 and 1")

        if fpr[0] != 0 or tpr[0] != 0 or fpr[-1] != 1 or tpr[-1] != 1:
            raise ValueError("ROC curve must start at (0,0) and end at (1,1)")

        for field in required_metrics:
            value = metrics[field]

            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(float(value))
                or not 0 <= float(value) <= 1
            ):
                raise ValueError(f"{field} must be a finite number between 0 and 1")

        for field in required_matrix:
            value = confusion_matrix_data[field]

            if isinstance(value, bool) or not isinstance(value, int) or value < 0:
                raise ValueError(f"{field} must be a non-negative integer")

        if (
            isinstance(performance["threshold"], bool)
            or not isinstance(performance["threshold"], (int, float))
            or not math.isfinite(float(performance["threshold"]))
            or not 0 <= float(performance["threshold"]) <= 1
        ):
            raise ValueError("threshold must be a finite number between 0 and 1")

        if (
            isinstance(performance["test_sample_count"], bool)
            or not isinstance(performance["test_sample_count"], int)
            or performance["test_sample_count"] <= 0
        ):
            raise ValueError("test_sample_count must be a positive integer")

        return jsonify({
            "status": "success",
            **performance
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "error": f"Invalid model performance artifact: {error}"
        }), 422


# --------------------------------------------------
# 8. RUN SERVER
# --------------------------------------------------

if __name__ == "__main__":

    print("\nWORKPLACE ACCIDENT PREDICTION API")
    print("=" * 45)

    print("Model:", model_name)
    print("Threshold:", threshold)

    print("\nAPI running at http://127.0.0.1:5000")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
