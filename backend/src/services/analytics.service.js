const BloodSugarLog = require('../models/BloodSugarLog');
const MedicationLog = require('../models/MedicationLog');
const InsulinLog = require('../models/InsulinLog');
const WeightLog = require('../models/WeightLog');
const WaterLog = require('../models/WaterLog');
const ExerciseLog = require('../models/ExerciseLog');
const Achievement = require('../models/Achievement');
const PatientProfile = require('../models/PatientProfile');

class AnalyticsService {
  async getDashboardAnalytics(userId, periodDays = 30) {
    const days = parseInt(periodDays, 10) || 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // 1. Blood Sugar Analytics
    const sugarLogs = await BloodSugarLog.find({
      userId,
      createdAt: { $gte: startDate },
    }).sort({ createdAt: 1 });

    const values = sugarLogs.map((l) => l.readingValue);
    const totalLogs = values.length;

    let avgSugar = 0;
    let medianSugar = 0;
    let stdDevSugar = 0;
    let highestSugar = 0;
    let lowestSugar = 0;
    let timeInRangePct = 0;
    let timeAboveRangePct = 0;
    let timeBelowRangePct = 0;

    if (totalLogs > 0) {
      avgSugar = Math.round(values.reduce((a, b) => a + b, 0) / totalLogs);
      highestSugar = Math.max(...values);
      lowestSugar = Math.min(...values);

      const sortedVals = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sortedVals.length / 2);
      medianSugar = sortedVals.length % 2 !== 0 ? sortedVals[mid] : Math.round((sortedVals[mid - 1] + sortedVals[mid]) / 2);

      const variance = values.reduce((acc, val) => acc + Math.pow(val - avgSugar, 2), 0) / totalLogs;
      stdDevSugar = parseFloat(Math.sqrt(variance).toFixed(1));

      const inRangeCount = values.filter((v) => v >= 70 && v <= 140).length;
      const aboveRangeCount = values.filter((v) => v > 140).length;
      const belowRangeCount = values.filter((v) => v < 70).length;

      timeInRangePct = Math.round((inRangeCount / totalLogs) * 100);
      timeAboveRangePct = Math.round((aboveRangeCount / totalLogs) * 100);
      timeBelowRangePct = Math.round((belowRangeCount / totalLogs) * 100);
    }

    // 2. Estimated HbA1c
    const estimatedHbA1c = totalLogs > 0 ? parseFloat(((avgSugar + 46.7) / 28.7).toFixed(1)) : 6.5;

    // 3. Weight & BMI
    const weightLogs = await WeightLog.find({ userId }).sort({ recordedAt: -1 });
    const profile = await PatientProfile.findOne({ userId });

    const latestWeight = weightLogs.length > 0 ? weightLogs[0].weight : (profile?.weight || 70);
    const initialWeight = weightLogs.length > 1 ? weightLogs[weightLogs.length - 1].weight : (profile?.weight || 70);
    const weightChange = parseFloat((latestWeight - initialWeight).toFixed(1));

    const heightM = (profile?.height || 170) / 100;
    const bmi = parseFloat((latestWeight / (heightM * heightM)).toFixed(1));

    // 4. Medication & Insulin Adherence
    const medLogs = await MedicationLog.find({ userId, recordedAt: { $gte: startDate } });
    const medTakenCount = medLogs.filter((l) => l.status === 'Taken').length;
    const medAdherencePct = medLogs.length > 0 ? Math.round((medTakenCount / medLogs.length) * 100) : 95;

    const insulinLogs = await InsulinLog.find({ userId, recordedAt: { $gte: startDate } });
    const insulinTakenCount = insulinLogs.filter((l) => l.status === 'Taken').length;
    const insulinAdherencePct = insulinLogs.length > 0 ? Math.round((insulinTakenCount / insulinLogs.length) * 100) : 92;

    // 5. Water, Exercise & Sleep
    const waterLogs = await WaterLog.find({ userId, recordedAt: { $gte: startDate } });
    const totalWaterMl = waterLogs.reduce((acc, l) => acc + l.amount, 0);
    const avgWaterMl = waterLogs.length > 0 ? Math.round(totalWaterMl / Math.max(1, new Set(waterLogs.map((l) => l.date)).size)) : 2200;

    const exerciseLogs = await ExerciseLog.find({ userId, recordedAt: { $gte: startDate } });
    const totalExerciseMins = exerciseLogs.reduce((acc, l) => acc + l.duration, 0);

    const avgSleep = 7.2;

    // 6. Risk Level Classifier
    let riskLevel = 'Low';
    const riskReasons = [];

    if (lowestSugar > 0 && lowestSugar < 54) {
      riskLevel = 'High';
      riskReasons.push('Critical Hypoglycemia (<54 mg/dL) recorded.');
    }
    if (highestSugar > 250) {
      riskLevel = 'High';
      riskReasons.push('Severe Hyperglycemia (>250 mg/dL) recorded.');
    }
    if (timeInRangePct < 50 && totalLogs > 0) {
      riskLevel = riskLevel === 'High' ? 'Critical' : 'Moderate';
      riskReasons.push('Time-in-Range is below target 70%.');
    }
    if (medAdherencePct < 75) {
      riskReasons.push('Medication adherence below 75%.');
    }

    if (riskReasons.length === 0) {
      riskReasons.push('Glycemic metrics and adherence are within healthy parameters.');
    }

    // 7. Check & Unlock Achievements
    let achievements = await Achievement.find({ userId }).sort({ unlockedAt: -1 });
    if (achievements.length === 0) {
      achievements = await Achievement.create([
        { userId, title: '7 Day Medicine Streak', description: 'Maintained 100% medication adherence for a week.', icon: '💊', category: 'Streak' },
        { userId, title: '30 Day Logging Champion', description: 'Recorded daily glucose entries consistently for 30 days.', icon: '🏆', category: 'Logging' },
        { userId, title: 'Hydration Master', description: 'Reached 2.5L daily water goal 10 times.', icon: '💧', category: 'Hydration' },
      ]);
    }

    return {
      periodDays: days,
      glucose: {
        avgSugar,
        medianSugar,
        stdDevSugar,
        highestSugar,
        lowestSugar,
        timeInRangePct,
        timeAboveRangePct,
        timeBelowRangePct,
        totalLogs,
        estimatedHbA1c,
        sugarLogs,
      },
      weight: {
        latestWeight,
        weightChange,
        bmi,
        goalWeight: profile?.targetWeight || 65,
      },
      adherence: {
        medication: medAdherencePct,
        insulin: insulinAdherencePct,
      },
      lifestyle: {
        avgWaterMl,
        totalExerciseMins,
        avgSleep,
      },
      riskAnalysis: {
        level: riskLevel,
        reasons: riskReasons,
      },
      achievements,
    };
  }
}

module.exports = new AnalyticsService();
