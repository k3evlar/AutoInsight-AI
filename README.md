# 🚀 AutoInsight AI

<div align="center">

![AutoInsight AI](https://img.shields.io/badge/AutoInsight-AI-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.9+-green?style=for-the-badge&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-18.3+-61DAFB?style=for-the-badge&logo=react)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**An End-to-End Automated AI & Data Intelligence Platform**

*Transform messy, real-world datasets into clean, actionable insights with minimal human intervention*

[Features](#-features) • [Demo](#-demo) • [Installation](#-installation) • [Usage](#-usage) • [API](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔍 Overview

**AutoInsight AI** is an intelligent data analysis platform designed for non-technical decision makers who need quick, reliable insights from their data without deep technical knowledge. The system automatically:

- 🧹 Cleans and preprocesses messy datasets
- 📊 Performs comprehensive exploratory data analysis (EDA)
- 🤖 Selects and applies appropriate machine learning models
- 💬 Enables natural language conversations about your data
- 📝 Generates executive summaries and detailed reports
- 📥 Provides downloadable cleaned datasets and insights

Whether you're analyzing customer churn, sales data, or any tabular dataset, AutoInsight AI handles the complexity while you focus on business decisions.

---

## ✨ Features

### 🎯 Core Capabilities

| Feature | Description |
|---------|-------------|
| **📂 Smart Data Upload** | Support for CSV and XLSX files with automatic format detection |
| **🔍 Data Health Analysis** | Comprehensive data quality assessment with health scores |
| **🧹 Intelligent Cleaning** | Automated handling of missing values, duplicates, and outliers |
| **📊 Visual Insights** | Interactive charts and visualizations for data exploration |
| **🤖 Auto-ML Engine** | Automatic model selection (Classification/Clustering) based on data characteristics |
| **💬 AI Chat Assistant** | Ask questions about your data in natural language (powered by Groq) |
| **📝 Executive Summaries** | AI-generated business-friendly summaries and recommendations |
| **📥 Export Capabilities** | Download cleaned datasets and comprehensive reports |

### 🎨 User Experience

- **Zero Configuration**: No manual parameter tuning required
- **Interactive Dashboard**: Modern, responsive UI built with React and shadcn/ui
- **Real-time Progress**: Live updates during processing
- **Multi-Page Navigation**: Organized workflow across dedicated pages
- **Mobile Responsive**: Works seamlessly on all device sizes

### 🧠 ML Intelligence

The platform intelligently decides between:
- **Classification**: When target variable is detected (predicts categories)
- **Clustering**: When no target exists (discovers patterns)
- **Automatic Feature Engineering**: Smart handling of categorical and numerical features

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18.3+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query)
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Python)
- **Data Processing**: Pandas, NumPy
- **Machine Learning**: Scikit-learn
- **AI/LLM**: OpenAI SDK (Groq API compatible)
- **Server**: Uvicorn (ASGI)

### Development Tools
- **Package Manager**: Bun (frontend), pip (backend)
- **Linting**: ESLint
- **Type Checking**: TypeScript

---

## 🏗 Architecture

```mermaid
graph TB
    A[User] -->|Uploads CSV/XLSX| B[React Frontend]
    B -->|HTTP Requests| C[FastAPI Backend]
    C -->|1. Validate| D[Data Validator]
    C -->|2. Analyze| E[Health Check Engine]
    C -->|3. Clean| F[Data Cleaning Pipeline]
    C -->|4. Process| G[EDA Engine]
    C -->|5. ML| H[Auto-ML Engine]
    H -->|Classification| I[Random Forest/Logistic Regression]
    H -->|Clustering| J[K-Means]
    C -->|6. Insights| K[AI Summary Generator]
    K -->|Groq API| L[LLM]
    C -->|7. Chat| M[Conversational AI]
    M -->|Groq API| L
    C -->|Results| B
    B -->|Display| A
```

### System Flow

```
┌─────────────┐
│  Upload     │
│  Dataset    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Health     │
│  Analysis   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Automated  │
│  Cleaning   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  EDA &      │
│  Insights   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  ML Model   │
│  Training   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Executive  │
│  Summary    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Download   │
│  & Export   │
└─────────────┘
```

---

## 🚀 Installation

### Prerequisites

