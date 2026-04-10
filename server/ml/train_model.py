# FoodRush — ml/train_model.py
# Trains XGBoost ETA model on model_feedback data, saves model.pkl

import mysql.connector
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor
import joblib
import os
import json

def main():
    # Connect to MySQL
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='Sub@2006',
        database='foodrush'
    )

    # 1. Fetch all rows where used_for_training = false
    query = """
        SELECT feedback_id, predicted_eta, actual_eta, feature_vector,
               traffic_score, hour_of_day, day_of_week
        FROM model_feedback
        WHERE used_for_training = false
    """
    df = pd.read_sql(query, conn)

    if len(df) == 0:
        print("No new training data available. Exiting.")
        conn.close()
        return

    print(f"Found {len(df)} rows for training.")

    # 2. Extract features from feature_vector JSON
    features_list = []
    for _, row in df.iterrows():
        fv = json.loads(row['feature_vector']) if isinstance(row['feature_vector'], str) else row['feature_vector']
        features_list.append({
            'distance_km': float(fv.get('distance_km', 5)),
            'driver_rating': float(fv.get('driver_rating', 4)),
            'avg_prep_time': float(fv.get('avg_prep_time', 20)),
            'traffic_score': float(fv.get('traffic_score', row['traffic_score'])),
            'hour_of_day': int(fv.get('hour_of_day', row['hour_of_day'])),
            'day_of_week': int(fv.get('day_of_week', row['day_of_week'])),
            'vehicle_type': fv.get('vehicle_type', 'scooter')
        })

    features_df = pd.DataFrame(features_list)

    # 3. Encode vehicle_type: bike=0, scooter=1, car=2
    vehicle_map = {'bike': 0, 'scooter': 1, 'car': 2}
    features_df['vehicle_type_encoded'] = features_df['vehicle_type'].map(vehicle_map).fillna(1)
    features_df = features_df.drop('vehicle_type', axis=1)

    X = features_df[['distance_km', 'driver_rating', 'avg_prep_time',
                      'traffic_score', 'hour_of_day', 'day_of_week',
                      'vehicle_type_encoded']]
    y = df['actual_eta'].astype(float)

    # 4. Split 80/20
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print(f"Training set: {len(X_train)} rows")
    print(f"Test set: {len(X_test)} rows")

    # 5. Train XGBoost
    model = XGBRegressor(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        random_state=42
    )
    model.fit(X_train, y_train)

    # 6. Evaluate
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)

    print(f"\n{'='*40}")
    print(f"  MODEL EVALUATION RESULTS")
    print(f"{'='*40}")
    print(f"  MAE  (Mean Absolute Error): {mae:.2f} minutes")
    print(f"  RMSE (Root Mean Squared Error): {rmse:.2f} minutes")
    print(f"  R²   (R-Squared Score): {r2:.4f}")
    print(f"{'='*40}\n")

    # 7. Determine model version
    ml_dir = os.path.dirname(os.path.abspath(__file__))
    version_file = os.path.join(ml_dir, 'model_version.txt')

    if os.path.exists(version_file):
        with open(version_file, 'r') as f:
            current_version = f.read().strip()
            version_num = int(current_version.replace('v', '')) + 1
    else:
        version_num = 1

    new_version = f"v{version_num}"

    # 8. Save model
    model_path = os.path.join(ml_dir, 'model.pkl')
    joblib.dump(model, model_path)

    # 9. Save version
    with open(version_file, 'w') as f:
        f.write(new_version)

    # 10. Update model_feedback: set used_for_training = true
    cursor = conn.cursor()
    cursor.execute("UPDATE model_feedback SET used_for_training = true WHERE used_for_training = false")
    conn.commit()
    updated_count = cursor.rowcount
    cursor.close()
    conn.close()

    print(f"Updated {updated_count} rows: used_for_training = true")
    print(f"Model trained and saved as model.pkl — version {new_version}")

if __name__ == '__main__':
    main()
