// FoodRush — pages/MLDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiBrainLine, RiFlashlightLine, RiBarChartFill, RiTimeLine, RiRefreshLine, RiDatabase2Line, RiRocketLine, RiLineChartLine } from 'react-icons/ri';
import api from '../api/axios';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

// ??$$$ ML Dashboard — showcases the ETA prediction ML pipeline
const MLDashboardPage = () => {
  const [predictionInput, setPredictionInput] = useState({
    distance_km: 5.0,
    hour_of_day: new Date().getHours(),
    day_of_week: new Date().getDay(),
    restaurant_avg_prep_time: 25,
    driver_rating: 4.5,
    traffic_score: 0.5,
    is_weekend: [0, 6].includes(new Date().getDay()) ? 1 : 0,
    is_peak_hour: [12, 13, 19, 20, 21].includes(new Date().getHours()) ? 1 : 0,
  });
  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [training, setTraining] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [trainResult, setTrainResult] = useState(null);
  const [genResult, setGenResult] = useState(null);
  const [onlineLearning, setOnlineLearning] = useState(false);

  useEffect(() => {
    document.title = 'ML Dashboard — FoodRush';
  }, []);

  // ??$$$ Predict ETA
  const handlePredict = async () => {
    setPredicting(true);
    setPrediction(null);
    try {
      const res = await api.post('/ml/predict', predictionInput);
      setPrediction(res.data.data);
      toast.success('ETA predicted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Prediction failed — is the model trained?');
    }
    setPredicting(false);
  };

  // ??$$$ Train model
  const handleTrain = async () => {
    setTraining(true);
    setTrainResult(null);
    try {
      const res = await api.post('/ml/train');
      setTrainResult(res.data.data);
      toast.success('Model trained successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Training failed');
    }
    setTraining(false);
  };

  // ??$$$ Generate fake data
  const handleGenerate = async () => {
    setGenerating(true);
    setGenResult(null);
    try {
      const res = await api.post('/ml/generate-data');
      setGenResult(res.data.data);
      toast.success('Training data generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Data generation failed');
    }
    setGenerating(false);
  };

  // ??$$$ Online learn
  const handleOnlineLearn = async () => {
    setOnlineLearning(true);
    try {
      const res = await api.post('/ml/online-learn', {
        distance_km: predictionInput.distance_km,
        hour_of_day: predictionInput.hour_of_day,
        day_of_week: predictionInput.day_of_week,
        restaurant_avg_prep_time: predictionInput.restaurant_avg_prep_time,
        driver_rating: predictionInput.driver_rating,
        traffic_score: predictionInput.traffic_score,
        is_weekend: predictionInput.is_weekend,
        is_peak_hour: predictionInput.is_peak_hour,
        actual_duration: prediction?.eta_predicted ? Math.round(prediction.eta_predicted * 1.05) : 30,
      });
      toast.success('Online model updated!');
    } catch (err) {
      toast.error('Online learning failed');
    }
    setOnlineLearning(false);
  };

  const updateInput = (field, value) => {
    setPredictionInput(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
          <RiBrainLine size={28} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">ML Dashboard</h1>
          <p className="text-gray-500">XGBoost ETA Prediction Pipeline</p>
        </div>
      </div>

      {/* Pipeline Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: RiDatabase2Line, label: 'Data Generation', desc: '2000 synthetic training rows', color: 'from-blue-500 to-cyan-500' },
          { icon: RiRocketLine, label: 'Model Training', desc: 'XGBoost regressor pipeline', color: 'from-purple-500 to-pink-500' },
          { icon: RiFlashlightLine, label: 'ETA Prediction', desc: 'Real-time delivery estimates', color: 'from-orange-500 to-red-500' },
          { icon: RiRefreshLine, label: 'Online Learning', desc: 'River incremental updates', color: 'from-green-500 to-emerald-500' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-card shadow-card p-5 border border-gray-100"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
              <card.icon size={20} className="text-white" />
            </div>
            <h3 className="font-bold text-gray-800 text-sm">{card.label}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{card.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT — Prediction Form */}
        <div className="space-y-6">
          <div className="bg-white rounded-card shadow-card p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <RiFlashlightLine className="text-orange-500" /> ETA Prediction
            </h2>
            <p className="text-xs text-gray-400 mb-5">Input delivery parameters to get ML-predicted ETA</p>

            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'distance_km', label: 'Distance (km)', min: 0.5, max: 20, step: 0.5 },
                { key: 'hour_of_day', label: 'Hour of Day', min: 0, max: 23, step: 1 },
                { key: 'day_of_week', label: 'Day (0=Sun)', min: 0, max: 6, step: 1 },
                { key: 'restaurant_avg_prep_time', label: 'Prep Time (min)', min: 5, max: 60, step: 5 },
                { key: 'driver_rating', label: 'Driver Rating', min: 1, max: 5, step: 0.1 },
                { key: 'traffic_score', label: 'Traffic Score', min: 0, max: 1, step: 0.1 },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    value={predictionInput[field.key]}
                    onChange={(e) => updateInput(field.key, e.target.value)}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-200 focus:border-purple-400 outline-none bg-gray-50"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-2">
              <label className="flex items-center gap-2 text-xs text-gray-600 px-3 py-2 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={predictionInput.is_weekend === 1}
                  onChange={(e) => updateInput('is_weekend', e.target.checked ? 1 : 0)}
                  className="w-3.5 h-3.5 text-purple-500 rounded"
                />
                Weekend
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-600 px-3 py-2 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={predictionInput.is_peak_hour === 1}
                  onChange={(e) => updateInput('is_peak_hour', e.target.checked ? 1 : 0)}
                  className="w-3.5 h-3.5 text-purple-500 rounded"
                />
                Peak Hour
              </label>
            </div>

            <Button onClick={handlePredict} loading={predicting} className="w-full mt-5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700" size="lg">
              <RiFlashlightLine /> Predict ETA
            </Button>
          </div>

          {/* Prediction Result */}
          {prediction && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-card p-6 text-white shadow-lg"
            >
              <h3 className="text-sm font-medium text-white/70 mb-2">Predicted Delivery Time</h3>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-5xl font-extrabold">{Math.round(prediction.eta_predicted)}</span>
                <span className="text-xl font-medium text-white/70 mb-1.5">minutes</span>
              </div>
              <div className="grid grid-cols-2 gap-4 bg-white/10 rounded-xl p-4">
                <div>
                  <p className="text-xs text-white/60">Lower Bound</p>
                  <p className="text-lg font-bold">{Math.round(prediction.eta_lower)} min</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Upper Bound</p>
                  <p className="text-lg font-bold">{Math.round(prediction.eta_upper)} min</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Confidence</p>
                  <p className="text-lg font-bold">{(prediction.confidence * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Model</p>
                  <p className="text-lg font-bold">XGBoost</p>
                </div>
              </div>

              {/* Online Learn Button */}
              <button
                onClick={handleOnlineLearn}
                disabled={onlineLearning}
                className="mt-4 w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RiRefreshLine className={onlineLearning ? 'animate-spin' : ''} />
                {onlineLearning ? 'Updating model...' : 'Feed to Online Learner'}
              </button>
            </motion.div>
          )}
        </div>

        {/* RIGHT — Pipeline Controls */}
        <div className="space-y-6">
          {/* Generate Training Data */}
          <div className="bg-white rounded-card shadow-card p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <RiDatabase2Line className="text-blue-500" /> Step 1: Generate Training Data
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Populates the <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">model_feedback</code> table with 2000 synthetic delivery records
              using realistic distributions for distance, time, traffic, and weather.
            </p>
            <div className="bg-blue-50 rounded-xl p-4 mb-4 text-xs text-blue-700 space-y-1">
              <p>• Haversine-based distance calculation</p>
              <p>• Time-of-day and day-of-week patterns</p>
              <p>• Traffic score distributions (0.1 – 1.0)</p>
              <p>• Realistic ETA formula with noise injection</p>
            </div>
            <Button onClick={handleGenerate} loading={generating} variant="outline" className="w-full border-blue-300 text-blue-600 hover:bg-blue-50" size="lg">
              <RiDatabase2Line /> Generate 2000 Rows
            </Button>
            {genResult && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 p-3 bg-green-50 rounded-lg text-green-700 text-xs">
                ✅ {genResult.message || 'Data generated successfully'}
              </motion.div>
            )}
          </div>

          {/* Train Model */}
          <div className="bg-white rounded-card shadow-card p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <RiRocketLine className="text-purple-500" /> Step 2: Train XGBoost Model
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Trains an XGBoost gradient boosting regressor on the feedback data.
              Features: distance, hour, day, prep_time, driver_rating, traffic_score, is_weekend, is_peak_hour.
            </p>
            <div className="bg-purple-50 rounded-xl p-4 mb-4 text-xs text-purple-700 space-y-1">
              <p>• XGBRegressor with 200 estimators, max_depth=6</p>
              <p>• 80/20 train-test split with evaluation</p>
              <p>• Outputs MAE, RMSE, R² metrics</p>
              <p>• Saves trained model as <code className="bg-purple-100 px-1 rounded">model.pkl</code></p>
            </div>
            <Button onClick={handleTrain} loading={training} variant="outline" className="w-full border-purple-300 text-purple-600 hover:bg-purple-50" size="lg">
              <RiRocketLine /> Train Model
            </Button>
            {trainResult && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'MAE', value: trainResult.mae, unit: 'min', color: 'bg-orange-50 text-orange-700' },
                    { label: 'RMSE', value: trainResult.rmse, unit: 'min', color: 'bg-red-50 text-red-700' },
                    { label: 'R²', value: trainResult.r2, unit: '', color: 'bg-green-50 text-green-700' },
                  ].map((m) => (
                    <div key={m.label} className={`${m.color} rounded-xl p-3 text-center`}>
                      <p className="text-[10px] font-semibold uppercase tracking-wider opacity-60">{m.label}</p>
                      <p className="text-lg font-extrabold">{typeof m.value === 'number' ? m.value.toFixed(2) : m.value}</p>
                      {m.unit && <p className="text-[10px] opacity-60">{m.unit}</p>}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Architecture Info */}
          <div className="bg-white rounded-card shadow-card p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <RiLineChartLine className="text-green-500" /> ML Architecture
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">1</div>
                <div className="flex-1 h-0.5 bg-gray-200" />
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xs">2</div>
                <div className="flex-1 h-0.5 bg-gray-200" />
                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">3</div>
                <div className="flex-1 h-0.5 bg-gray-200" />
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600 font-bold text-xs">4</div>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <p className="text-[10px] text-gray-500 font-medium">Data Gen<br/><span className="text-gray-300">Python</span></p>
                <p className="text-[10px] text-gray-500 font-medium">Train<br/><span className="text-gray-300">XGBoost</span></p>
                <p className="text-[10px] text-gray-500 font-medium">Predict<br/><span className="text-gray-300">model.pkl</span></p>
                <p className="text-[10px] text-gray-500 font-medium">Online<br/><span className="text-gray-300">River</span></p>
              </div>
            </div>

            <div className="mt-5 p-4 bg-gray-50 rounded-xl text-xs text-gray-500 space-y-1.5">
              <p><strong className="text-gray-700">Tech Stack:</strong> Python, XGBoost, scikit-learn, River</p>
              <p><strong className="text-gray-700">Integration:</strong> Node.js → child_process.spawn → Python</p>
              <p><strong className="text-gray-700">Target:</strong> Predicted delivery duration in minutes</p>
              <p><strong className="text-gray-700">Features:</strong> 8 input features (distance, time, traffic, etc.)</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MLDashboardPage;
