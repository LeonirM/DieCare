const BloodSugarLog = require('../models/BloodSugarLog');
const WaterLog = require('../models/WaterLog');
const WeightLog = require('../models/WeightLog');
const MealLog = require('../models/MealLog');
const ExerciseLog = require('../models/ExerciseLog');
const MedicationLog = require('../models/MedicationLog');
const InsulinLog = require('../models/InsulinLog');

const healthScoreService = require('./healthScore.service');
const insightService = require('./insight.service');

class DashboardService {
  async getDashboardSummary(userId) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Latest Blood Sugar
    const latestSugar = await BloodSugarLog.findOne({ userId }).sort({ createdAt: -1 });

    // 2. Today's Water Intake
    const todayWaterLogs = await WaterLog.find({
      userId,
      recordedAt: { $gte: startOfDay, $lte: endOfDay },
    });
    const totalWaterMl = todayWaterLogs.reduce((acc, curr) => acc + curr.amount, 0);

    // 3. Today's Exercise
    const todayExerciseLogs = await ExerciseLog.find({
      userId,
      recordedAt: { $gte: startOfDay, $lte: endOfDay },
    });
    const totalExerciseMins = todayExerciseLogs.reduce((acc, curr) => acc + curr.duration, 0);
    const totalCaloriesBurned = todayExerciseLogs.reduce((acc, curr) => acc + curr.caloriesBurned, 0);
    const totalSteps = todayExerciseLogs.reduce((acc, curr) => acc + curr.steps, 0);

    // 4. Today's Meals
    const todayMeals = await MealLog.find({
      userId,
      recordedAt: { $gte: startOfDay, $lte: endOfDay },
    }).sort({ recordedAt: 1 });
    const totalCaloriesConsumed = todayMeals.reduce((acc, curr) => acc + curr.calories, 0);

    // 5. Today's Medications
    const todayMeds = await MedicationLog.find({
      userId,
      recordedAt: { $gte: startOfDay, $lte: endOfDay },
    });
    const medsTakenCount = todayMeds.filter((m) => m.taken).length;

    // 6. Today's Insulin
    const todayInsulin = await InsulinLog.find({
      userId,
      recordedAt: { $gte: startOfDay, $lte: endOfDay },
    });
    const totalInsulinUnits = todayInsulin.reduce((acc, curr) => acc + curr.units, 0);

    // 7. Latest Weight
    const latestWeight = await WeightLog.findOne({ userId }).sort({ recordedAt: -1 });

    // 8. Health Score Calculation
    const normalizedSugar = latestSugar
      ? { value: latestSugar.readingValue ?? latestSugar.value, mealTime: latestSugar.readingType || latestSugar.mealTime }
      : null;

    const healthScore = healthScoreService.calculateScore({
      latestSugar: normalizedSugar,
      totalWaterMl,
      medsTakenCount,
      exerciseMins: totalExerciseMins,
      weightLogged: !!latestWeight,
    });

    // 9. Rule-based AI Insights
    const aiInsights = insightService.generateRuleBasedInsights({
      latestSugar: normalizedSugar,
      totalWaterMl,
      medsTakenCount,
      exerciseMins: totalExerciseMins,
      mealsLoggedCount: todayMeals.length,
    });

    // 10. Estimated HbA1c ($eHbA1c = (Avg Glucose + 46.7) / 28.7$)
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sugarLogs30d = await BloodSugarLog.find({
      userId,
      createdAt: { $gte: last30Days },
    });

    let estimatedHbA1c = 6.5; // default baseline if no logs
    if (sugarLogs30d.length > 0) {
      const avg = sugarLogs30d.reduce((acc, curr) => acc + (curr.readingValue ?? curr.value ?? 0), 0) / sugarLogs30d.length;
      estimatedHbA1c = parseFloat(((avg + 46.7) / 28.7).toFixed(1));
    }

    return {
      healthScore,
      summaryCards: {
        latestBloodSugar: latestSugar ? (latestSugar.readingValue ?? latestSugar.value) : null,
        latestBloodSugarMealTime: latestSugar ? (latestSugar.readingType || latestSugar.mealTime) : null,
        latestBloodSugarTime: latestSugar ? (latestSugar.createdAt || latestSugar.recordedAt) : null,
        estimatedHbA1c,
        todayWaterMl: totalWaterMl,
        waterGoalMl: 2500,
        medsTakenCount,
        totalInsulinUnits,
        totalCaloriesConsumed,
        totalExerciseMins,
        totalCaloriesBurned,
        totalSteps,
        currentWeightKg: latestWeight ? latestWeight.weight : null,
      },
      aiInsights,
      todayMeals,
      todayMeds,
      latestWeight,
      lastSyncedAt: new Date().toISOString(),
    };
  }

  async getBloodSugarSummary(userId, days = 7) {
    const daysInt = parseInt(days) || 7;
    const startDate = new Date(Date.now() - daysInt * 24 * 60 * 60 * 1000);

    const logs = await BloodSugarLog.find({
      userId,
      recordedAt: { $gte: startDate },
    }).sort({ recordedAt: 1 });

    const values = logs.map((l) => l.value);
    const avg = values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
    const highest = values.length > 0 ? Math.max(...values) : 0;
    const lowest = values.length > 0 ? Math.min(...values) : 0;
    const estimatedHbA1c = values.length > 0 ? parseFloat(((avg + 46.7) / 28.7).toFixed(1)) : 6.5;

    return {
      periodDays: daysInt,
      logs,
      avg,
      highest,
      lowest,
      estimatedHbA1c,
    };
  }

  async searchAllLogs(userId, query) {
    if (!query || query.trim() === '') return { results: [] };

    const regex = new RegExp(query.trim(), 'i');

    const [sugar, meals, exercise, meds, insulin, weight] = await Promise.all([
      BloodSugarLog.find({ userId, notes: regex }).limit(5),
      MealLog.find({ userId, $or: [{ description: regex }, { mealType: regex }] }).limit(5),
      ExerciseLog.find({ userId, $or: [{ exerciseType: regex }, { notes: regex }] }).limit(5),
      MedicationLog.find({ userId, medicineName: regex }).limit(5),
      InsulinLog.find({ userId, $or: [{ insulinType: regex }, { notes: regex }] }).limit(5),
      WeightLog.find({ userId, notes: regex }).limit(5),
    ]);

    const formattedResults = [
      ...sugar.map((s) => ({ type: 'Blood Sugar', title: `${s.value} mg/dL (${s.mealTime})`, subtitle: s.notes || 'Glucose log', date: s.recordedAt })),
      ...meals.map((m) => ({ type: 'Meal', title: `${m.mealType}: ${m.description}`, subtitle: `${m.calories} kcal | ${m.carbs}g carbs`, date: m.recordedAt })),
      ...exercise.map((e) => ({ type: 'Exercise', title: `${e.exerciseType} (${e.duration} mins)`, subtitle: `${e.caloriesBurned} kcal burned`, date: e.recordedAt })),
      ...meds.map((md) => ({ type: 'Medicine', title: md.medicineName, subtitle: `Dosage: ${md.dosage}`, date: md.recordedAt })),
      ...insulin.map((ins) => ({ type: 'Insulin', title: `${ins.units} Units (${ins.insulinType})`, subtitle: ins.timing, date: ins.recordedAt })),
      ...weight.map((w) => ({ type: 'Weight', title: `${w.weight} kg`, subtitle: w.notes || 'Body weight entry', date: w.recordedAt })),
    ];

    return { results: formattedResults };
  }
}

module.exports = new DashboardService();