- **Python**: 3.9 or higher
- **Node.js**: 18+ or **Bun**: 1.0+
- **Git**: For cloning the repository

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/autoinsight-ai.git
   cd autoinsight-ai
   ```

2. **Navigate to backend directory**
   ```bash
   cd backend
   ```

3. **Create virtual environment** (recommended)
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure environment variables**
   ```bash
   # Create .env file
   cp .env.example .env
   
   # Edit .env and add your API key
   # GROQ_API_KEY=your-groq-api-key-here
   ```

6. **Run the backend server**
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   
   The API will be available at `http://localhost:8000`
   
   📖 API Documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   # Using Bun (recommended)
   bun install
   
   # Or using npm
   npm install
   ```

3. **Run the development server**
   ```bash
   # Using Bun
   bun run dev
   
   # Or using npm
   npm run dev
   ```
   
   The app will be available at `http://localhost:5173`

---

## 📖 Usage

### Quick Start Guide

1. **Start both servers** (backend on :8000, frontend on :5173)

2. **Open the application** in your browser: `http://localhost:5173`

3. **Upload your dataset**
   - Click on "Upload" in the sidebar
   - Select a CSV or XLSX file
   - Wait for upload confirmation

4. **View Data Health**
   - Navigate to "Data Health" page
   - Review quality metrics and health score
   - Identify data issues

5. **Clean your data**
   - Go to "Cleaning" page
   - Click "Clean Data"
   - Review cleaning summary

6. **Explore insights**
   - **Visual Insights**: Interactive charts and visualizations
   - **ML Insights**: Model performance and predictions
   - **Reports**: Download comprehensive analysis reports

7. **Chat with your data**
   - Navigate to "Chat" page
   - Ask questions in natural language
   - Get AI-powered answers based on your dataset

8. **Download results**
   - Cleaned dataset (CSV)
   - Full analysis report (TXT)
   - Executive summary

### Example Datasets

Try these scenarios:
- **Customer Churn**: Predict which customers are likely to leave
- **Sales Analysis**: Discover patterns in transaction data
- **Employee Data**: Cluster employees by performance metrics
- **Marketing Campaigns**: Analyze campaign effectiveness

---

## 🔌 API Documentation

### Base URL
```
http://localhost:8000
```

### Core Endpoints

#### 1. Upload Dataset
```http
POST /upload
Content-Type: multipart/form-data

Parameters:
  file: File (CSV or XLSX)

Response:
{
  "file_id": "uuid",
  "filename": "data.csv",
  "shape": [1000, 15],
  "columns": ["col1", "col2", ...],
  "preview": [[...], [...], ...]
}
```

#### 2. Data Health Check
```http
GET /health-check?file_id={file_id}

Response:
{
  "health_score": 85.5,
  "issues": [...],
  "summary": {...}
}
```

#### 3. Clean Data
```http
POST /clean-data
Content-Type: application/json

Body:
{
  "file_id": "uuid"
}

Response:
{
  "success": true,
  "cleaned_file_id": "uuid",
  "summary": {...}
}
```

#### 4. ML Insights
```http
GET /ml-insights?file_id={file_id}

Response:
{
  "ml_type": "classification",
  "model_used": "RandomForest",
  "accuracy": 0.87,
  "insights": [...],
  "feature_importance": {...}
}
```

#### 5. AI Chat
```http
POST /chat
Content-Type: application/json

Body:
{
  "file_id": "uuid",
  "question": "What is the average churn rate?",
  "conversation_id": "optional-uuid"
}

Response:
{
  "answer": "Based on the data analysis...",
  "conversation_id": "uuid"
}
```

#### 6. Executive Summary
```http
GET /ai-summary?file_id={file_id}

Response:
{
  "executive_summary": [...],
  "key_insights": [...],
  "risks_and_limitations": [...],
  "recommendations": [...],
  "health_score": 85.5
}
```

#### 7. Download Files
```http
GET /download-cleaned-csv?file_id={file_id}
GET /download-report?file_id={file_id}
```

### Interactive API Docs
Visit `http://localhost:8000/docs` for interactive Swagger UI documentation.

---

## 📁 Project Structure

