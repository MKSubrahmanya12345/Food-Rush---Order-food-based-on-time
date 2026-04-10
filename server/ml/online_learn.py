# FoodRush — ml/online_learn.py
# Uses River library for incremental learning on new delivery data points

import sys
import json
import os
import pickle

def main():
    # 1. Accept input as command line argument: JSON string
    if len(sys.argv) < 2:
        print("Error: No input data provided")
        sys.exit(1)

    try:
        data = json.loads(sys.argv[1])
    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON — {str(e)}")
        sys.exit(1)

    # 2. Import River
    from river import linear_model, optim

    # 3. Load existing River model or create new one
    ml_dir = os.path.dirname(os.path.abspath(__file__))
    river_model_path = os.path.join(ml_dir, 'river_model.pkl')

    if os.path.exists(river_model_path):
        with open(river_model_path, 'rb') as f:
            model = pickle.load(f)
    else:
        model = linear_model.LinearRegression(optimizer=optim.SGD(lr=0.01))

    # 4. Preprocess: encode vehicle_type
    vehicle_map = {'bike': 0, 'scooter': 1, 'car': 2}

    x = {
        'distance_km': float(data.get('distance_km', 5)),
        'driver_rating': float(data.get('driver_rating', 4)),
        'avg_prep_time': float(data.get('avg_prep_time', 20)),
        'traffic_score': float(data.get('traffic_score', 0.5)),
        'hour_of_day': int(data.get('hour_of_day', 12)),
        'day_of_week': int(data.get('day_of_week', 3)),
        'vehicle_type_encoded': vehicle_map.get(data.get('vehicle_type', 'scooter'), 1)
    }

    y = float(data.get('actual_eta', 30))

    # 5. Make a prediction before learning (to calculate error)
    y_pred = model.predict_one(x)

    # 6. Learn from the new data point
    model.learn_one(x, y)

    # 7. Save updated model
    with open(river_model_path, 'wb') as f:
        pickle.dump(model, f)

    # Calculate error
    error = round(y_pred - y, 2) if y_pred else 0

    print(f"Online model updated with new data point. ETA delta: {error}")

if __name__ == '__main__':
    main()
