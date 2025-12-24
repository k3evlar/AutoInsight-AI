# 🚀 Quick Start Guide - AutoInsight AI

Get up and running with AutoInsight AI in 5 minutes!

## Prerequisites Checklist

Before you begin, ensure you have:
- [ ] Python 3.9 or higher installed
- [ ] Node.js 18+ or Bun 1.0+ installed
- [ ] Git installed
- [ ] A Groq API key (optional, for AI features)

## 🎬 Step-by-Step Setup

### Step 1: Clone the Repository (1 min)

```bash
git clone https://github.com/yourusername/autoinsight-ai.git
cd autoinsight-ai
```

### Step 2: Backend Setup (2 min)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment (optional)
cp .env.example .env
# Edit .env and add your GROQ_API_KEY if you have one

# Start the backend server
uvicorn main:app --reload --port 8000
```

✅ Backend running at: `http://localhost:8000`

### Step 3: Frontend Setup (2 min)

Open a **new terminal** window:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
bun install
# or: npm install

# Start development server
bun run dev
# or: npm run dev
```

✅ Frontend running at: `http://localhost:5173`

## 🎯 Your First Analysis

### 1. Upload a Dataset
- Open `http://localhost:5173` in your browser
- Click **"Upload"** in the sidebar
- Select any CSV or XLSX file
- Wait for the upload to complete

### 2. Check Data Health
- Navigate to **"Data Health"** page
- Review the health score and issues
- Understand what needs cleaning

### 3. Clean Your Data
- Go to **"Cleaning"** page
- Click **"Clean Data"** button
- Review the cleaning summary

### 4. Explore Insights
- **Visual Insights**: View charts and graphs
- **ML Insights**: See model predictions
- **Chat**: Ask questions about your data (requires API key)

### 5. Download Results
- Go to **"Reports"** page
- Download cleaned CSV
- Download analysis report

## 🎓 Example Datasets to Try

### Customer Churn Dataset
Perfect for classification analysis:
```
CustomerId, Gender, Age, Tenure, MonthlyCharges, Churn
1, Male, 42, 24, 70.50, Yes
2, Female, 38, 12, 52.30, No
...
```

### Sales Dataset
Great for clustering and pattern discovery:
```
Date, Product, Quantity, Revenue, Region
2024-01-01, Widget A, 50, 500, North
2024-01-02, Widget B, 30, 450, South
...
```

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is available
# Windows:
netstat -ano | findstr :8000
# macOS/Linux:
lsof -i :8000

# Try a different port
uvicorn main:app --reload --port 8001
```

### Frontend won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules
bun install  # or npm install
```

### Chat not working
- Make sure you have added your `GROQ_API_KEY` in `backend/.env`
- Restart the backend server after adding the key
- Get a free API key at: https://console.groq.com

### "Module not found" errors
```bash
# Reinstall Python dependencies
cd backend
pip install -r requirements.txt --upgrade

# Reinstall Node dependencies
cd frontend
rm -rf node_modules
bun install  # or npm install
```

## 📚 Next Steps

Now that you're set up:

1. **Read the full README**: Learn about all features
2. **Try different datasets**: Experiment with various data types
3. **Explore the API**: Visit `http://localhost:8000/docs`
4. **Customize**: Modify the code to fit your needs
5. **Contribute**: Check out [CONTRIBUTING.md](CONTRIBUTING.md)

## 🆘 Need Help?

- **Documentation**: Check the [main README](README.md)
- **Issues**: Report bugs on [GitHub Issues](https://github.com/yourusername/autoinsight-ai/issues)
- **Chat Setup**: See [CHAT_SETUP.md](backend/CHAT_SETUP.md)
- **AI Features**: Read [AI_SUMMARY_FEATURE.md](AI_SUMMARY_FEATURE.md)

## 🎉 You're All Set!

Welcome to AutoInsight AI! Start analyzing your data and discover insights automatically.

Happy analyzing! 📊✨
