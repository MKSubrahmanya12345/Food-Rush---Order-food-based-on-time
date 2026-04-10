# FoodRush — ml/generate_fake_data.py
# Generates 2000 rows of realistic fake delivery data and inserts into model_feedback table

import mysql.connector
import random
import uuid
import json
import numpy as np

def main():
    # Connect to MySQL
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='Sub@2006',
        database='foodrush'
    )
    cursor = conn.cursor()
    cursor.execute("SET FOREIGN_KEY_CHECKS=0")

    vehicle_types = ['bike', 'scooter', 'car']
    total_rows = 2000

    print(f"Starting generation of {total_rows} fake training rows...")

    for i in range(1, total_rows + 1):
        # Generate realistic feature values
        distance_km = round(random.uniform(0.5, 15.0), 2)
        driver_rating = round(random.uniform(3.0, 5.0), 2)
        avg_prep_time = random.randint(5, 45)
        traffic_score = round(random.uniform(0.1, 1.0), 2)
        hour_of_day = random.randint(0, 23)
        day_of_week = random.randint(0, 6)
        vehicle_type = random.choice(vehicle_types)

        # Calculate actual_eta using realistic formula
        base = distance_km * 4  # 4 min per km base
        prep = avg_prep_time
        traffic_penalty = traffic_score * distance_km * 2
        vehicle_bonus = -2 if vehicle_type == 'bike' else (0 if vehicle_type == 'scooter' else 3)
        noise = np.random.normal(0, 1.5)  # gaussian noise roughly between -3 and +3
        noise = max(-3, min(3, noise))  # clamp to [-3, +3]

        actual_eta = round(base + prep + traffic_penalty + vehicle_bonus + noise, 2)
        actual_eta = max(5, actual_eta)  # minimum 5 minutes

        # predicted_eta: actual_eta + noise to simulate imperfect model
        pred_noise = random.uniform(-5, 5)
        predicted_eta = round(actual_eta + pred_noise, 2)
        predicted_eta = max(3, predicted_eta)  # minimum 3 minutes

        error_delta = round(predicted_eta - actual_eta, 2)
        abs_error = round(abs(error_delta), 2)

        # Feature vector as JSON
        feature_vector = json.dumps({
            'distance_km': distance_km,
            'driver_rating': driver_rating,
            'avg_prep_time': avg_prep_time,
            'traffic_score': traffic_score,
            'hour_of_day': hour_of_day,
            'day_of_week': day_of_week,
            'vehicle_type': vehicle_type
        })

        feedback_id = str(uuid.uuid4())

        cursor.execute("""
            INSERT INTO model_feedback
                (feedback_id, delivery_id, model_version, predicted_eta, actual_eta,
                 error_delta, abs_error, feature_vector, traffic_score,
                 hour_of_day, day_of_week, used_for_training, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
        """, (
            feedback_id,
            str(uuid.uuid4()),  # fake delivery_id because it cannot be null
            'v0',
            predicted_eta,
            actual_eta,
            error_delta,
            abs_error,
            feature_vector,
            traffic_score,
            hour_of_day,
            day_of_week,
            False
        ))

        if i % 100 == 0:
            conn.commit()
            print(f"  Inserted {i}/{total_rows} rows...")

    conn.commit()
    cursor.close()
    conn.close()

    print(f"Generated {total_rows} training rows successfully")

if __name__ == '__main__':
    main()
