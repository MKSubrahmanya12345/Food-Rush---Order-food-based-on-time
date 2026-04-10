# FoodRush — ml/predict_eta.py
# Loads model.pkl, takes input JSON from command line, outputs prediction JSON

import sys
import json
import os
import joblib

def main():
    # 1. Accept input as command line argument: JSON string
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input provided"}))
        sys.exit(1)

    try:
        input_data = json.loads(sys.argv[1])
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"Invalid JSON: {str(e)}"}))
        sys.exit(1)

    # 2. Load model
    ml_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(ml_dir, 'model.pkl')

    if not os.path.exists(model_path):
        print(json.dumps({"error": "Model not found. Run train_model.py first."}))
        sys.exit(1)

    model = joblib.load(model_path)

    # 3. Encode vehicle_type: bike=0, scooter=1, car=2
    vehicle_map = {'bike': 0, 'scooter': 1, 'car': 2}
    vehicle_encoded = vehicle_map.get(input_data.get('vehicle_type', 'scooter'), 1)

    # 4. Prepare feature array in correct order
    features = [[
        float(input_data.get('distance_km', 5)),
        float(input_data.get('driver_rating', 4)),
        float(input_data.get('avg_prep_time', 20)),
        float(input_data.get('traffic_score', 0.5)),
        int(input_data.get('hour_of_day', 12)),
        int(input_data.get('day_of_week', 3)),
        vehicle_encoded
    ]]

    # 5. Run prediction
    prediction = model.predict(features)[0]
    prediction = round(float(prediction), 1)

    # 6. Calculate confidence interval
    lower_bound = round(prediction * 0.85, 1)
    upper_bound = round(prediction * 1.15, 1)
    confidence = 0.87

    # 7. Get model version
    version_file = os.path.join(ml_dir, 'model_version.txt')
    model_version = 'v1'
    if os.path.exists(version_file):
        with open(version_file, 'r') as f:
            model_version = f.read().strip()

    # Output ONLY this JSON (nothing else)
    result = {
        "eta_predicted": prediction,
        "eta_lower": lower_bound,
        "eta_upper": upper_bound,
        "confidence": confidence,
        "model_version": model_version
    }
    print(json.dumps(result))

if __name__ == '__main__':
    main()
