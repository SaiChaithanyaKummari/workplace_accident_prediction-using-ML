# Workplace Accident Prediction & Risk Analysis Dashboard

A machine learning-driven application designed to predict and analyze workplace safety risks. This project combines a robust Python-based ML pipeline with a modern, interactive React dashboard to provide actionable safety insights.

## ✨ Key Features

- **Predictive Modeling**: Utilizes Random Forest and Gradient Boosting algorithms to predict accident probability based on environmental and operational factors.
- **Interactive Data Visualization**: Real-time charts and graphs powered by Recharts for analyzing safety scores, previous incidents, and risk trends.
- **Dynamic Risk Assessment**: User-friendly interface built with React and Shadcn UI for inputting workplace parameters and receiving instant risk predictions.
- **Automated ML Pipeline**: Python script for synthetic data generation, preprocessing (StandardScaling, OneHotEncoding), and model training/evaluation.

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

This generates `accidents.csv` and `accident_model.joblib`.

### 2. Frontend Dashboard

Install dependencies and start the development server from the `client/` folder:

```sh
cd client
npm install
npm run dev
```

## 📂 Project Structure

- `server/workplace_accident_prediction.py`: Core ML script for data generation and model training.
- `client/src/`: React frontend source code, including components, hooks, and pages.
- `server/accidents.csv`: The generated dataset used for training.
- `server/accident_model.joblib`: The serialized best-performing model and preprocessor.

---

Built with a focus on workplace safety and data-driven decision making.