```
AutoInsight-AI/
├── backend/
│   ├── main.py                 # FastAPI application & all endpoints
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # Environment variables (API keys)
│   ├── data/                   # Uploaded datasets
│   │   └── cleaned/           # Cleaned datasets
│   ├── reports/               # Generated reports
│   └── __pycache__/           # Python cache
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── ui/           # shadcn/ui components
│   │   │   ├── layout/       # Layout components
│   │   │   └── shared/       # Shared components
│   │   ├── pages/            # Page components
│   │   │   ├── Index.tsx
│   │   │   ├── UploadPage.tsx
│   │   │   ├── DataHealthPage.tsx
│   │   │   ├── CleaningPage.tsx
│   │   │   ├── VisualInsightsPage.tsx
│   │   │   ├── MLInsightsPage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   └── ReportsPage.tsx
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility functions
│   │   ├── App.tsx           # Root component
│   │   └── main.tsx          # Entry point
│   ├── public/               # Static assets
│   ├── package.json          # Dependencies
│   ├── vite.config.ts        # Vite configuration
│   └── tailwind.config.ts    # Tailwind configuration
│
├── README.md                  # This file
├── AI_SUMMARY_FEATURE.md     # AI summary documentation
├── CHAT_SETUP.md             # Chat feature setup guide
├── PRODUCT_DECISIONS.md      # Product decisions log
└── PROJECT_REPORT.md         # Project report
```

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Groq API Key (for AI Chat & Summaries)
GROQ_API_KEY=your-groq-api-key-here

# Optional: Adjust these if needed
# DATA_DIR=data
# CLEANED_DIR=data/cleaned
# REPORTS_DIR=reports
```

### Getting API Keys

#### Groq API (Required for Chat & AI Summaries)
1. Visit [https://console.groq.com](https://console.groq.com)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key
5. Copy and paste into `.env`

> **Note**: Without the Groq API key, the chat and AI summary features will be disabled, but all other features will work normally.

### Frontend Configuration

If your backend runs on a different port, update the API base URL in the frontend code (typically in API service files).

---

## 🎯 Key Features Explained

### 1. Smart Data Health Analysis
- Detects missing values, duplicates, outliers
- Calculates overall health score (0-100)
- Provides actionable recommendations

### 2. Automated Cleaning Pipeline
- **Missing Values**: Median/Mode imputation based on data type
- **Duplicates**: Automatic detection and removal
- **Outliers**: IQR-based detection and handling
- **Type Conversion**: Automatic dtype optimization

### 3. ML Decision Engine
The system automatically chooses between:

| Scenario | ML Type | Models Used |
|----------|---------|-------------|
| Target column exists + Classification task | Classification | Random Forest, Logistic Regression |
| No target / Unsupervised | Clustering | K-Means (k=3) |

### 4. AI-Powered Chat
- Context-aware responses using Groq LLM
- Understands your dataset structure
- Provides statistical answers
- Maintains conversation history

### 5. Executive Summaries
- Business-friendly language
- Key insights and patterns
- Risk assessment
- Actionable recommendations

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Reporting Bugs
- Use GitHub Issues
- Include detailed reproduction steps
- Attach sample datasets if possible

### Feature Requests
- Open an issue with the `enhancement` label
- Describe the use case
- Explain expected behavior

### Pull Requests
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style
- Write clear commit messages
- Add tests for new features
- Update documentation as needed

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - Initial work - [@yourusername](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- Built with [FastAPI](https://fastapi.tiangolo.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- AI powered by [Groq](https://groq.com/)
- Icons from [Lucide](https://lucide.dev/)

---

## 📧 Contact & Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/autoinsight-ai/issues)
- **Email**: your.email@example.com
- **Documentation**: [Wiki](https://github.com/yourusername/autoinsight-ai/wiki)

---

## 🗺 Roadmap

### Upcoming Features
- [ ] PDF report generation
- [ ] More ML models (XGBoost, Neural Networks)
- [ ] Real-time collaboration
- [ ] API authentication & user management
- [ ] Data versioning
- [ ] Scheduled automated reports
- [ ] Integration with BI tools

### Future Enhancements
- [ ] Deep learning models
- [ ] Time series analysis
- [ ] Natural language data queries
- [ ] Advanced visualization options
- [ ] Multi-language support

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ for data enthusiasts

[Report Bug](https://github.com/yourusername/autoinsight-ai/issues) • [Request Feature](https://github.com/yourusername/autoinsight-ai/issues)

</div>

- **Server**: Uvicorn (ASGI)

### Development Tools
- **Package Manager**: Bun (frontend), pip (backend)
- **Linting**: ESLint
- **Type Checking**: TypeScript

---

## 🏗 Architecture
AutoInsight AI automatically detects:
- Whether a target variable exists
- The appropriate ML task:
  - Classification (supervised)
  - Clustering (unsupervised)

No manual configuration required.

---

## 📦 Tech Stack
- Python
- FastAPI
- Pandas, NumPy
- Scikit-learn
- React, TypeScript
- Tailwind CSS

---

## 🚀 Why This Project Matters
Most real-world data is messy. AutoInsight AI focuses on **real usability**, automation, and explainability rather than just model accuracy.
