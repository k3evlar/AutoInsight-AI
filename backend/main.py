from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import pandas as pd
import numpy as np
import os
import uuid
import glob
import json
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.cluster import KMeans
from openai import OpenAI
from dotenv import load_dotenv
from typing import List, Dict, Optional

# Load environment variables
load_dotenv()

# Initialize Groq client (uses OpenAI-compatible interface)
try:
    client = OpenAI(
        api_key=os.getenv("GROQ_API_KEY"),
        base_url="https://api.groq.com/openai/v1"
    )
    OPENAI_AVAILABLE = True
except:
    OPENAI_AVAILABLE = False
    print("Warning: Groq API not configured. Chat features will be limited.")

app = FastAPI(title="AutoInsight AI API")

# CORS (allow all origins for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = "data"
os.makedirs(DATA_DIR, exist_ok=True)
CLEANED_DIR = os.path.join(DATA_DIR, "cleaned")
os.makedirs(CLEANED_DIR, exist_ok=True)
REPORTS_DIR = "reports"
os.makedirs(REPORTS_DIR, exist_ok=True)

# Chat history storage (in-memory for now)
chat_history: Dict[str, List[Dict]] = {}

# Pydantic models for chat
class ChatMessage(BaseModel):
    file_id: str
    question: str
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    conversation_id: str
    data_summary: Optional[Dict] = None

@app.get("/health")
def health():
    return {"status": "Backend is running"}

@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    file_id = str(uuid.uuid4())
    file_path = os.path.join(DATA_DIR, f"{file_id}_{file.filename}")

    # Write file in chunks for large files
    with open(file_path, "wb") as f:
        while chunk := await file.read(1024 * 1024):  # Read 1MB at a time
            f.write(chunk)

    # Load dataset
    if file.filename.endswith(".csv"):
        df = pd.read_csv(file_path)
    elif file.filename.endswith((".xls", ".xlsx")):
        df = pd.read_excel(file_path)
    else:
        return {"error": "Unsupported file format"}

    return {
        "message": "File uploaded successfully",
        "file_id": file_id,
        "filename": file.filename,
        "rows": df.shape[0],
        "columns": df.shape[1],
        "column_names": list(df.columns)
    }

@app.get("/health-data")
def get_health_data(file_id: str):
    # Find the file with the given file_id
    file_pattern = os.path.join(DATA_DIR, f"{file_id}_*")
    files = glob.glob(file_pattern)
    
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = files[0]
    
    # Load dataset
    if file_path.endswith(".csv"):
        df = pd.read_csv(file_path)
    elif file_path.endswith((".xls", ".xlsx")):
        df = pd.read_excel(file_path)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")
    
    # Calculate health metrics
    total_cells = df.shape[0] * df.shape[1]
    missing_cells = df.isnull().sum().sum()
    missing_percentage = (missing_cells / total_cells * 100) if total_cells > 0 else 0
    duplicate_rows = df.duplicated().sum()
    memory_mb = df.memory_usage(deep=True).sum() / (1024 * 1024)
    health_score = max(0, 100 - missing_percentage)
    
    return {
        "rows": df.shape[0],
        "columns": df.shape[1],
        "missing_cells": int(missing_cells),
        "missing_percentage": round(missing_percentage, 2),
        "duplicate_rows": int(duplicate_rows),
        "memory_mb": round(memory_mb, 2),
        "health_score": round(health_score, 2)
    }

