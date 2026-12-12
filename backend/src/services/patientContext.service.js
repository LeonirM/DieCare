const PatientProfile = require('../models/PatientProfile');
const HealthScore = require('../models/HealthScore');
const BloodSugarLog = require('../models/BloodSugarLog');
const Medication = require('../models/Medication');
const MedicationLog = require('../models/MedicationLog');
const InsulinSchedule = require('../models/InsulinSchedule');
const InsulinLog = require('../models/InsulinLog');
const DietPlan = require('../models/DietPlan');
const WeeklyDietPlan = require('../models/WeeklyDietPlan');
const MealLog = require('../models/MealLog');
const WeeklyExercisePlan = require('../models/WeeklyExercisePlan');
const ExerciseLog = require('../models/ExerciseLog');
const MedicalDocument = require('../models/MedicalDocument');
const WaterLog = require('../models/WaterLog');
const WeightLog = require('../models/WeightLog');

class PatientContextService {
  async getFullPatientContext(userId) {
    const todayStr = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      profile,
      latestHealthScore,
      latestSugar,
      past7DaysSugar,
      past30DaysSugar,
      activeMeds,
      recentMedLogs,
      activeInsulin,
      recentInsulinLogs,
      todayDietPlan,
      weeklyDietPlan,
      recentMealLogs,
      weeklyExercisePlan,
      recentExerciseLogs,
      medicalDocs,
      todayWaterLogs,
      latestWeight,
    ] = await Promise.all([
      PatientProfile.findOne({ userId }),
      HealthScore.findOne({ userId }).sort({ createdAt: -1 }),
      BloodSugarLog.findOne({ userId }).sort({ date: -1, createdAt: -1 }),
      BloodSugarLog.find({ userId, createdAt: { $gte: sevenDaysAgo } }).sort({ date: -1 }),
      BloodSugarLog.find({ userId, createdAt: { $gte: thirtyDaysAgo } }).sort({ date: -1 }),
      Medication.find({ userId, status: 'Active' }),
      MedicationLog.find({ userId, createdAt: { $gte: sevenDaysAgo } }),
      InsulinSchedule.find({ userId, status: 'Active' }),
      InsulinLog.find({ userId, createdAt: { $gte: sevenDaysAgo } }),
      DietPlan.findOne({ userId, date: todayStr }),
      WeeklyDietPlan.findOne({ userId }).sort({ createdAt: -1 }),
      MealLog.find({ userId, createdAt: { $gte: sevenDaysAgo } }),
      WeeklyExercisePlan.findOne({ userId }).sort({ createdAt: -1 }),
      ExerciseLog.find({ userId, createdAt: { $gte: sevenDaysAgo } }),
      MedicalDocument.find({ userId }).sort({ createdAt: -1 }),
      WaterLog.find({ userId, createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
      WeightLog.findOne({ userId }).sort({ createdAt: -1 }),
    ]);

    // 1. Dashboard Context
    const waterIntakeMl = todayWaterLogs.reduce((acc, l) => acc + (l.amount || 0), 0);
    const dashboardContext = {
      healthScore: latestHealthScore?.score || 82,
      healthScoreReason: latestHealthScore?.reason || 'Stable metabolic state',
      weightKg: latestWeight?.weight || profile?.weight || 70,
      heightCm: profile?.height || 170,
      bmi: profile?.bmi || 24.2,
      waterIntakeMl,
      waterGoalMl: (profile?.waterIntake || 2.5) * 1000,
    };

    // 2. Blood Sugar Context
    const sugarValues30d = past30DaysSugar.map((s) => s.readingValue);
    const avgSugar30d = sugarValues30d.length
      ? Math.round(sugarValues30d.reduce((a, b) => a + b, 0) / sugarValues30d.length)
      : profile?.fastingSugar || 110;

    const estimatedHbA1c = parseFloat(((avgSugar30d + 46.7) / 28.7).toFixed(1));

    // High & Low frequency analysis
    const highReadings = past7DaysSugar.filter((s) => s.readingValue > 180).length;
    const lowReadings = past7DaysSugar.filter((s) => s.readingValue < 70).length;

    const bloodSugarContext = {
      latestReading: latestSugar
        ? {
            value: latestSugar.readingValue,
            type: latestSugar.readingType,
            status: latestSugar.readingStatus,
            date: latestSugar.date,
            time: latestSugar.time,
          }
        : { value: profile?.fastingSugar || 105, type: 'Fasting', status: 'Normal' },
      averageSugar30Days: avgSugar30d,
      estimatedHbA1c,
      weeklyReadingsCount: past7DaysSugar.length,
      highReadingsPastWeek: highReadings,
      lowReadingsPastWeek: lowReadings,
      weeklyLogs: past7DaysSugar.slice(0, 10).map((s) => ({
        value: s.readingValue,
        type: s.readingType,
        status: s.readingStatus,
        date: s.date,
      })),
    };

    // 3. Medication Context
    const totalScheduledMeds = activeMeds.length * 7;
    const medsTakenCount = recentMedLogs.filter((m) => m.taken).length;
    const medAdherencePercent = totalScheduledMeds > 0
      ? Math.min(100, Math.round((medsTakenCount / totalScheduledMeds) * 100))
      : 90;

    const medicationContext = {
      currentMedicines: activeMeds.map((m) => ({
        name: m.medicineName,
        dosage: `${m.dosage} ${m.unit}`,
        frequency: m.frequency,
        times: m.times,
        foodTiming: m.foodTiming,
      })),
      medicationAdherencePercent: medAdherencePercent,
      recentMedsLoggedCount: recentMedLogs.length,
    };

    // 4. Insulin Context
    const insulinContext = {
      usesInsulin: profile?.usesInsulin || activeInsulin.length > 0,
      currentInsulinSchedules: activeInsulin.map((i) => ({
        brand: i.insulinBrand,
        type: i.insulinType,
        dosageUnits: i.dosageUnits,
        timing: i.timing,
      })),
      recentLogs: recentInsulinLogs.slice(0, 5).map((l) => ({
        units: l.units,
        type: l.insulinType,
        timing: l.timing,
        date: l.recordedAt,
      })),
    };

    // 5. Diet Context
    const dietContext = {
      foodPreferences: {
        preference: profile?.foodPreference || 'vegetarian',
        cuisines: profile?.cuisine || ['Indian'],
        allergies: profile?.foodAllergies || [],
      },
      todayMealsSummary: todayDietPlan?.meals || null,
      nutritionGoals: todayDietPlan?.nutritionSummary || {
        totalCalories: 1450,
        totalProtein: 70,
        totalCarbs: 160,
        totalFat: 40,
        totalFiber: 32,
      },
      loggedMealsPastWeekCount: recentMealLogs.length,
    };

    // 6. Exercise Context
    const totalExerciseMinsWeek = recentExerciseLogs.reduce((acc, e) => acc + (e.duration || 0), 0);
    const totalCaloriesBurnedWeek = recentExerciseLogs.reduce((acc, e) => acc + (e.caloriesBurned || 0), 0);
    const exerciseContext = {
      weeklyPlan: weeklyExercisePlan ? weeklyExercisePlan.title : 'Standard 30-min walking & light cardio',
      completedWorkoutsPastWeek: recentExerciseLogs.length,
      totalMinutesPastWeek: totalExerciseMinsWeek,
      totalCaloriesBurnedPastWeek: totalCaloriesBurnedWeek,
      exerciseGoalDays: profile?.exerciseDays || 3,
    };

    // 7. Medical Reports Context
    const medicalReportsContext = {
      bloodPressure: profile?.bloodPressure || '120/80',
      profileHbA1c: profile?.hba1c || 6.5,
      allergies: profile?.allergies || [],
      uploadedReportsCount: medicalDocs.length,
      reportsSummary: medicalDocs.slice(0, 3).map((d) => ({
        title: d.title,
        type: d.documentType,
        summary: d.aiSummary || d.notes,
        doctorNotes: d.doctorNotes || '',
      })),
    };

    // 8. Health Timeline
    const timelineActivities = [
      ...past7DaysSugar.map((s) => `Blood sugar ${s.readingValue} mg/dL (${s.readingType}) on ${s.date}`),
      ...recentMealLogs.map((m) => `Logged meal: ${m.mealType || 'Meal'} on ${m.recordedAt?.toISOString().split('T')[0]}`),
      ...recentExerciseLogs.map((e) => `Exercise: ${e.exerciseType} for ${e.duration} mins`),
    ].slice(0, 10);

    // 9. Patient Profile
    const profileContext = {
      age: profile?.age || 40,
      gender: profile?.gender || 'not_specified',
      height: profile?.height || 170,
      weight: profile?.weight || 70,
      bmi: profile?.bmi || 24.2,
      diabetesType: profile?.diabetesType || 'type2',
      diagnosisDate: profile?.diagnosisDate || 'N/A',
      goals: profile?.goals || ['maintain_sugar', 'stay_fit'],
    };

    return {
      profile: profileContext,
      dashboard: dashboardContext,
      bloodSugar: bloodSugarContext,
      medication: medicationContext,
      insulin: insulinContext,
      diet: dietContext,
      exercise: exerciseContext,
      medicalReports: medicalReportsContext,
      timelineActivities,
    };
  }
}

module.exports = new PatientContextService();
