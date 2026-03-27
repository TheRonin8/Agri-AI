import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib
from pathlib import Path

ROOT_DIR = Path(__file__).parent

def train_crop_model():
    """Train crop recommendation model"""
    print("\n" + "="*50)
    print("TRAINING CROP RECOMMENDATION MODEL")
    print("="*50 + "\n")
    
    # Load dataset
    df = pd.read_csv(ROOT_DIR / 'data' / 'crop_recommendation.csv')
    print(f"Dataset loaded: {df.shape[0]} samples, {df.shape[1]} features")
    print(f"Crops: {df['label'].unique().tolist()}")
    
    # Split features and target
    X = df.drop('label', axis=1)
    y = df['label']
    
    # Train-test split (no stratify for small datasets)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=20,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nAccuracy: {accuracy*100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, zero_division=0))
    
    # Save model and scaler
    models_dir = ROOT_DIR / 'models'
    models_dir.mkdir(exist_ok=True)
    
    joblib.dump(model, models_dir / 'crop_model.pkl')
    joblib.dump(scaler, models_dir / 'crop_scaler.pkl')
    print(f"\nModel saved to {models_dir}")
    
    return model, scaler

def predict_crop(N, P, K, temperature, humidity, ph, rainfall, model=None, scaler=None):
    """Predict crop recommendation"""
    # Load models if not provided
    if model is None or scaler is None:
        models_dir = Path(__file__).parent / 'models'
        model = joblib.load(models_dir / 'crop_model.pkl')
        scaler = joblib.load(models_dir / 'crop_scaler.pkl')
    
    # Prepare input
    input_data = np.array([[N, P, K, temperature, humidity, ph, rainfall]])
    input_scaled = scaler.transform(input_data)
    
    # Get prediction probabilities
    probabilities = model.predict_proba(input_scaled)[0]
    classes = model.classes_
    
    # Get top 3 predictions
    top_indices = np.argsort(probabilities)[::-1][:3]
    top_predictions = [
        {"crop": classes[i], "confidence": float(probabilities[i])}
        for i in top_indices
    ]
    
    return {
        "crop": top_predictions[0]["crop"],
        "confidence": top_predictions[0]["confidence"],
        "top_3": top_predictions
    }

if __name__ == "__main__":
    train_crop_model()
    
    # Test prediction
    result = predict_crop(90, 42, 43, 20.87, 82.00, 6.50, 202.93)
    print(f"\nTest prediction: {result}")