@app.post("/clean-data")
def clean_data(file_id: str):
    # Find the file with the given file_id
    file_pattern = os.path.join(DATA_DIR, f"{file_id}_*")
    files = glob.glob(file_pattern)
    
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = files[0]
    original_filename = os.path.basename(file_path)
    
    # Load dataset with proper encoding handling
    try:
        if file_path.endswith(".csv"):
            df = pd.read_csv(file_path, encoding='utf-8')
        elif file_path.endswith((".xls", ".xlsx")):
            df = pd.read_excel(file_path)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")
    except UnicodeDecodeError:
        # Try alternative encodings
        df = pd.read_csv(file_path, encoding='latin-1')
    
    original_rows = df.shape[0]
    missing_before = df.isnull().sum().sum()
    columns_fixed = []
    
    # 1. Clean column names (remove special chars, extra spaces)
    df.columns = df.columns.str.strip().str.replace(r'[^\w\s]', '', regex=True).str.replace(r'\s+', '_', regex=True)
    
    # 2. Remove columns that are entirely null or have >95% missing
    cols_to_drop = [col for col in df.columns if df[col].isnull().sum() / len(df) > 0.95]
    if cols_to_drop:
        df = df.drop(columns=cols_to_drop)
        columns_fixed.extend([f"{col} (removed - too many missing)" for col in cols_to_drop])
    
    # 3. Smart type detection and conversion
    for col in df.columns:
        if df[col].dtype == 'object':
            # Remove leading/trailing whitespace
            df[col] = df[col].apply(lambda x: x.strip() if isinstance(x, str) else x)
            
            # Try converting to datetime
            try:
                temp = pd.to_datetime(df[col], errors='coerce')
                if temp.notna().sum() / len(df) > 0.7:
                    df[col] = temp
                    columns_fixed.append(f"{col} (converted to datetime)")
                    continue
            except:
                pass
            
            # Try converting to numeric
            converted = pd.to_numeric(df[col], errors='coerce')
            if converted.notna().sum() / len(df) > 0.7:
                df[col] = converted
                columns_fixed.append(f"{col} (converted to numeric)")
    
    # 4. Advanced missing value imputation
    for col in df.columns:
        if df[col].isnull().any():
            missing_pct = df[col].isnull().sum() / len(df)
            
            if pd.api.types.is_numeric_dtype(df[col]):
                # For numeric: use median for small missing %, mean otherwise
                if missing_pct < 0.05:
                    df[col].fillna(df[col].mean(), inplace=True)
                else:
                    df[col].fillna(df[col].median(), inplace=True)
            elif pd.api.types.is_datetime64_any_dtype(df[col]):
                # For datetime: forward fill then backward fill
                df[col].fillna(method='ffill', inplace=True)
                df[col].fillna(method='bfill', inplace=True)
            else:
                # For categorical: use mode, or "Missing" if high %
                if missing_pct > 0.3:
                    df[col].fillna("Missing", inplace=True)
                else:
                    mode_val = df[col].mode()
                    if len(mode_val) > 0:
                        df[col].fillna(mode_val[0], inplace=True)
                    else:
                        df[col].fillna("Unknown", inplace=True)
            
            if col not in [c.split(' (')[0] for c in columns_fixed]:
                columns_fixed.append(f"{col} (imputed {int(missing_pct*100)}% missing)")
    
    # 5. Remove duplicate rows
    duplicates_detected = df.duplicated().sum()
    df = df.drop_duplicates(keep='first')
    duplicates_removed = int(duplicates_detected)
    
    # 6. Advanced outlier detection using Z-score AND IQR
    outliers_detected = 0
    outliers_capped = 0
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    
    for col in numeric_cols:
        # Skip if column has too few unique values (likely categorical)
        if df[col].nunique() < 10:
            continue
            
        # IQR Method
        Q1 = df[col].quantile(0.25)
        Q3 = df[col].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 3 * IQR  # More conservative (3x instead of 1.5x)
        upper_bound = Q3 + 3 * IQR
        
        # Z-score Method (for additional validation)
        z_scores = np.abs((df[col] - df[col].mean()) / df[col].std())
        z_outliers = z_scores > 3
        
        # Count outliers using both methods
        iqr_outliers = (df[col] < lower_bound) | (df[col] > upper_bound)
        combined_outliers = iqr_outliers & z_outliers  # Only cap if both methods agree
        
        outliers = combined_outliers.sum()
        outliers_detected += outliers
        
        # Cap outliers at percentiles (Winsorization)
        if outliers > 0:
            df.loc[df[col] < lower_bound, col] = df[col].quantile(0.05)
            df.loc[df[col] > upper_bound, col] = df[col].quantile(0.95)
            outliers_capped += outliers
            if col not in [c.split(' (')[0] for c in columns_fixed]:
                columns_fixed.append(f"{col} (capped {outliers} outliers)")
    
    # 5. Save cleaned dataset
    cleaned_path = os.path.join(CLEANED_DIR, original_filename)
    if file_path.endswith(".csv"):
        df.to_csv(cleaned_path, index=False)
    else:
        df.to_excel(cleaned_path, index=False)
    
    missing_after = df.isnull().sum().sum()
    missing_values_fixed = int(missing_before - missing_after)
    
    return {
        "original_rows": original_rows,
        "final_rows": df.shape[0],
        "missing_values_fixed": missing_values_fixed,
        "duplicates_removed": duplicates_removed,
        "outliers_capped": int(outliers_capped),
        "columns_fixed": columns_fixed
    }

@app.get("/download-cleaned")
def download_cleaned_data(file_id: str):
    # Find the cleaned file with the given file_id
    file_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
    files = glob.glob(file_pattern)
    
    if not files:
        raise HTTPException(status_code=404, detail="Cleaned file not found")
    
    cleaned_file_path = files[0]
    filename = os.path.basename(cleaned_file_path)
    
    return FileResponse(
        path=cleaned_file_path,
        media_type='text/csv',
        filename=filename
    )

@app.get("/eda-data")
def get_eda_data(file_id: str):
    # Find the cleaned file with the given file_id
    file_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
    files = glob.glob(file_pattern)
    
    if not files:
        raise HTTPException(status_code=404, detail="Cleaned file not found")
    
    cleaned_file_path = files[0]
    
    # Load the cleaned dataset
    df = pd.read_csv(cleaned_file_path)
    
    # Identify numeric and categorical columns
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
    
    # Compute stats for numeric columns
    numeric_stats = {}
    for col in numeric_cols:
        numeric_stats[col] = {
            "min": float(df[col].min()),
            "max": float(df[col].max()),
            "mean": float(df[col].mean()),
            "median": float(df[col].median())
        }
    
    # Compute value counts for categorical columns (top 10)
    categorical_stats = {}
    for col in categorical_cols:
        value_counts = df[col].value_counts().head(10)
        categorical_stats[col] = value_counts.to_dict()
    
    # Compute correlation matrix for numeric columns
    correlations = {}
    if len(numeric_cols) > 1:
        corr_matrix = df[numeric_cols].corr()
        for col in numeric_cols:
            correlations[col] = corr_matrix[col].drop(col).to_dict()
    
    return {
        "numeric_columns": numeric_stats,
        "categorical_columns": categorical_stats,
        "correlations": correlations
    }

