# Workplace Accident Prediction & Risk Analysis Dashboard

A machine learning-driven application designed to predict and analyze workplace safety risks. This project combines a robust Python-based ML pipeline with a modern, interactive React dashboard to provide actionable safety insights.

## ✨ Key Features

- **Predictive Modeling**: Uses Logistic Regression as the production model to estimate accident probability based on environmental and operational factors.
- **Experimental Model Comparison**: Random Forest and Gradient Boosting are evaluated in the experiment script for comparison only; they are not the production model.
- **Interactive Data Visualization**: Real-time charts and graphs powered by Recharts for analyzing safety scores, previous incidents, and risk trends.
- **Dynamic Risk Assessment**: User-friendly interface built with React and Shadcn UI for inputting workplace parameters and receiving instant risk predictions.
- **Automated ML Pipeline**: Python script for synthetic data generation, preprocessing (StandardScaling, OneHotEncoding), and model training/evaluation.
- **Synthetic Dataset**: The training dataset contains 5,000 synthetically generated records.

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Shadcn UI, Lucide React.
- **Machine Learning**: Python 3, Scikit-learn, Pandas, NumPy, Matplotlib, Seaborn.
- **State Management & Data Fetching**: TanStack Query (React Query).

## 🚀 Getting Started

### 1. Machine Learning Backend

Ensure Python is installed, then run the training script to generate the dataset and model:

```sh
pip install pandas numpy scikit-learn joblib matplotlib seaborn
python server\workplace_accident_prediction.py
```

This generates `server/accidents.csv` and `server/accident_model.joblib`.

### 2. Frontend Dashboard

Install dependencies and start the development server from the `client/` folder:

```sh
cd client
npm install
npm run dev
```

## 📊 Model Evaluation

The production model is Logistic Regression. The following held-out test results use a classification threshold of 0.4:

- Accuracy: 44.7%
- Precision: 24.3%
- Recall: 81.8%
- Test samples: 1,000
- Actual accident cases: 203
- True positives: 166
- False negatives: 37
- False positives: 516
- True negatives: 281

The model prioritizes detecting accidents, which produces a high recall and helps reduce missed accident cases. This also results in many false alarms because the model classifies more samples as accidents.

The dataset is synthetic and the metrics are not real-world validation. These results describe performance on the generated held-out test data only and should not be interpreted as evidence of real-world accuracy.

## 📂 Project Structure

- `server/workplace_accident_prediction.py`: Core ML script for data generation and model training.
- `client/src/`: React frontend source code, including components, hooks, and pages.
- `server/accidents.csv`: The generated dataset used for training.
- `server/accident_model.joblib`: The serialized Logistic Regression production model and preprocessor.

---

Built with a focus on workplace safety and data-driven decision making.
