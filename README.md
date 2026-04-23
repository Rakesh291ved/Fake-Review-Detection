# Fake Reviews Detection System

A comprehensive full-stack application designed to detect fraudulent reviews using a hybrid approach of Machine Learning, Rule-Based Scoring, and Generative AI (Google Gemini).

## 🚀 Features

- **Multi-Layer Detection**: Combines traditional ML models, rule-based heuristics, and advanced LLM analysis.
- **Explainable AI (XAI)**: Provides detailed reasoning why a review is flagged as fake.
- **Bulk Processing**: Support for CSV uploads to analyze multiple reviews simultaneously.
- **Interactive UI**: Modern, responsive dashboard built with React and Vite.
- **Real-time Scoring**: Instant feedback on review authenticity.

---

## 🛠️ Project Structure

The project is divided into three main components:

1.  **Frontend**: React (Vite) application for the user interface.
2.  **Backend-Node**: Express.js server that acts as a bridge and integrates Google Gemini AI.
3.  **ML-Service**: Python (Flask) microservice that runs the pre-trained Scikit-Learn model.

---

## 🚦 Getting Started

### Prerequisites

- **Node.js**: v18 or higher
- **Python**: v3.9 or higher
- **Google Gemini API Key**: [Get one here](https://aistudio.google.com/app/apikey)

---

### 1. ML Service Setup (Flask)

The ML service handles the core classification using a trained model.

```bash
cd ml-service
# (Optional) Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the service
python app.py
```
*The service will start on `http://localhost:5000`.*

---

### 2. Backend Setup (Node.js)

The backend orchestrates the detection flow and interacts with the Gemini API.

```bash
cd backend-node
# Install dependencies
npm install
```

**Configuration**: Create a `.env` file in the `backend-node` directory (or update the existing one):
```env
GEMINI_API_KEY=your_api_key_here
FLASK_SERVICE_URL=http://127.0.0.1:5000
PORT=3001
```

**Run the server**:
```bash
node index.js
```
*The server will start on `http://localhost:3001`.*

---

### 3. Frontend Setup (React)

The interactive dashboard for users.

```bash
cd frontend
# Install dependencies
npm install

# Run the development server
npm run dev
```
*Open `http://localhost:5180` in your browser.*

---

## 📊 How it Works

1.  **Input**: User enters a review or uploads a CSV.
2.  **ML Layer**: The Flask service cleans the text and uses a `Random Forest` (or similar) model to predict authenticity.
3.  **Rule Layer**: Heuristic analysis checks for patterns like excessive punctuation, repeated words, and suspicious phrases.
4.  **AI Layer**: The Node.js backend sends the review to **Google Gemini** for deep semantic analysis and reasoning.
5.  **Result**: The frontend displays a consolidated score and detailed explanation.

---

## 📝 Troubleshooting

- **CORS Errors**: Ensure both backend and ML services are running before starting investigations.
- **Port Conflict**: If port 3001, 5000, or 5180 is taken, update the respective config files.
- **Module Not Found**: Ensure you have run `npm install` or `pip install` in the respective directories.

---

## 🛡️ License

This project is part of a Final Year Project. All rights reserved.