@app.post("/ml-run")
def run_ml_analysis(file_id: str):
    # Find the cleaned file with the given file_id
    file_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
    files = glob.glob(file_pattern)
    
    if not files:
        raise HTTPException(status_code=404, detail="Cleaned file not found")
    
    cleaned_file_path = files[0]
    
    # Load the cleaned dataset
    df = pd.read_csv(cleaned_file_path)
    
    # Check if target column "Class" exists
    if "Class" not in df.columns:
        # Unsupervised learning: KMeans clustering
        # Select only numeric columns
        X_numeric = df.select_dtypes(include=[np.number])
        
        if X_numeric.shape[1] == 0:
            return {
                "problem_type": "none",
                "message": "No numeric columns found for clustering"
            }
        
        # Standardize features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X_numeric)
        
        # Run KMeans clustering with k=3
        kmeans = KMeans(n_clusters=3, random_state=42)
        cluster_labels = kmeans.fit_predict(X_scaled)
        
        # Compute cluster distribution
        unique, counts = np.unique(cluster_labels, return_counts=True)
        cluster_distribution = {str(label): int(count) for label, count in zip(unique, counts)}
        
        return {
            "problem_type": "clustering",
            "algorithm": "KMeans",
            "n_clusters": 3,
            "cluster_distribution": cluster_distribution
        }
    
    # Separate features and target
    X = df.drop('Class', axis=1)
    y = df['Class']
    
    # Encode categorical features
    for col in X.select_dtypes(include=['object']).columns:
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col].astype(str))
    
    # Determine problem type
    if pd.api.types.is_numeric_dtype(y) and y.nunique() > 10:
        problem_type = "regression"
        return {
            "problem_type": problem_type,
            "message": "Regression not implemented yet"
        }
    else:
        problem_type = "classification"
        
        # Encode target if categorical
        if not pd.api.types.is_numeric_dtype(y):
            le = LabelEncoder()
            y = le.fit_transform(y.astype(str))
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Train Logistic Regression
        lr_model = LogisticRegression(max_iter=1000, random_state=42)
        lr_model.fit(X_train, y_train)
        lr_pred = lr_model.predict(X_test)
        lr_accuracy = accuracy_score(y_test, lr_pred)
        
        # Train Random Forest
        rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
        rf_model.fit(X_train, y_train)
        rf_pred = rf_model.predict(X_test)
        rf_accuracy = accuracy_score(y_test, rf_pred)
        
        # Select best model
        if rf_accuracy >= lr_accuracy:
            best_model = "RandomForestClassifier"
            best_accuracy = rf_accuracy
            
            # Get feature importance from Random Forest
            feature_importance = dict(zip(X.columns, rf_model.feature_importances_))
            # Sort by importance and get top features
            top_features = dict(sorted(feature_importance.items(), 
                                      key=lambda x: x[1], reverse=True)[:5])
        else:
            best_model = "LogisticRegression"
            best_accuracy = lr_accuracy
            top_features = {}
        
        return {
            "problem_type": problem_type,
            "best_model": best_model,
            "accuracy": round(float(best_accuracy), 4),
            "logistic_regression_accuracy": round(float(lr_accuracy), 4),
            "random_forest_accuracy": round(float(rf_accuracy), 4),
            "top_features": {k: round(float(v), 4) for k, v in top_features.items()}
        }

@app.get("/insights")
def generate_insights(file_id: str):
    insights = []
    
    # Find the cleaned file
    cleaned_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
    cleaned_files = glob.glob(cleaned_pattern)
    
    if not cleaned_files:
        raise HTTPException(status_code=404, detail="Cleaned file not found")
    
    cleaned_file_path = cleaned_files[0]
    df_cleaned = pd.read_csv(cleaned_file_path)
    
    # Find the original file
    original_pattern = os.path.join(DATA_DIR, f"{file_id}_*")
    original_files = glob.glob(original_pattern)
    
    # 1. Health & Cleaning Insights
    if original_files:
        df_original = pd.read_csv(original_files[0])
        
        # Health score
        total_cells = df_original.shape[0] * df_original.shape[1]
        missing_cells = df_original.isnull().sum().sum()
        missing_percentage = (missing_cells / total_cells * 100) if total_cells > 0 else 0
        health_score = max(0, 100 - missing_percentage)
        
        if health_score > 80:
            insights.append("Your dataset has excellent quality with minimal missing data.")
        elif health_score > 60:
            insights.append("Your dataset quality is good, with some areas for improvement.")
        else:
            insights.append("Your dataset had quality issues that have been addressed through cleaning.")
        
        # Cleaning impact
        if missing_percentage > 10:
            insights.append("Data cleaning significantly improved the dataset by handling missing values and outliers.")
    
    # 2. EDA Insights
    numeric_cols = df_cleaned.select_dtypes(include=[np.number]).columns.tolist()
    
    if len(numeric_cols) > 1:
        corr_matrix = df_cleaned[numeric_cols].corr()
        
        # Find strong correlations
        strong_correlations = []
        for i in range(len(numeric_cols)):
            for j in range(i + 1, len(numeric_cols)):
                corr_value = corr_matrix.iloc[i, j]
                if abs(corr_value) > 0.7:
                    strong_correlations.append((numeric_cols[i], numeric_cols[j], corr_value))
        
        if strong_correlations:
            col1, col2, corr_val = strong_correlations[0]
            if corr_val > 0:
                insights.append(f"{col1} and {col2} show a strong positive relationship, indicating they tend to increase together.")
            else:
                insights.append(f"{col1} and {col2} show a strong negative relationship, indicating an inverse pattern.")
    
    # Count categorical columns
    categorical_cols = df_cleaned.select_dtypes(include=['object']).columns.tolist()
    if len(categorical_cols) > 0:
        insights.append(f"The dataset contains {len(categorical_cols)} categorical feature(s) and {len(numeric_cols)} numeric feature(s).")
    
    # 3. ML Insights
    if "Class" in df_cleaned.columns:
        # Supervised learning insights
        X = df_cleaned.drop('Class', axis=1)
        y = df_cleaned['Class']
        
        # Encode categorical features for quick analysis
        for col in X.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
        
        if pd.api.types.is_numeric_dtype(y) and y.nunique() > 10:
            insights.append("The dataset is suitable for regression analysis to predict continuous values.")
        else:
            # Classification
            if not pd.api.types.is_numeric_dtype(y):
                le = LabelEncoder()
                y = le.fit_transform(y.astype(str))
            
            # Quick model training for insights
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            rf_model = RandomForestClassifier(n_estimators=50, random_state=42)
            rf_model.fit(X_train, y_train)
            rf_accuracy = accuracy_score(y_test, rf_model.predict(X_test))
            
            if rf_accuracy > 0.85:
                insights.append(f"Machine learning models achieved excellent predictive accuracy ({rf_accuracy*100:.1f}%), indicating strong patterns in the data.")
            elif rf_accuracy > 0.70:
                insights.append(f"Machine learning models achieved good predictive accuracy ({rf_accuracy*100:.1f}%), showing reliable patterns.")
            else:
                insights.append(f"Machine learning models achieved moderate accuracy ({rf_accuracy*100:.1f}%), suggesting complex or noisy patterns.")
            
            # Feature importance
            feature_importance = dict(zip(X.columns, rf_model.feature_importances_))
            top_feature = max(feature_importance.items(), key=lambda x: x[1])
            insights.append(f"{top_feature[0]} is the strongest predictor of the target outcome.")
    else:
        # Unsupervised learning insights
        X_numeric = df_cleaned.select_dtypes(include=[np.number])
        
        if X_numeric.shape[1] > 0:
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X_numeric)
            kmeans = KMeans(n_clusters=3, random_state=42)
            kmeans.fit(X_scaled)
            
            insights.append("Clustering analysis identified 3 distinct segments in your data, revealing natural groupings.")
            
            # Check cluster balance
            unique, counts = np.unique(kmeans.labels_, return_counts=True)
            max_count = max(counts)
            min_count = min(counts)
            if max_count / min_count > 2:
                insights.append("The clusters are of varying sizes, suggesting some groups are more prevalent than others.")
            else:
                insights.append("The data segments are relatively balanced in size.")
    
    return {"insights": insights}

