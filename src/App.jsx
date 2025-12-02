import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('female');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState('moderate');
  const [goal, setGoal] = useState('maintain');

  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const inputBase =
    'w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const ageNum = Number(age);
    const heightNum = Number(height);
    const weightNum = Number(weight);

    if (!ageNum || !heightNum || !weightNum) {
      setError('Please enter valid age, height, and weight.');
      return;
    }

    // --- 1. BMR (Mifflin-St Jeor) ---
    let bmr =
      10 * weightNum + 6.25 * heightNum - 5 * ageNum + (sex === 'male' ? 5 : -161);

    // --- 2. Activity multiplier ---
    const activityFactors = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };

    const tdee = bmr * (activityFactors[activity] || 1.55);

    // --- 3. Goal adjustment ---
    let target = tdee;
    let goalDescription = 'Maintain current weight';

    if (goal === 'mild_loss') {
      target = tdee - 250;
      goalDescription = 'Mild fat loss (~0.25 kg / week)';
    } else if (goal === 'loss') {
      target = tdee - 500;
      goalDescription = 'Fat loss (~0.5 kg / week)';
    } else if (goal === 'gain') {
      target = tdee + 250;
      goalDescription = 'Muscle gain / slight surplus';
    }

    // Keep target in a reasonable range
    const safeTarget = Math.max(1000, Math.round(target));

    // --- 4. Meal allocations (as % of daily budget) ---
    const mealSplits = [
      { label: 'Breakfast', pct: 25 },
      { label: 'Lunch', pct: 30 },
      { label: 'Dinner', pct: 30 },
      { label: 'Snacks / Drinks', pct: 15 },
    ].map((m) => ({
      ...m,
      calories: Math.round((safeTarget * m.pct) / 100),
    }));

    setResult({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: safeTarget,
      goalDescription,
      mealSplits,
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-md h-fit bg-white shadow-md rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-center mb-2">
          Daily Calorie Budget Allocator
        </h2>
        <p className="text-gray-500 text-sm text-center mb-5">
          Estimate a daily calorie target and split it across meals. For
          educational use only – not medical advice.
        </p>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Age + Sex */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">Age (years)</label>
              <input
                className={inputBase}
                type="number"
                placeholder="e.g. 28"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block">Sex</label>
              <select
                className={inputBase}
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
          </div>

          {/* Row 2: Height + Weight */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">Height (cm)</label>
              <input
                className={inputBase}
                type="number"
                placeholder="e.g. 170"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block">Weight (kg)</label>
              <input
                className={inputBase}
                type="number"
                placeholder="e.g. 68"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Row 3: Activity + Goal */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">Activity level</label>
              <select
                className={inputBase}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              >
                <option value="sedentary">Sedentary (little/no exercise)</option>
                <option value="light">Light (1–2 days/week)</option>
                <option value="moderate">Moderate (3–4 days/week)</option>
                <option value="active">Active (5–6 days/week)</option>
                <option value="very_active">Very Active (physical job / athlete)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium block">Goal</label>
              <select
                className={inputBase}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              >
                <option value="maintain">Maintain weight</option>
                <option value="mild_loss">Mild fat loss</option>
                <option value="loss">Fat loss</option>
                <option value="gain">Muscle gain</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition"
          >
            Calculate
          </button>
        </form>

        {/* ERROR */}
        {error && (
          <p className="mt-4 bg-red-100 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </p>
        )}

        {/* RESULT */}
        {result && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-inner mt-6">
            <h3 className="text-lg font-medium mb-2">
              Your Daily Calorie Budget
            </h3>

            <p className="text-sm text-gray-700">
              Goal: <strong>{result.goalDescription}</strong>
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Estimated BMR:{' '}
              <strong>{result.bmr} kcal/day</strong>
            </p>
            <p className="text-sm text-gray-600">
              Estimated TDEE (with activity):{' '}
              <strong>{result.tdee} kcal/day</strong>
            </p>

            <p className="mt-3 text-2xl font-bold text-blue-600">
              {result.target} kcal / day
            </p>

            <hr className="my-3" />

            <p className="text-sm font-medium mb-1">
              Suggested meal breakdown:
            </p>
            <ul className="text-sm text-gray-700 space-y-1">
              {result.mealSplits.map((meal) => (
                <li key={meal.label} className="flex justify-between">
                  <span>
                    {meal.label} ({meal.pct}%)
                  </span>
                  <span className="font-semibold">{meal.calories} kcal</span>
                </li>
              ))}
            </ul>

            <p className="text-[11px] text-gray-400 mt-3">
              This is a rough estimate for planning. Actual needs depend on
              medical conditions, body composition, and many other factors. Talk
              to a health professional or dietitian for personalized guidance.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
