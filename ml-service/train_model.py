import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# LOAD DATA
df = pd.read_csv("Preprocessed Fake Reviews Detection Dataset.csv")

# REMOVE EXTRA COLUMN
if "Unnamed: 0" in df.columns:
    df = df.drop("Unnamed: 0", axis=1)

# FIX LABELS
def fix_label(x):
    x = str(x).lower().strip()
    if x == 'cg':
        return 1   # genuine
    elif x == 'or':
        return 0   # fake
    return None

df["label"] = df["label"].apply(fix_label)
df = df.dropna()

X = df["text_"]
y = df["label"]

# SPLIT
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# TF-IDF
vectorizer = TfidfVectorizer(
    max_features=10000,
    ngram_range=(1,2),
    stop_words="english"
)

X_train_vec = vectorizer.fit_transform(X_train)

# MODEL
model = LogisticRegression(max_iter=1000)
model.fit(X_train_vec, y_train)

# SAVE
pickle.dump(model, open("model.pkl", "wb"))
pickle.dump(vectorizer, open("vectorizer.pkl", "wb"))

print("✅ Model ready!")