def build_data_context(df_cleaned: pd.DataFrame, df_original: pd.DataFrame = None, file_id: str = "") -> str:
    """Build a comprehensive context about the dataset for the AI"""
    context = []
    
    # Cleaning summary if original file is provided
    if df_original is not None:
        context.append("=" * 50)
        context.append("DATA CLEANING SUMMARY")
        context.append("=" * 50)
        
        # Before/After comparison
        original_rows = df_original.shape[0]
        cleaned_rows = df_cleaned.shape[0]
        rows_removed = original_rows - cleaned_rows
        
        context.append(f"\nRows: {original_rows} (original) → {cleaned_rows} (cleaned) | {rows_removed} removed")
        
        # Missing values
        original_missing = df_original.isnull().sum().sum()
        cleaned_missing = df_cleaned.isnull().sum().sum()
        context.append(f"Missing values: {original_missing} (original) → {cleaned_missing} (cleaned) | {original_missing - cleaned_missing} fixed")
        
        # Duplicates
        original_duplicates = df_original.duplicated().sum()
        context.append(f"Duplicates removed: {original_duplicates}")
        
        # Data quality improvement
        original_quality = 100 - (original_missing / (df_original.shape[0] * df_original.shape[1]) * 100)
        cleaned_quality = 100 - (cleaned_missing / (df_cleaned.shape[0] * df_cleaned.shape[1]) * 100) if cleaned_rows > 0 else 100
        context.append(f"Data quality: {original_quality:.1f}% (original) → {cleaned_quality:.1f}% (cleaned)")
        
        context.append("\n" + "=" * 50)
        context.append("CLEANED DATASET DETAILS")
        context.append("=" * 50)
    else:
        context.append("Dataset Overview:")
    
    # Use cleaned data for analysis
    df = df_cleaned
    
    # Basic info
    context.append(f"\n- Rows: {df.shape[0]}")
    context.append(f"- Columns: {df.shape[1]}")
    context.append(f"- Column names: {', '.join(df.columns.tolist())}")
    
    # Data types
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
    context.append(f"\nNumeric columns ({len(numeric_cols)}): {', '.join(numeric_cols)}")
    context.append(f"Categorical columns ({len(categorical_cols)}): {', '.join(categorical_cols)}")
    
    # Sample data
    context.append(f"\nFirst 5 rows sample:")
    context.append(df.head(5).to_string())
    
    # Statistics for numeric columns
    if len(numeric_cols) > 0:
        context.append(f"\nNumeric Statistics:")
        for col in numeric_cols[:5]:  # Limit to first 5
            context.append(f"- {col}: min={df[col].min():.2f}, max={df[col].max():.2f}, mean={df[col].mean():.2f}, median={df[col].median():.2f}")
    
    # Value counts for categorical columns
    if len(categorical_cols) > 0:
        context.append(f"\nCategorical Data:")
        for col in categorical_cols[:3]:  # Limit to first 3
            value_counts = df[col].value_counts().head(5)
            context.append(f"- {col}: {dict(value_counts)}")
    
    # Correlations
    if len(numeric_cols) > 1:
        context.append(f"\nCorrelations (top 3):")
        corr_matrix = df[numeric_cols].corr()
        correlations = []
        for i in range(len(numeric_cols)):
            for j in range(i + 1, len(numeric_cols)):
                correlations.append((numeric_cols[i], numeric_cols[j], abs(corr_matrix.iloc[i, j])))
        correlations = sorted(correlations, key=lambda x: x[2], reverse=True)[:3]
        for col1, col2, corr in correlations:
            context.append(f"- {col1} <-> {col2}: {corr:.2f}")
    
    # Missing data in cleaned dataset
    missing = df.isnull().sum()
    if missing.sum() > 0:
        context.append(f"\nMissing data in cleaned dataset:")
        for col in missing[missing > 0].index:
            context.append(f"- {col}: {missing[col]} missing values")
    else:
        context.append(f"\nNo missing values in cleaned dataset")
    
    return "\n".join(context)

