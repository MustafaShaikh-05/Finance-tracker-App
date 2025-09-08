import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
import pickle
import os

# -----------------------------
# 1️⃣ Load the dataset
# -----------------------------
csv_path = r"D:\Spring Boot Project\finance-tracker-ml\Personal_Finance_Dataset.csv"  # Update your CSV path
if not os.path.exists(csv_path):
    raise FileNotFoundError(f"CSV file not found at {csv_path}")

df = pd.read_csv(csv_path)
print("✅ Dataset loaded successfully!")
print("Columns:", df.columns)

# -----------------------------
# 2️⃣ Prepare data
# -----------------------------
# Rename column if needed
if 'Transaction Description' in df.columns:
    df.rename(columns={'Transaction Description': 'Description'}, inplace=True)

# Keep only necessary columns
if 'Description' not in df.columns or 'Category' not in df.columns:
    raise KeyError("Dataset must have 'Description' and 'Category' columns")

df = df[['Description', 'Category']].dropna()
print(f"Number of valid rows: {len(df)}")

# Lowercase descriptions for consistency
df['Description'] = df['Description'].str.lower()

# -----------------------------
# 3️⃣ Train ML model
# -----------------------------
vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1,2))
X = vectorizer.fit_transform(df['Description'])
y = df['Category']

model = RandomForestClassifier(n_estimators=200, random_state=42)
model.fit(X, y)
print("✅ Model trained successfully!")

# -----------------------------
# 4️⃣ Save the model
# -----------------------------
os.makedirs("models", exist_ok=True)
pickle.dump((vectorizer, model), open("models/category_model.pkl", "wb"))
print("✅ Model saved at 'models/category_model.pkl'")