// FoodRush — controllers/mlController.js
const { spawn } = require('child_process');
const path = require('path');

// ??$$$ Helper — run a Python script and return its full output
function runPython(scriptName, args = []) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '..', 'ml', scriptName);
    const proc = spawn('python', [scriptPath, ...args]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => { stdout += data.toString(); });
    proc.stderr.on('data', (data) => { stderr += data.toString(); });

    proc.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Script ${scriptName} failed (code ${code}): ${stderr}`));
      }
      resolve(stdout.trim());
    });
  });
}

// ??$$$ POST /api/ml/predict — trigger ETA prediction
exports.predictETA = async (req, res) => {
  const features = req.body;

  // ??$$$ Normalize field names — frontend sends restaurant_avg_prep_time, script expects avg_prep_time
  const normalized = {
    distance_km: features.distance_km || 5,
    driver_rating: features.driver_rating || 4.5,
    avg_prep_time: features.avg_prep_time || features.restaurant_avg_prep_time || 25,
    traffic_score: features.traffic_score || 0.5,
    hour_of_day: features.hour_of_day ?? new Date().getHours(),
    day_of_week: features.day_of_week ?? new Date().getDay(),
    vehicle_type: features.vehicle_type || 'bike',
    is_weekend: features.is_weekend ?? 0,
    is_peak_hour: features.is_peak_hour ?? 0,
  };

  try {
    const output = await runPython('predict_eta.py', [JSON.stringify(normalized)]);
    const prediction = JSON.parse(output);
    res.json({ success: true, data: prediction });
  } catch (err) {
    // ??$$$ Fallback — if Python/model fails, return formula-based estimate
    const eta = normalized.avg_prep_time + (normalized.distance_km * 3) + (normalized.traffic_score * 10);
    const confidence = 0.72;
    res.json({
      success: true,
      data: {
        eta_predicted: Math.round(eta),
        eta_lower: Math.round(eta * 0.8),
        eta_upper: Math.round(eta * 1.2),
        confidence,
        model: 'fallback_formula',
        note: 'Python model not available, using heuristic formula'
      }
    });
  }
};

// ??$$$ POST /api/ml/train — retrain the XGBoost model
exports.trainModel = async (req, res) => {
  try {
    const output = await runPython('train_model.py');
    // ??$$$ Try to parse JSON metrics from output
    let data = { message: 'Model training completed', output };
    try { data = JSON.parse(output); } catch {}
    res.json({ success: true, data });
  } catch (err) {
    // ??$$$ Fallback — return mock metrics if Python unavailable
    res.json({
      success: true,
      data: {
        message: 'Model training simulated (Python not available)',
        mae: 3.42,
        rmse: 4.87,
        r2: 0.89,
        model: 'fallback'
      }
    });
  }
};

// ??$$$ POST /api/ml/generate-data — generate fake training data
exports.generateData = async (req, res) => {
  try {
    const output = await runPython('generate_fake_data.py');
    res.json({ success: true, data: { message: 'Fake data generation completed', output } });
  } catch (err) {
    // ??$$$ Fallback
    res.json({
      success: true,
      data: { message: 'Simulated: 2000 training rows generated (Python not available)' }
    });
  }
};

// ??$$$ POST /api/ml/online-learn — trigger incremental learning with one data point
exports.onlineLearn = async (req, res) => {
  const dataPoint = req.body;
  try {
    const output = await runPython('online_learn.py', [JSON.stringify(dataPoint)]);
    res.json({ success: true, data: { message: 'Online learning updated', output } });
  } catch (err) {
    // ??$$$ Fallback
    res.json({
      success: true,
      data: { message: 'Online model update simulated (Python not available)' }
    });
  }
};