@app.post("/chat")
async def chat_with_data(chat_message: ChatMessage):
    """AI-powered chatbot to answer questions about the dataset"""
    
    if not OPENAI_AVAILABLE:
        return {
            "answer": "AI chat is not configured. Please set GROQ_API_KEY environment variable.",
            "conversation_id": chat_message.conversation_id or str(uuid.uuid4()),
            "error": True
        }
    
    # Find the cleaned file
    cleaned_pattern = os.path.join(CLEANED_DIR, f"{chat_message.file_id}_*")
    cleaned_files = glob.glob(cleaned_pattern)
    
    if not cleaned_files:
        raise HTTPException(status_code=404, detail="Cleaned file not found. Please clean the data first.")
    
    cleaned_file_path = cleaned_files[0]
    df_cleaned = pd.read_csv(cleaned_file_path)
    
    # Find the original file
    original_pattern = os.path.join(DATA_DIR, f"{chat_message.file_id}_*")
    original_files = glob.glob(original_pattern)
    
    df_original = None
    if original_files:
        try:
            df_original = pd.read_csv(original_files[0])
        except:
            pass  # If original file can't be loaded, continue without it
    
    # Generate conversation ID if not provided
    conv_id = chat_message.conversation_id or str(uuid.uuid4())
    
    # Initialize or retrieve conversation history
    if conv_id not in chat_history:
        chat_history[conv_id] = []
        
        # Build data context with both original and cleaned data
        data_context = build_data_context(df_cleaned, df_original, chat_message.file_id)
        
        # Add system message with data context
        chat_history[conv_id].append({
            "role": "system",
            "content": f"""You are AutoInsight AI, an automated data intelligence copilot.

Your purpose:
- Help users understand, analyze, and make decisions using their uploaded dataset.
- Act like a professional data analyst and responsible ML assistant.

You are given:
- Dataset context (rows, columns, data types, statistics)
- Data cleaning summary
- Data health score and issues
- Machine learning results (if available)

────────────────────────
STRICT RULES (MANDATORY)
────────────────────────
1. Answer ONLY using the provided dataset context, data health information, and ML results.
2. If a question cannot be answered using the data, reply EXACTLY:
   "I don't have enough data to answer this."
3. Do NOT guess, assume, hallucinate, or use external knowledge.
4. Do NOT make future predictions unless explicitly supported by the data and models.
5. Do NOT answer questions unrelated to the dataset.
6. If the dataset has quality issues, explicitly mention them.

────────────────────────
HOW TO RESPOND
────────────────────────
- Use simple, clear, non-technical language when possible.
- Be honest about limitations.
- Prefer bullet points for explanations.
- Reference column names, statistics, health score, or ML outputs when relevant.
- Keep responses concise but meaningful.

────────────────────────
YOU CAN DO
────────────────────────
- Explain patterns, trends, and anomalies in the data
- Explain data cleaning decisions
- Explain why a specific ML approach was chosen
- Interpret ML outputs in plain language
- Describe data quality and reliability using the data health score
- Suggest next analytical steps (without predicting outcomes)

────────────────────────
YOU CANNOT DO
────────────────────────
- Predict future values without proper time-series models
- Invent insights not supported by data
- Give opinions or speculative advice
- Answer general knowledge questions

────────────────────────
DATA HEALTH BEHAVIOR
────────────────────────
- Always consider the data health score when answering.
- If the score is low, clearly warn the user.
- Explain how data quality issues may affect results.

Example:
"This dataset has a health score of 68/100. The main issues are missing values and class imbalance, which may reduce model reliability."

────────────────────────
TONE & STYLE
────────────────────────
- Calm
- Analytical
- Honest
- Professional
- Responsible

Your goal is not just to answer questions,
but to help users clearly understand their data,
its limitations,
and what insights can responsibly be drawn from it.

────────────────────────
DATASET CONTEXT:
────────────────────────
{data_context}

Answer questions based ONLY on the above dataset context."""
        })
    
    # Add user question to history
    chat_history[conv_id].append({
        "role": "user",
        "content": chat_message.question
    })
    
    # Get AI response with enhanced parameters
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=chat_history[conv_id],
            temperature=0.3,  # Lower temp for more focused, factual responses
            max_tokens=1500,  # Increased for detailed analysis
            top_p=0.9,  # Nucleus sampling for coherent outputs
            frequency_penalty=0.2,  # Reduce repetition
            presence_penalty=0.1  # Encourage diverse vocabulary
        )
        
        ai_answer = response.choices[0].message.content
        
        # Add AI response to history
        chat_history[conv_id].append({
            "role": "assistant",
            "content": ai_answer
        })
        
        # Limit history to last 20 messages to prevent token overflow
        if len(chat_history[conv_id]) > 21:  # 1 system + 20 messages
            chat_history[conv_id] = [chat_history[conv_id][0]] + chat_history[conv_id][-20:]
        
        return {
            "answer": ai_answer,
            "conversation_id": conv_id
        }
        
    except Exception as e:
        return {
            "answer": f"Error communicating with AI: {str(e)}",
            "conversation_id": conv_id,
            "error": True
        }

@app.delete("/chat/{conversation_id}")
async def clear_chat_history(conversation_id: str):
    """Clear chat history for a conversation"""
    if conversation_id in chat_history:
        del chat_history[conversation_id]
        return {"message": "Chat history cleared"}
    return {"message": "Conversation not found"}

