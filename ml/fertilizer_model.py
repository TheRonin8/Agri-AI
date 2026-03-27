import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
from pathlib import Path

ROOT_DIR = Path(__file__).parent

def train_fertilizer_model():
    """Train fertilizer recommendation model"""
    print("\n" + "="*50)
    print("TRAINING FERTILIZER RECOMMENDATION MODEL")
    print("="*50 + "\n")
    
    # Load dataset
    df = pd.read_csv(ROOT_DIR / 'data' / 'fertilizer_recommendation.csv')
    print(f"Dataset loaded: {df.shape[0]} samples, {df.shape[1]} features")
    print(f"Fertilizers: {df['Fertilizer Name'].unique().tolist()}")
    
    # Encode categorical features
    le_soil = LabelEncoder()
    le_crop = LabelEncoder()
    
    df['Soil Type Encoded'] = le_soil.fit_transform(df['Soil Type'])
    df['Crop Type Encoded'] = le_crop.fit_transform(df['Crop Type'])
    
    # Features and target
    feature_cols = ['Temperature', 'Humidity', 'Moisture', 'Soil Type Encoded', 
                    'Crop Type Encoded', 'Nitrogen', 'Potassium', 'Phosphorus']
    X = df[feature_cols]
    y = df['Fertilizer Name']
    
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
    
    # Save models
    models_dir = ROOT_DIR / 'models'
    models_dir.mkdir(exist_ok=True)
    
    joblib.dump(model, models_dir / 'fertilizer_model.pkl')
    joblib.dump(scaler, models_dir / 'fertilizer_scaler.pkl')
    joblib.dump({'soil': le_soil, 'crop': le_crop}, models_dir / 'fertilizer_encoders.pkl')
    print(f"\nModel saved to {models_dir}")
    
    return model, scaler, {'soil': le_soil, 'crop': le_crop}

def predict_fertilizer(temperature, humidity, moisture, soil_type, crop_type,
                      N, K, P, model=None, scaler=None, encoders=None):
    """Predict fertilizer recommendation"""
    # Load models if not provided
    if model is None or scaler is None or encoders is None:
        models_dir = Path(__file__).parent / 'models'
        model = joblib.load(models_dir / 'fertilizer_model.pkl')
        scaler = joblib.load(models_dir / 'fertilizer_scaler.pkl')
        encoders = joblib.load(models_dir / 'fertilizer_encoders.pkl')
    
    # Encode categorical inputs
    try:
        soil_encoded = encoders['soil'].transform([soil_type])[0]
    except ValueError:
        soil_encoded = 0  # Default to first class if unknown
    
    try:
        crop_encoded = encoders['crop'].transform([crop_type])[0]
    except ValueError:
        crop_encoded = 0  # Default to first class if unknown
    
    # Prepare input
    input_data = np.array([[temperature, humidity, moisture, soil_encoded, 
                           crop_encoded, N, K, P]])
    input_scaled = scaler.transform(input_data)
    
    # Get prediction probabilities
    probabilities = model.predict_proba(input_scaled)[0]
    classes = model.classes_
    
    # Get top 3 predictions
    top_indices = np.argsort(probabilities)[::-1][:3]
    top_predictions = [
        {"fertilizer": classes[i], "confidence": float(probabilities[i])}
        for i in top_indices
    ]
    
    return {
        "fertilizer": top_predictions[0]["fertilizer"],
        "confidence": top_predictions[0]["confidence"],
        "top_3": top_predictions
    }

if __name__ == "__main__":
    train_fertilizer_model()
    
    # Test prediction
    result = predict_fertilizer(26, 52, 38, "Sandy", "Maize", 37, 0, 0)
    print(f"\nTest prediction: {result}")