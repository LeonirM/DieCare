const ExerciseQuestionnaire = require('../models/ExerciseQuestionnaire');
const WeeklyExercisePlan = require('../models/WeeklyExercisePlan');
const ExerciseLog = require('../models/ExerciseLog');
const ExerciseAchievement = require('../models/ExerciseAchievement');

// Import existing modules data providers
const PatientProfile = require('../models/PatientProfile');
const BloodSugarLog = require('../models/BloodSugarLog');
const Medication = require('../models/Medication');
const InsulinLog = require('../models/InsulinLog');
const WeeklyDietPlan = require('../models/WeeklyDietPlan');
const AiRecommendation = require('../models/AiRecommendation');
const HealthScore = require('../models/HealthScore');

const groqService = require('./groqService');

class ExerciseService {
  // Helper to generate 7 consecutive date strings YYYY-MM-DD
  getDatesList() {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      list.push({ dateStr, dayName });
    }
    return list;
  }

  // Get or create user questionnaire
  async getQuestionnaire(userId) {
    let quest = await ExerciseQuestionnaire.findOne({ userId });
    if (!quest) {
      quest = await ExerciseQuestionnaire.create({ userId });
    }
    return quest;
  }

  // Save questionnaire
  async saveQuestionnaire(userId, data) {
    const updated = await ExerciseQuestionnaire.findOneAndUpdate(
      { userId },
      { $set: data },
      { new: true, upsert: true }
    );
    return updated;
  }

  // Get current active weekly exercise plan
  async getCurrentWeekPlan(userId) {
    const datesList = this.getDatesList();
    const todayStr = datesList[0].dateStr;

    let activePlan = await WeeklyExercisePlan.findOne({
      userId,
      status: 'Active',
    }).sort({ createdAt: -1 });

    // Check if plan exists and covers today
    const isValidPlan =
      activePlan &&
      Array.isArray(activePlan.dailyPlans) &&
      activePlan.dailyPlans.length > 0 &&
      activePlan.dailyPlans.some((d) => d.date === todayStr);

    if (!isValidPlan) {
      activePlan = await this.generateWeeklyExercisePlan(userId);
    }

    return activePlan;
  }

  // Sanitize exercise item
  sanitizeExerciseItem(rawItem, slotName, defaultName, defaultDuration) {
    const cleanName = rawItem?.exerciseName || rawItem?.name || rawItem?.title || defaultName;
    const durationMins = Number(rawItem?.durationMins || rawItem?.duration || defaultDuration) || defaultDuration;

    return {
      exerciseId: rawItem?.exerciseId || `${slotName}_${Math.random().toString(36).substr(2, 6)}`,
      exerciseName: cleanName,
      durationMins,
      sets: Number(rawItem?.sets) || 1,
      repetitionRange: rawItem?.repetitionRange || (durationMins > 15 ? 'Continuous' : '10-12 reps'),
      difficulty: rawItem?.difficulty || 'Beginner',
      caloriesBurned: Number(rawItem?.caloriesBurned) || Math.round(durationMins * 3.8),
      benefits: rawItem?.benefits || 'Enhances insulin sensitivity and peripheral glucose clearance.',
      instructions: Array.isArray(rawItem?.instructions) && rawItem.instructions.length > 0
        ? rawItem.instructions
        : ['Maintain steady breathing', 'Keep posture erect', 'Stay hydrated'],
      safetyPrecautions: Array.isArray(rawItem?.safetyPrecautions) && rawItem.safetyPrecautions.length > 0
        ? rawItem.safetyPrecautions
        : ['Stop immediately if feeling dizzy or clammy', 'Check blood sugar if feeling shaky'],
      targetBodyArea: rawItem?.targetBodyArea || 'Full Body',
      suitableForDiabetes: rawItem?.suitableForDiabetes !== false,
      status: rawItem?.status || 'Pending',
    };
  }

  // Sanitize AI 7-day exercise plan
  sanitizeWeeklyPlan(planOutput, datesList, questionnaire) {
    if (!planOutput || !Array.isArray(planOutput.dailyPlans) || planOutput.dailyPlans.length === 0) {
      return null;
    }

    const rawDailyPlans = planOutput.dailyPlans;
    const restDayName = questionnaire?.weeklyRestDay || 'Sunday';

    const sanitizedDailyPlans = datesList.map((dt, idx) => {
      const rawDay = rawDailyPlans[idx % rawDailyPlans.length] || {};
      const isRest = dt.dayName.toLowerCase() === restDayName.toLowerCase() || rawDay.isRestDay === true;

      const warmup = this.sanitizeExerciseItem(
        rawDay.warmup,
        'warmup',
        isRest ? 'Light Joint Rotation & Breathing' : 'Gentle Arm Circles & Neck Rolls',
        5
      );

      const mainWorkout = this.sanitizeExerciseItem(
        rawDay.mainWorkout,
        'mainWorkout',
        isRest ? 'Restorative Gentle Yoga' : 'Low-Impact Resistance Band Squats',
        isRest ? 15 : (questionnaire?.availableTimeMins || 30) - 15
      );

      const walkingGoal = this.sanitizeExerciseItem(
        rawDay.walkingGoal,
        'walkingGoal',
        'Post-Meal Light Brisk Walk',
        15
      );

      const stretching = this.sanitizeExerciseItem(
        rawDay.stretching,
        'stretching',
        'Hamstring & Calves Stretch',
        5
      );

      const cooldown = this.sanitizeExerciseItem(
        rawDay.cooldown,
        'cooldown',
        'Deep Diaphragmatic Cooldown Breathing',
        5
      );

      const dailyTips = Array.isArray(rawDay.dailyTips) && rawDay.dailyTips.length > 0
        ? rawDay.dailyTips
        : [
            'Test blood glucose before starting exercise.',
            'Keep 15g fast-acting glucose (e.g. fruit juice) nearby.',
          ];

      return {
        date: dt.dateStr,
        dayName: dt.dayName,
        isRestDay: isRest,
        warmup,
        mainWorkout,
        walkingGoal,
        stretching,
        cooldown,
        dailyTips,
        completionPct: 0,
      };
    });

    const totalActiveMins = sanitizedDailyPlans.reduce((sum, dp) => {
      return sum + dp.warmup.durationMins + dp.mainWorkout.durationMins + dp.walkingGoal.durationMins + dp.stretching.durationMins + dp.cooldown.durationMins;
    }, 0);

    const totalCaloriesBurned = sanitizedDailyPlans.reduce((sum, dp) => {
      return sum + dp.warmup.caloriesBurned + dp.mainWorkout.caloriesBurned + dp.walkingGoal.caloriesBurned + dp.stretching.caloriesBurned + dp.cooldown.caloriesBurned;
    }, 0);

    return {
      dailyPlans: sanitizedDailyPlans,
      weeklySummary: {
        totalCaloriesBurned,
        totalActiveMins,
        expectedHbA1cImpact: planOutput.weeklySummary?.expectedHbA1cImpact || 'Supports 0.3-0.5% HbA1c reduction over 12 weeks',
        glycemicSafetyNotes: planOutput.weeklySummary?.glycemicSafetyNotes || 'Always carry fast-acting glucose; avoid heavy exercise if blood sugar >250 mg/dL with ketones.',
      },
    };
  }

  // Clinical Fallback Generator
  generateClinicalWeeklyFallback(profile, questionnaire, datesList) {
    const restDayName = questionnaire?.weeklyRestDay || 'Sunday';

    const dailyPlans = datesList.map((dt) => {
      const isRest = dt.dayName.toLowerCase() === restDayName.toLowerCase();

      return {
        date: dt.dateStr,
        dayName: dt.dayName,
        isRestDay: isRest,
        warmup: {
          exerciseId: `warmup_${dt.dateStr}`,
          exerciseName: isRest ? 'Light Gentle Joint Mobility' : 'Dynamic Low-Impact Arm & Torso Twists',
          durationMins: 5,
          sets: 1,
          repetitionRange: '10-12 reps',
          difficulty: 'Beginner',
          caloriesBurned: 18,
          benefits: 'Warms up joints and increases blood circulation.',
          instructions: ['Stand erect or sit on a firm chair', 'Perform gentle neck and shoulder circles'],
          safetyPrecautions: ['Do not strain or jerk muscles'],
          targetBodyArea: 'Full Body',
          suitableForDiabetes: true,
          status: 'Pending',
        },
        mainWorkout: {
          exerciseId: `main_${dt.dateStr}`,
          exerciseName: isRest ? 'Restorative Deep Breathing Yoga' : 'Seated Resistance Band Chest Press & Chair Squats',
          durationMins: isRest ? 15 : 20,
          sets: 2,
          repetitionRange: '10-12 reps',
          difficulty: 'Beginner',
          caloriesBurned: isRest ? 40 : 85,
          benefits: 'Stimulates GLUT4 glucose transporters in skeletal muscle.',
          instructions: ['Engage core muscles', 'Exhale during effort, inhale on release'],
          safetyPrecautions: ['Stop if experiencing shortness of breath or dizziness'],
          targetBodyArea: isRest ? 'Mind & Respiratory' : 'Lower Body & Core',
          suitableForDiabetes: true,
          status: 'Pending',
        },
        walkingGoal: {
          exerciseId: `walk_${dt.dateStr}`,
          exerciseName: 'Post-Meal Moderate Pace Walk',
          durationMins: 15,
          sets: 1,
          repetitionRange: 'Continuous',
          difficulty: 'Beginner',
          caloriesBurned: 60,
          benefits: 'Blunts post-prandial glycemic spikes by 20-30%.',
          instructions: ['Walk 20-30 minutes after major meal', 'Maintain comfortable talking pace'],
          safetyPrecautions: ['Wear well-fitted, cushioned diabetes footwear'],
          targetBodyArea: 'Cardiovascular & Legs',
          suitableForDiabetes: true,
          status: 'Pending',
        },
        stretching: {
          exerciseId: `stretch_${dt.dateStr}`,
          exerciseName: 'Standing Calf & Hamstring Stretch',
          durationMins: 5,
          sets: 1,
          repetitionRange: '30s hold per side',
          difficulty: 'Beginner',
          caloriesBurned: 15,
          benefits: 'Prevents muscle tightness and improves lower limb circulation.',
          instructions: ['Hold onto wall for balance', 'Feel mild stretch without pain'],
          safetyPrecautions: ['Do not bounce during stretch'],
          targetBodyArea: 'Legs & Calves',
          suitableForDiabetes: true,
          status: 'Pending',
        },
        cooldown: {
          exerciseId: `cooldown_${dt.dateStr}`,
          exerciseName: 'Diaphragmatic Cooldown Breathing',
          durationMins: 5,
          sets: 1,
          repetitionRange: '5s in, 5s out',
          difficulty: 'Beginner',
          caloriesBurned: 12,
          benefits: 'Lowers cortisol levels and normalizes heart rate.',
          instructions: ['Inhale deeply through nose', 'Exhale slowly through pursed lips'],
          safetyPrecautions: ['Sit comfortably'],
          targetBodyArea: 'Full Body',
          suitableForDiabetes: true,
          status: 'Pending',
        },
        dailyTips: [
          'Measure blood sugar before and 30 mins post-exercise.',
          'Always inspect feet for minor cuts or blisters after walking.',
        ],
        completionPct: 0,
      };
    });

    return {
      dailyPlans,
      weeklySummary: {
        totalCaloriesBurned: 1330,
        totalActiveMins: 315,
        expectedHbA1cImpact: 'Supports 0.3-0.5% HbA1c reduction over 12 weeks',
        glycemicSafetyNotes: 'Ensure adequate hydration and carry fast-acting glucose at all times.',
      },
    };
  }

  // Generate 7-Day AI Exercise Plan using existing module data
  async generateWeeklyExercisePlan(userId) {
    const datesList = this.getDatesList();
    const weekStartDate = datesList[0].dateStr;
    const weekEndDate = datesList[6].dateStr;

    // 1. Fetch Patient Profile & Existing Module Context
    const [profile, questionnaire, sugarLogs, medications, insulinLogs, dietPlan, medicalReport, healthScore] = await Promise.all([
      PatientProfile.findOne({ userId }),
      this.getQuestionnaire(userId),
      BloodSugarLog.find({ userId }).sort({ loggedAt: -1 }).limit(10),
      Medication.find({ userId, isActive: true }),
      InsulinLog.find({ userId }).sort({ loggedAt: -1 }).limit(10),
      WeeklyDietPlan.findOne({ userId, status: 'Active' }),
      AiRecommendation.findOne({ userId }).sort({ createdAt: -1 }),
      HealthScore.findOne({ userId }).sort({ createdAt: -1 }),
    ]);

    // Format Clinical AI Prompt
    const systemPrompt = `You are a Senior Endocrinologist, Clinical Diabetes Specialist, and Certified Clinical Exercise Physiologist.
Generate a safe, personalized 7-day exercise plan for a diabetes patient.

CRITICAL DIABETES SAFETY RULES:
1. Always adapt exercise intensity based on age, BMI, joint pain (knee, back, joint), and blood sugar levels.
2. If joint/knee/back pain is present, choose low-impact, non-weight-bearing, or seated exercises.
3. Recommend post-meal walking to blunt post-prandial glucose spikes.
4. Include safety precautions for hypoglycemia prevention.

PATIENT PROFILE & MODULE DATA:
- Age: ${profile?.age || 45}, Gender: ${profile?.gender || 'Unspecified'}, BMI: ${profile?.bmi || 24.5}, Diabetes Type: ${profile?.diabetesType || 'Type 2'}
- Latest Sugar Readings: ${sugarLogs.map((s) => `${s.type}: ${s.value} mg/dL`).join(', ') || 'Fasting 120, Post-meal 150'}
- Active Medications: ${medications.map((m) => m.name).join(', ') || 'Metformin'}
- Active Insulin Logs: ${insulinLogs.length > 0 ? 'Taking daily insulin' : 'None'}
- Medical Conditions / Restrictions: ${medicalReport?.summary || questionnaire.doctorRestrictions || 'None'}
- Joint Pains: Knee: ${questionnaire.kneePain}, Back: ${questionnaire.backPain}, Joint: ${questionnaire.jointPain}
- Fitness Level: ${questionnaire.fitnessLevel}, Preferred Location: ${questionnaire.preferredLocation}, Preferred Time: ${questionnaire.preferredTime}
- Available Daily Time: ${questionnaire.availableTimeMins} mins, Rest Day: ${questionnaire.weeklyRestDay}

RETURN STRUCTURED JSON ONLY matching exact schema:
{
  "dailyPlans": [
    {
      "date": "YYYY-MM-DD",
      "dayName": "Monday",
      "isRestDay": false,
      "warmup": {
        "exerciseName": "Dynamic Arm Circles",
        "durationMins": 5,
        "sets": 1,
        "repetitionRange": "10-12 reps",
        "difficulty": "Beginner",
        "caloriesBurned": 20,
        "benefits": "Warms up upper body joints",
        "instructions": ["Stand erect", "Circle arms forward"],
        "safetyPrecautions": ["Avoid sharp jerking"],
        "targetBodyArea": "Shoulders & Arms",
        "suitableForDiabetes": true
      },
      "mainWorkout": {
        "exerciseName": "Seated Resistance Band Row",
        "durationMins": 15,
        "sets": 2,
        "repetitionRange": "10-12 reps",
        "difficulty": "Beginner",
        "caloriesBurned": 75,
        "benefits": "Improves insulin sensitivity in back muscles",
        "instructions": ["Sit upright", "Pull band towards chest"],
        "safetyPrecautions": ["Maintain neutral spine"],
        "targetBodyArea": "Upper Back & Core",
        "suitableForDiabetes": true
      },
      "walkingGoal": {
        "exerciseName": "Post-Meal Light Walk",
        "durationMins": 15,
        "sets": 1,
        "repetitionRange": "Continuous",
        "difficulty": "Beginner",
        "caloriesBurned": 60,
        "benefits": "Lowers post-meal glucose spike",
        "instructions": ["Walk 30 mins after meal"],
        "safetyPrecautions": ["Wear supportive footwear"],
        "targetBodyArea": "Legs & Heart",
        "suitableForDiabetes": true
      },
      "stretching": {
        "exerciseName": "Hamstring Stretch",
        "durationMins": 5,
        "sets": 1,
        "repetitionRange": "30s hold",
        "difficulty": "Beginner",
        "caloriesBurned": 15,
        "benefits": "Improves flexibility",
        "instructions": ["Extend leg forward"],
        "safetyPrecautions": ["Do not bounce"],
        "targetBodyArea": "Hamstrings",
        "suitableForDiabetes": true
      },
      "cooldown": {
        "exerciseName": "Diaphragmatic Breathing",
        "durationMins": 5,
        "sets": 1,
        "repetitionRange": "Continuous",
        "difficulty": "Beginner",
        "caloriesBurned": 10,
        "benefits": "Normalizes heart rate",
        "instructions": ["Breathe slowly"],
        "safetyPrecautions": ["Sit comfortably"],
        "targetBodyArea": "Full Body",
        "suitableForDiabetes": true
      },
      "dailyTips": ["Test sugar pre-workout", "Stay hydrated"]
    }
  ],
  "weeklySummary": {
    "totalCaloriesBurned": 850,
    "totalActiveMins": 210,
    "expectedHbA1cImpact": "Supports 0.3-0.5% HbA1c reduction over 12 weeks",
    "glycemicSafetyNotes": "Always carry fast-acting glucose."
  }
}`;

    let planOutput = null;
    try {
      planOutput = await groqService.generateStructuredJson(
        systemPrompt,
        `Generate a 7-day diabetes exercise plan starting from ${weekStartDate} to ${weekEndDate}.`
      );
    } catch (err) {
      console.warn('Groq Exercise Generation failed, using clinical fallback:', err.message);
    }

    let sanitizedPlan = this.sanitizeWeeklyPlan(planOutput, datesList, questionnaire);
    if (!sanitizedPlan) {
      sanitizedPlan = this.generateClinicalWeeklyFallback(profile, questionnaire, datesList);
    }

    // Archive previous active plans
    await WeeklyExercisePlan.updateMany({ userId, status: 'Active' }, { $set: { status: 'Archived' } });

    // Save new plan
    const newPlan = await WeeklyExercisePlan.create({
      userId,
      weekStartDate,
      weekEndDate,
      status: 'Active',
      dailyPlans: sanitizedPlan.dailyPlans,
      weeklySummary: sanitizedPlan.weeklySummary,
    });

    return newPlan;
  }

  // Mark Exercise Complete
  async completeExercise(userId, date, slotName, status = 'Completed') {
    const plan = await WeeklyExercisePlan.findOne({ userId, status: 'Active' });
    if (!plan) throw new Error('No active exercise plan found.');

    const dayObj = plan.dailyPlans.find((d) => d.date === date);
    if (!dayObj) throw new Error('Date not found in weekly plan.');

    if (!dayObj[slotName]) throw new Error('Invalid exercise slot name.');

    dayObj[slotName].status = status;

    // Compute day completion Pct
    const slots = ['warmup', 'mainWorkout', 'walkingGoal', 'stretching', 'cooldown'];
    const doneCount = slots.filter((s) => dayObj[s]?.status === 'Completed').length;
    dayObj.completionPct = Math.round((doneCount / slots.length) * 100);

    await plan.save();

    // Log in ExerciseLog
    await ExerciseLog.create({
      userId,
      date,
      exerciseSlot: slotName,
      exerciseName: dayObj[slotName].exerciseName,
      status,
      caloriesBurned: status === 'Completed' ? dayObj[slotName].caloriesBurned : 0,
      durationMins: status === 'Completed' ? dayObj[slotName].durationMins : 0,
    });

    // Update Achievements & Streak
    await this.updateAchievements(userId, status === 'Completed', dayObj[slotName]);

    return plan;
  }

  // Update Achievements & Badges
  async updateAchievements(userId, isCompleted, exerciseItem) {
    let ach = await ExerciseAchievement.findOne({ userId });
    if (!ach) {
      ach = await ExerciseAchievement.create({ userId, badges: [] });
    }

    if (isCompleted) {
      ach.totalCompletedExercises += 1;
      ach.totalCaloriesBurned += exerciseItem?.caloriesBurned || 0;
      ach.totalActiveMins += exerciseItem?.durationMins || 0;
      ach.currentStreak += 1;
      if (ach.currentStreak > ach.bestStreak) {
        ach.bestStreak = ach.currentStreak;
      }
    }

    // Check Badge Unlocks
    const existingBadgeIds = ach.badges.map((b) => b.badgeId);
    const newBadges = [];

    if (ach.totalCompletedExercises >= 1 && !existingBadgeIds.includes('first_workout')) {
      newBadges.push({
        badgeId: 'first_workout',
        title: 'First Workout',
        description: 'Completed your first diabetes-safe exercise session!',
        icon: '🥉',
      });
    }

    if (ach.currentStreak >= 7 && !existingBadgeIds.includes('7_day_streak')) {
      newBadges.push({
        badgeId: '7_day_streak',
        title: '7-Day Streak',
        description: 'Maintained 7 consecutive days of regular exercise!',
        icon: '🔥',
      });
    }

    if (ach.totalCompletedExercises >= 30 && !existingBadgeIds.includes('30_day_consistency')) {
      newBadges.push({
        badgeId: '30_day_consistency',
        title: '30-Day Consistency',
        description: 'Completed 30 exercise routines for optimal sugar control!',
        icon: '🥈',
      });
    }

    if (ach.totalCompletedExercises >= 50 && !existingBadgeIds.includes('workout_champion')) {
      newBadges.push({
        badgeId: 'workout_champion',
        title: 'Workout Champion',
        description: 'Achieved 50 completed exercise sessions!',
        icon: '🏆',
      });
    }

    if (ach.totalActiveMins >= 300 && !existingBadgeIds.includes('habit_builder')) {
      newBadges.push({
        badgeId: 'habit_builder',
        title: 'Healthy Habit Builder',
        description: 'Logged 300+ active exercise minutes!',
        icon: '🌟',
      });
    }

    if (newBadges.length > 0) {
      ach.badges.push(...newBadges);
    }

    await ach.save();
    return ach;
  }

  // Get progress stats
  async getProgressStats(userId) {
    const ach = await ExerciseAchievement.findOne({ userId }) || {
      currentStreak: 0,
      bestStreak: 0,
      totalCompletedExercises: 0,
      totalCaloriesBurned: 0,
      totalActiveMins: 0,
      badges: [],
    };

    return ach;
  }
}

module.exports = new ExerciseService();