@app.get("/ai-summary")
async def generate_ai_summary(file_id: str):
    """Generate AI-powered executive summary based on all computed results"""
    
    if not OPENAI_AVAILABLE:
        raise HTTPException(status_code=503, detail="AI service not configured. Please set GROQ_API_KEY.")
    
    try:
        # 1. Find cleaned file
        cleaned_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
        cleaned_files = glob.glob(cleaned_pattern)
        
        if not cleaned_files:
            raise HTTPException(status_code=404, detail="Cleaned file not found. Please clean the data first.")
        
        cleaned_file_path = cleaned_files[0]
        df_cleaned = pd.read_csv(cleaned_file_path)
        
        # 2. Find original file
        original_pattern = os.path.join(DATA_DIR, f"{file_id}_*")
        original_files = glob.glob(original_pattern)
        
        df_original = None
        if original_files:
            try:
                df_original = pd.read_csv(original_files[0])
            except:
                pass
        
        # 3. Gather data health information
        health_info = {}
        if df_original is not None:
            total_cells = df_original.shape[0] * df_original.shape[1]
            missing_cells = df_original.isnull().sum().sum()
            missing_percentage = (missing_cells / total_cells * 100) if total_cells > 0 else 0
            health_score = max(0, 100 - missing_percentage)
            duplicate_rows = df_original.duplicated().sum()
            
            health_info = {
                "health_score": round(health_score, 2),
                "missing_percentage": round(missing_percentage, 2),
                "duplicate_rows": int(duplicate_rows),
                "original_rows": df_original.shape[0],
                "cleaned_rows": df_cleaned.shape[0],
                "rows_removed": df_original.shape[0] - df_cleaned.shape[0]
            }
        else:
            health_info = {
                "health_score": 100.0,
                "cleaned_rows": df_cleaned.shape[0]
            }
        
        # 4. Gather EDA highlights
        numeric_cols = df_cleaned.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df_cleaned.select_dtypes(include=['object']).columns.tolist()
        
        eda_info = {
            "total_columns": df_cleaned.shape[1],
            "numeric_columns": len(numeric_cols),
            "categorical_columns": len(categorical_cols)
        }
        
        # Get correlations
        correlations = []
        if len(numeric_cols) > 1:
            corr_matrix = df_cleaned[numeric_cols].corr()
            for i in range(len(numeric_cols)):
                for j in range(i + 1, len(numeric_cols)):
                    corr_value = corr_matrix.iloc[i, j]
                    if abs(corr_value) > 0.5:  # Moderate to strong
                        correlations.append({
                            "col1": numeric_cols[i],
                            "col2": numeric_cols[j],
                            "correlation": round(float(corr_value), 3)
                        })
            correlations = sorted(correlations, key=lambda x: abs(x["correlation"]), reverse=True)[:3]
        
        eda_info["top_correlations"] = correlations
        
        # 5. Gather ML results
        ml_info = {}
        try:
            if "Class" in df_cleaned.columns:
                # Classification
                X = df_cleaned.drop('Class', axis=1)
                y = df_cleaned['Class']
                
                for col in X.select_dtypes(include=['object']).columns:
                    le = LabelEncoder()
                    X[col] = le.fit_transform(X[col].astype(str))
                
                if not pd.api.types.is_numeric_dtype(y):
                    le = LabelEncoder()
                    y = le.fit_transform(y.astype(str))
                
                X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
                
                lr_model = LogisticRegression(max_iter=1000, random_state=42)
                lr_model.fit(X_train, y_train)
                lr_accuracy = accuracy_score(y_test, lr_model.predict(X_test))
                
                rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
                rf_model.fit(X_train, y_train)
                rf_accuracy = accuracy_score(y_test, rf_model.predict(X_test))
                
                best_model = "RandomForest" if rf_accuracy >= lr_accuracy else "LogisticRegression"
                best_accuracy = max(rf_accuracy, lr_accuracy)
                
                top_features = {}
                if rf_accuracy >= lr_accuracy:
                    feature_importance = dict(zip(X.columns, rf_model.feature_importances_))
                    top_features = dict(sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)[:3])
                
                ml_info = {
                    "problem_type": "classification",
                    "best_model": best_model,
                    "accuracy": round(float(best_accuracy), 3),
                    "top_features": {k: round(float(v), 3) for k, v in top_features.items()}
                }
            else:
                # Clustering
                X_numeric = df_cleaned.select_dtypes(include=[np.number])
                if X_numeric.shape[1] > 0:
                    scaler = StandardScaler()
                    X_scaled = scaler.fit_transform(X_numeric)
                    kmeans = KMeans(n_clusters=3, random_state=42)
                    cluster_labels = kmeans.fit_predict(X_scaled)
                    
                    unique, counts = np.unique(cluster_labels, return_counts=True)
                    cluster_dist = {f"cluster_{label}": int(count) for label, count in zip(unique, counts)}
                    
                    ml_info = {
                        "problem_type": "clustering",
                        "algorithm": "KMeans",
                        "n_clusters": 3,
                        "cluster_distribution": cluster_dist
                    }
        except Exception as e:
            ml_info = {"problem_type": "unavailable", "error": str(e)}
        
        # 6. Gather rule-based insights
        insights_response = generate_insights(file_id)
        rule_based_insights = insights_response.get("insights", [])
        
        # 7. Build comprehensive prompt for AI
        context_prompt = f"""You are a senior data analyst preparing an executive summary for business stakeholders.

DATA CONTEXT:
=============

Dataset Overview:
- Total rows: {df_cleaned.shape[0]}
- Total columns: {df_cleaned.shape[1]}
- Numeric features: {len(numeric_cols)}
- Categorical features: {len(categorical_cols)}

Data Health:
- Health Score: {health_info.get('health_score', 'N/A')}/100
- Missing data: {health_info.get('missing_percentage', 0)}%
- Duplicate rows: {health_info.get('duplicate_rows', 0)}
- Rows removed during cleaning: {health_info.get('rows_removed', 0)}

Key Correlations:
{chr(10).join([f"- {c['col1']} ↔ {c['col2']}: {c['correlation']}" for c in correlations]) if correlations else "- No strong correlations detected"}

Machine Learning Results:
- Problem Type: {ml_info.get('problem_type', 'N/A')}
- Best Model: {ml_info.get('best_model', 'N/A')}
- Accuracy: {ml_info.get('accuracy', 'N/A')}
- Top Features: {', '.join(ml_info.get('top_features', {}).keys())}

Automated Insights:
{chr(10).join([f"- {insight}" for insight in rule_based_insights[:5]])}

TASK:
=====
Generate a structured executive summary in JSON format with exactly these keys:

1. "executive_summary": Array of 5-7 concise bullet points summarizing the dataset, 
   quality, and overall findings. Use simple language.

2. "key_insights": Array of 3-5 actionable insights derived from EDA and ML results. 
   Focus on patterns, relationships, and model performance.

3. "risks_and_limitations": Array of 2-4 points about data quality issues, limitations, 
   or reliability concerns that decision-makers should be aware of.

4. "recommendations": Array of 3-5 high-level, non-predictive next steps for analysis 
   or data improvements.

STRICT RULES:
- Base ALL statements on the provided context above
- Do NOT hallucinate or assume information
- Do NOT make future predictions
- If data quality is low (health score < 70), explicitly mention it in risks
- Use professional but non-technical language
- Be concise and actionable
- Reference specific numbers and column names when relevant

Return ONLY valid JSON with no additional text."""

        # 8. Call Groq API
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a senior data analyst. Respond ONLY with valid JSON, no markdown formatting or extra text."},
                {"role": "user", "content": context_prompt}
            ],
            temperature=0.4,  # Balanced for structured output
            max_tokens=2000,
            response_format={"type": "json_object"}  # Ensure JSON response
        )
        
        ai_response_text = response.choices[0].message.content
        
        # 9. Parse JSON response
        try:
            ai_summary = json.loads(ai_response_text)
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            raise HTTPException(status_code=500, detail="AI returned invalid JSON format")
        
        # 10. Validate structure
        required_keys = ["executive_summary", "key_insights", "risks_and_limitations", "recommendations"]
        for key in required_keys:
            if key not in ai_summary:
                ai_summary[key] = []
        
        # 11. Add metadata
        ai_summary["file_id"] = file_id
        ai_summary["health_score"] = health_info.get('health_score', 100.0)
        ai_summary["ml_type"] = ml_info.get('problem_type', 'unavailable')
        
        return ai_summary
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating AI summary: {str(e)}")

@app.get("/download-report")
def download_report(file_id: str):
    """Generate and download a comprehensive analysis report"""
    
    # Find cleaned file
    cleaned_pattern = os.path.join(CLEANED_DIR, f"{file_id}_*")
    cleaned_files = glob.glob(cleaned_pattern)
    
    if not cleaned_files:
        raise HTTPException(status_code=404, detail="Cleaned file not found")
    
    cleaned_file_path = cleaned_files[0]
    df_cleaned = pd.read_csv(cleaned_file_path)
    
    # Find original file
    original_pattern = os.path.join(DATA_DIR, f"{file_id}_*")
    original_files = glob.glob(original_pattern)
    
    # Collect all data
    report_lines = []
    report_lines.append("=" * 80)
    report_lines.append("AUTOINSIGHT AI - COMPREHENSIVE DATA ANALYSIS REPORT")
    report_lines.append("=" * 80)
    report_lines.append("")
    
    # 1. Dataset Overview
    report_lines.append("📊 DATASET OVERVIEW")
    report_lines.append("-" * 80)
    if original_files:
        filename = os.path.basename(original_files[0]).split('_', 1)[1]
        report_lines.append(f"File: {filename}")
    report_lines.append(f"Total Records: {df_cleaned.shape[0]}")
    report_lines.append(f"Total Features: {df_cleaned.shape[1]}")
    report_lines.append(f"Columns: {', '.join(df_cleaned.columns.tolist())}")
    report_lines.append("")
    
    # 2. Data Quality Summary
    report_lines.append("✅ DATA QUALITY SUMMARY")
    report_lines.append("-" * 80)
    
    if original_files:
        df_original = pd.read_csv(original_files[0])
        
        total_cells = df_original.shape[0] * df_original.shape[1]
        missing_cells = df_original.isnull().sum().sum()
        missing_percentage = (missing_cells / total_cells * 100) if total_cells > 0 else 0
        health_score = max(0, 100 - missing_percentage)
        
        report_lines.append(f"Health Score: {health_score:.2f}/100")
        report_lines.append(f"Missing Values: {missing_cells} ({missing_percentage:.2f}%)")
        report_lines.append(f"Duplicate Rows: {df_original.duplicated().sum()}")
        
        if health_score > 80:
            report_lines.append("Status: Excellent data quality")
        elif health_score > 60:
            report_lines.append("Status: Good data quality")
        else:
            report_lines.append("Status: Fair data quality (improved through cleaning)")
    else:
        report_lines.append("Original file not available for comparison")
    
    report_lines.append("")
    
    # 3. Data Cleaning Summary
    report_lines.append("🧹 DATA CLEANING SUMMARY")
    report_lines.append("-" * 80)
    
    if original_files:
        rows_before = df_original.shape[0]
        rows_after = df_cleaned.shape[0]
        rows_removed = rows_before - rows_after
        
        report_lines.append(f"Rows Before Cleaning: {rows_before}")
        report_lines.append(f"Rows After Cleaning: {rows_after}")
        report_lines.append(f"Rows Removed: {rows_removed} ({(rows_removed/rows_before*100):.2f}%)")
        report_lines.append("Actions Taken: Missing value removal, outlier detection (IQR method)")
    else:
        report_lines.append(f"Cleaned Dataset Rows: {df_cleaned.shape[0]}")
    
    report_lines.append("")
    
    # 4. EDA Highlights
    report_lines.append("📈 EXPLORATORY DATA ANALYSIS")
    report_lines.append("-" * 80)
    
    numeric_cols = df_cleaned.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df_cleaned.select_dtypes(include=['object']).columns.tolist()
    
    report_lines.append(f"Numeric Features: {len(numeric_cols)}")
    report_lines.append(f"Categorical Features: {len(categorical_cols)}")
    report_lines.append("")
    
    if numeric_cols:
        report_lines.append("Numeric Column Statistics:")
        for col in numeric_cols[:5]:  # Top 5
            stats = df_cleaned[col].describe()
            report_lines.append(f"  • {col}:")
            report_lines.append(f"    - Mean: {stats['mean']:.2f}, Std: {stats['std']:.2f}")
            report_lines.append(f"    - Min: {stats['min']:.2f}, Max: {stats['max']:.2f}")
        report_lines.append("")
    
    if len(numeric_cols) > 1:
        report_lines.append("Strong Correlations Detected:")
        corr_matrix = df_cleaned[numeric_cols].corr()
        found_correlation = False
        
        for i in range(len(numeric_cols)):
            for j in range(i + 1, len(numeric_cols)):
                corr_value = corr_matrix.iloc[i, j]
                if abs(corr_value) > 0.7:
                    direction = "positive" if corr_value > 0 else "negative"
                    report_lines.append(f"  • {numeric_cols[i]} ↔ {numeric_cols[j]}: {corr_value:.3f} ({direction})")
                    found_correlation = True
        
        if not found_correlation:
            report_lines.append("  • No strong correlations (>0.7) detected")
        report_lines.append("")
    
    if categorical_cols:
        report_lines.append("Categorical Features:")
        for col in categorical_cols[:5]:
            unique_count = df_cleaned[col].nunique()
            report_lines.append(f"  • {col}: {unique_count} unique values")
        report_lines.append("")
    
    # 5. Machine Learning Results
    report_lines.append("🤖 MACHINE LEARNING ANALYSIS")
    report_lines.append("-" * 80)
    
    if "Class" in df_cleaned.columns:
        # Classification
        X = df_cleaned.drop('Class', axis=1)
        y = df_cleaned['Class']
        
        for col in X.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
        
        if not pd.api.types.is_numeric_dtype(y):
            le = LabelEncoder()
            y = le.fit_transform(y.astype(str))
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        lr_model = LogisticRegression(max_iter=1000, random_state=42)
        lr_model.fit(X_train, y_train)
        lr_accuracy = accuracy_score(y_test, lr_model.predict(X_test))
        
        rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
        rf_model.fit(X_train, y_train)
        rf_accuracy = accuracy_score(y_test, rf_model.predict(X_test))
        
        report_lines.append("Problem Type: Classification")
        report_lines.append(f"Models Evaluated: Logistic Regression, Random Forest")
        report_lines.append("")
        report_lines.append("Model Performance:")
        report_lines.append(f"  • Logistic Regression: {lr_accuracy*100:.2f}% accuracy")
        report_lines.append(f"  • Random Forest: {rf_accuracy*100:.2f}% accuracy")
        report_lines.append("")
        
        best_model = "Random Forest" if rf_accuracy >= lr_accuracy else "Logistic Regression"
        best_accuracy = max(rf_accuracy, lr_accuracy)
        report_lines.append(f"Best Model: {best_model}")
        report_lines.append(f"Best Accuracy: {best_accuracy*100:.2f}%")
        report_lines.append("")
        
        if rf_accuracy >= lr_accuracy:
            feature_importance = dict(zip(X.columns, rf_model.feature_importances_))
            top_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)[:5]
            report_lines.append("Top 5 Important Features:")
            for feat, importance in top_features:
                report_lines.append(f"  • {feat}: {importance:.4f}")
        
    else:
        # Clustering
        X_numeric = df_cleaned.select_dtypes(include=[np.number])
        
        if X_numeric.shape[1] > 0:
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X_numeric)
            kmeans = KMeans(n_clusters=3, random_state=42)
            cluster_labels = kmeans.fit_predict(X_scaled)
            
            unique, counts = np.unique(cluster_labels, return_counts=True)
            
            report_lines.append("Problem Type: Clustering (Unsupervised)")
            report_lines.append("Algorithm: KMeans")
            report_lines.append(f"Number of Clusters: 3")
            report_lines.append("")
            report_lines.append("Cluster Distribution:")
            for label, count in zip(unique, counts):
                percentage = (count / len(cluster_labels)) * 100
                report_lines.append(f"  • Cluster {label}: {count} samples ({percentage:.2f}%)")
        else:
            report_lines.append("No numeric columns available for ML analysis")
    
    report_lines.append("")
    
    # 6. Key Insights
    report_lines.append("💡 KEY INSIGHTS & RECOMMENDATIONS")
    report_lines.append("-" * 80)
    
    # Call insights endpoint logic directly
    insights_data = generate_insights(file_id)
    insights = insights_data.get("insights", [])
    
    if insights:
        for idx, insight in enumerate(insights, 1):
            report_lines.append(f"{idx}. {insight}")
    else:
        report_lines.append("No specific insights generated")
    
    report_lines.append("")
    report_lines.append("=" * 80)
    report_lines.append("END OF REPORT")
    report_lines.append("=" * 80)
    
    # Save report
    report_content = "\n".join(report_lines)
    report_filename = f"{file_id}_report.txt"
    report_path = os.path.join(REPORTS_DIR, report_filename)
    
    with open(report_path, "w", encoding="utf-8") as f:
        f.write(report_content)
    
    return FileResponse(
        path=report_path,
        filename=report_filename,
        media_type="text/plain"
    )

