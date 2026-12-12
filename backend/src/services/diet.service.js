const env = require('../config/env');
const DietQuestionnaire = require('../models/DietQuestionnaire');
const WeeklyDietPlan = require('../models/WeeklyDietPlan');
const MealLog = require('../models/MealLog');
const MealReplacement = require('../models/MealReplacement');
const ShoppingList = require('../models/ShoppingList');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/User');
const BloodSugarLog = require('../models/BloodSugarLog');
const Medication = require('../models/Medication');
const InsulinSchedule = require('../models/InsulinSchedule');
const AiRecommendation = require('../models/AiRecommendation');
const analyticsService = require('./analytics.service');
const groqService = require('./groqService');

class DietService {
  // Helper to ensure every meal item object satisfies WeeklyDietPlan mongoose schema requirements
  sanitizeMeal(mealObj, mealType, dateStr, index) {
    if (!mealObj || typeof mealObj !== 'object') {
      mealObj = {};
    }

    const mealName =
      mealObj.mealName ||
      mealObj.name ||
      mealObj.title ||
      mealObj.food ||
      `${mealType.charAt(0).toUpperCase() + mealType.slice(1)} Meal`;

    const mealId = mealObj.mealId || `${mealType}_${dateStr}_${index}`;

    let glycemic = mealObj.estimatedGlycemicImpact || mealObj.glycemicImpact || 'Low';
    if (typeof glycemic === 'string') {
      const formatted = glycemic.charAt(0).toUpperCase() + glycemic.slice(1).toLowerCase();
      glycemic = ['Low', 'Medium', 'High'].includes(formatted) ? formatted : 'Low';
    } else {
      glycemic = 'Low';
    }

    const rawIngredients = mealObj.ingredients;
    let ingredientsArr = [];
    if (Array.isArray(rawIngredients)) {
      ingredientsArr = rawIngredients.map((ing) => (typeof ing === 'string' ? ing : String(ing?.name || ing)));
    } else if (typeof rawIngredients === 'string') {
      ingredientsArr = rawIngredients.split(',').map((s) => s.trim());
    } else {
      ingredientsArr = [mealName];
    }

    return {
      mealId: String(mealId),
      mealName: String(mealName),
      ingredients: ingredientsArr,
      servingSize: String(mealObj.servingSize || '1 Serving'),
      calories: Math.max(0, Math.round(Number(mealObj.calories) || 0)),
      protein: Math.max(0, Math.round(Number(mealObj.protein) || 0)),
      carbohydrates: Math.max(0, Math.round(Number(mealObj.carbohydrates || mealObj.carbs) || 0)),
      fat: Math.max(0, Math.round(Number(mealObj.fat) || 0)),
      fiber: Math.max(0, Math.round(Number(mealObj.fiber) || 0)),
      estimatedGlycemicImpact: glycemic,
      preparationTime: String(mealObj.preparationTime || '15 Mins'),
      reasonRecommended: String(mealObj.reasonRecommended || mealObj.reason || 'Diabetes friendly low GI option'),
      healthyAlternative: String(mealObj.healthyAlternative || ''),
      status: ['Not Started', 'Completed', 'Skipped'].includes(mealObj.status) ? mealObj.status : 'Not Started',
    };
  }

  // Helper to sanitize the entire AI plan output before storing into MongoDB
  sanitizeWeeklyPlan(planOutput, datesList, questionnaire) {
    if (!planOutput || !Array.isArray(planOutput.dailyPlans) || planOutput.dailyPlans.length === 0) {
      return null;
    }

    const mealKeys = ['breakfast', 'morningSnack', 'lunch', 'eveningSnack', 'dinner', 'bedtimeSnack'];
    const rawDailyPlans = planOutput.dailyPlans;

    const sanitizedDailyPlans = datesList.map((dt, idx) => {
      const rawDay = rawDailyPlans[idx % rawDailyPlans.length] || {};
      const dayObj = {
        date: dt.dateStr,
        dayName: dt.dayName,
      };

      mealKeys.forEach((mKey) => {
        dayObj[mKey] = this.sanitizeMeal(rawDay[mKey], mKey, dt.dateStr, idx);
      });

      const dayCalories = mealKeys.reduce((sum, mk) => sum + dayObj[mk].calories, 0);
      const dayProtein = mealKeys.reduce((sum, mk) => sum + dayObj[mk].protein, 0);
      const dayCarbs = mealKeys.reduce((sum, mk) => sum + dayObj[mk].carbohydrates, 0);
      const dayFat = mealKeys.reduce((sum, mk) => sum + dayObj[mk].fat, 0);
      const dayFiber = mealKeys.reduce((sum, mk) => sum + dayObj[mk].fiber, 0);

      dayObj.nutritionSummary = {
        calories: dayCalories,
        protein: dayProtein,
        carbs: dayCarbs,
        fat: dayFat,
        fiber: dayFiber,
        waterGoal: Number(rawDay.nutritionSummary?.waterGoal) || questionnaire?.waterGoal || 2.5,
      };

      return dayObj;
    });

    const avgCalories = Math.round(sanitizedDailyPlans.reduce((a, c) => a + c.nutritionSummary.calories, 0) / 7);
    const avgProtein = Math.round(sanitizedDailyPlans.reduce((a, c) => a + c.nutritionSummary.protein, 0) / 7);
    const avgCarbs = Math.round(sanitizedDailyPlans.reduce((a, c) => a + c.nutritionSummary.carbs, 0) / 7);
    const avgFat = Math.round(sanitizedDailyPlans.reduce((a, c) => a + c.nutritionSummary.fat, 0) / 7);
    const avgFiber = Math.round(sanitizedDailyPlans.reduce((a, c) => a + c.nutritionSummary.fiber, 0) / 7);

    const weeklySummary = {
      avgCalories,
      avgProtein,
      avgCarbs,
      avgFat,
      avgFiber,
      expectedWeightProgress: planOutput.weeklySummary?.expectedWeightProgress || 'Maintain optimal metabolic weight',
      expectedSugarControl: planOutput.weeklySummary?.expectedSugarControl || 'HbA1c optimization with post-meal readings <140 mg/dL',
    };

    const shoppingList = {
      vegetables: Array.isArray(planOutput.shoppingList?.vegetables) ? planOutput.shoppingList.vegetables : [],
      fruits: Array.isArray(planOutput.shoppingList?.fruits) ? planOutput.shoppingList.fruits : [],
      grains: Array.isArray(planOutput.shoppingList?.grains) ? planOutput.shoppingList.grains : [],
      protein: Array.isArray(planOutput.shoppingList?.protein) ? planOutput.shoppingList.protein : [],
      dairy: Array.isArray(planOutput.shoppingList?.dairy) ? planOutput.shoppingList.dairy : [],
      spices: Array.isArray(planOutput.shoppingList?.spices) ? planOutput.shoppingList.spices : [],
      other: Array.isArray(planOutput.shoppingList?.other) ? planOutput.shoppingList.other : [],
    };

    const recommendations = {
      foodsToAvoid: Array.isArray(planOutput.recommendations?.foodsToAvoid) ? planOutput.recommendations.foodsToAvoid : [],
      foodsToEatMore: Array.isArray(planOutput.recommendations?.foodsToEatMore) ? planOutput.recommendations.foodsToEatMore : [],
      hydrationTips: Array.isArray(planOutput.recommendations?.hydrationTips) ? planOutput.recommendations.hydrationTips : [],
      exerciseSuggestions: Array.isArray(planOutput.recommendations?.exerciseSuggestions) ? planOutput.recommendations.exerciseSuggestions : [],
      mealTimingAdvice: Array.isArray(planOutput.recommendations?.mealTimingAdvice) ? planOutput.recommendations.mealTimingAdvice : [],
    };

    return {
      dailyPlans: sanitizedDailyPlans,
      weeklySummary,
      shoppingList,
      recommendations,
    };
  }

  // Helper to format Date string
  formatDateStr(d) {
    return d.toISOString().split('T')[0];
  }

  // Helper to get Day Name
  getDayName(d) {
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  }

  // 1. Save or Update Questionnaire
  async saveQuestionnaire(userId, questionnaireData) {
    const questionnaire = await DietQuestionnaire.findOneAndUpdate(
      { userId },
      { $set: { ...questionnaireData, userId } },
      { new: true, upsert: true, runValidators: true }
    );
    return questionnaire;
  }

  // 2. Get Questionnaire
  async getQuestionnaire(userId) {
    let questionnaire = await DietQuestionnaire.findOne({ userId });
    if (!questionnaire) {
      // Default initial questionnaire
      questionnaire = await DietQuestionnaire.create({
        userId,
        dietType: 'Vegetarian',
        preferredCuisine: ['North Indian'],
        mealsPerDay: 6,
      });
    }
    return questionnaire;
  }

  // Clinical Fallback Generator for 7-Day Plan
  generateClinicalWeeklyFallback(profile, questionnaire, datesList) {
    const isVeg = questionnaire?.dietType === 'Vegetarian' || questionnaire?.dietType === 'Jain' || questionnaire?.dietType === 'Vegan';
    const isJain = questionnaire?.dietType === 'Jain';
    const isVegan = questionnaire?.dietType === 'Vegan';

    const mealTemplates = [
      {
        b: {
          mealId: 'b_1',
          mealName: isVeg ? 'Steamed Oats Idli with Coconut Chutney' : 'Egg White Omelette with Whole Wheat Toast',
          ingredients: isVeg ? ['Oats powder', 'Rava', 'Curd', 'Mustard seeds', 'Curry leaves', 'Grated coconut'] : ['3 Egg whites', 'Spinach', 'Tomatoes', 'Olive oil', '2 Brown bread slices'],
          servingSize: '2 Idlis (150g)',
          calories: 280,
          protein: 12,
          carbohydrates: 38,
          fat: 8,
          fiber: 6,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '15 Mins',
          reasonRecommended: 'High complex fiber slows glucose absorption and stabilizes morning insulin.',
          healthyAlternative: 'Moong Dal Chela with Mint Chutney',
        },
        ms: {
          mealId: 'ms_1',
          mealName: 'Handful of Roasted Almonds & Walnuts',
          ingredients: ['10 Almonds', '4 Walnut halves', 'Cinnamon powder pinch'],
          servingSize: '30g',
          calories: 160,
          protein: 6,
          carbohydrates: 8,
          fat: 14,
          fiber: 4,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Healthy monounsaturated fats prevent mid-morning hypoglycemia dips.',
          healthyAlternative: 'Sprouted Moong Salad',
        },
        l: {
          mealId: 'l_1',
          mealName: isVeg ? 'Multigrain Roti with Dal Tadka & Bhindi Masala' : 'Grilled Chicken Breast with Brown Rice & Cucumber Raita',
          ingredients: isVeg ? ['2 Multigrain rotis', 'Yellow arhar dal', 'Okra (Bhindi)', 'Mustard oil', 'Turmeric'] : ['150g Chicken breast', '1 cup Brown rice', 'Cucumber', 'Curd', 'Cumin'],
          servingSize: '1 Plate (350g)',
          calories: 440,
          protein: 24,
          carbohydrates: 52,
          fat: 14,
          fiber: 9,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '30 Mins',
          reasonRecommended: 'Balanced protein-fiber matrix keeps post-prandial sugar spike under 140 mg/dL.',
          healthyAlternative: 'Quinoa Khichdi with Mixed Veggies',
        },
        es: {
          mealId: 'es_1',
          mealName: 'Green Tea & Roasted Chana (Chickpeas)',
          ingredients: ['1 cup Green Tea', '1/2 cup Roasted Chana with skin', 'Rock salt'],
          servingSize: '1 Cup + 40g',
          calories: 140,
          protein: 7,
          carbohydrates: 20,
          fat: 3,
          fiber: 5,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Rich in polyphenols and low GI carbohydrates for evening energy.',
          healthyAlternative: 'Boiled Black Chana Chaat',
        },
        d: {
          mealId: 'd_1',
          mealName: isVeg ? 'Palak Paneer with Barley Roti & Green Salad' : 'Tandoori Fish Fillet with Steamed Broccoli & Salad',
          ingredients: isVeg ? ['Spinach puree', 'Paneer cubes 80g', '1 Barley roti', 'Cucumber', 'Tomatoes'] : ['150g White fish fillet', 'Steamed broccoli', 'Lemon juice', 'Olive oil'],
          servingSize: '1 Plate (300g)',
          calories: 380,
          protein: 22,
          carbohydrates: 30,
          fat: 16,
          fiber: 8,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '25 Mins',
          reasonRecommended: 'Low carb, high magnesium meal supports nocturnal insulin sensitivity.',
          healthyAlternative: 'Tofu stir-fry with Bell Peppers',
        },
        bs: {
          mealId: 'bs_1',
          mealName: isVegan ? 'Unsweetened Almond Milk with Cinnamon' : 'Warm Skimmed Milk with Turmeric & Pinch of Black Pepper',
          ingredients: ['1 Glass Skimmed Milk 200ml', 'Organic Turmeric 1/2 tsp', 'Black pepper'],
          servingSize: '200 ml',
          calories: 110,
          protein: 7,
          carbohydrates: 10,
          fat: 2,
          fiber: 0,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Prevents dawn phenomenon and late-night hypoglycemia.',
          healthyAlternative: 'Chamomile Herbal Tea',
        },
      },
      {
        b: {
          mealId: 'b_2',
          mealName: 'Moong Dal Chela with Cottage Cheese (Paneer) Filling',
          ingredients: ['Soaked Moong dal paste', 'Grated Paneer 40g', 'Coriander', 'Green chili', 'Olive oil'],
          servingSize: '2 Chelas (180g)',
          calories: 310,
          protein: 16,
          carbohydrates: 34,
          fat: 11,
          fiber: 7,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '20 Mins',
          reasonRecommended: 'Plant-based legume protein with slow-release starch.',
          healthyAlternative: 'Vegetable Dalia Upma',
        },
        ms: {
          mealId: 'ms_2',
          mealName: 'Fresh Papaya Cubes with Chia Seeds',
          ingredients: ['1 cup Fresh Papaya', '1 tsp Soaked Chia seeds'],
          servingSize: '150g',
          calories: 90,
          protein: 2,
          carbohydrates: 18,
          fat: 2,
          fiber: 5,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Low glycemic index fruit rich in digestive enzymes and soluble fiber.',
          healthyAlternative: 'Green Apple Slices with Peanut Butter',
        },
        l: {
          mealId: 'l_2',
          mealName: isVeg ? 'Brown Rice Veg Biryani with Cucumber Raita' : 'Chicken Tikka Curry with 1 Whole Wheat Naan & Salad',
          ingredients: isVeg ? ['Brown basmati rice', 'Beans', 'Carrots', 'Peas', 'Curd', 'Biryani spices'] : ['Lean chicken breast', 'Yogurt marinade', 'Whole wheat flour naan', 'Onions'],
          servingSize: '1 Bowl (320g)',
          calories: 460,
          protein: 22,
          carbohydrates: 58,
          fat: 12,
          fiber: 8,
          estimatedGlycemicImpact: 'Medium',
          preparationTime: '35 Mins',
          reasonRecommended: 'Complex grains combined with vegetables slow spike in blood sugar.',
          healthyAlternative: 'Soya Chunk Curry with Missi Roti',
        },
        es: {
          mealId: 'es_2',
          mealName: 'Sprouted Black Chana Salad with Lemon Juice',
          ingredients: ['Sprouted Black Chana 1 cup', 'Chopped onion', 'Tomato', 'Lemon juice', 'Chaat masala'],
          servingSize: '1 Bowl (150g)',
          calories: 160,
          protein: 9,
          carbohydrates: 24,
          fat: 2,
          fiber: 7,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '10 Mins',
          reasonRecommended: 'Bioavailable vitamins and high satiety fiber profile.',
          healthyAlternative: 'Roasted Makhana (Fox Nuts)',
        },
        d: {
          mealId: 'd_2',
          mealName: 'Vegetable Soup with Grilled Tofu / Paneer Skewers',
          ingredients: ['Clear vegetable broth', 'Broccoli', 'Carrots', 'Tofu/Paneer 100g', 'Herbs'],
          servingSize: '1 Large Bowl',
          calories: 320,
          protein: 18,
          carbohydrates: 22,
          fat: 14,
          fiber: 6,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '20 Mins',
          reasonRecommended: 'Light dinner optimizing insulin sensitivity during sleep hours.',
          healthyAlternative: 'Lauki (Bottle Gourd) Curry with 1 Jowar Roti',
        },
        bs: {
          mealId: 'bs_2',
          mealName: 'Soaked Flaxseeds in Warm Water',
          ingredients: ['1 tbsp Flaxseeds', '1 glass Warm water'],
          servingSize: '1 Glass',
          calories: 55,
          protein: 2,
          carbohydrates: 3,
          fat: 4,
          fiber: 3,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '2 Mins',
          reasonRecommended: 'Omega-3 fatty acids reduce systemic inflammation.',
          healthyAlternative: 'Warm Herbal Tea',
        },
      },
    ];

    const dailyPlans = datesList.map((dt, idx) => {
      const tmpl = mealTemplates[idx % mealTemplates.length];
      const dayCalories = tmpl.b.calories + tmpl.ms.calories + tmpl.l.calories + tmpl.es.calories + tmpl.d.calories + tmpl.bs.calories;
      const dayProtein = tmpl.b.protein + tmpl.ms.protein + tmpl.l.protein + tmpl.es.protein + tmpl.d.protein + tmpl.bs.protein;
      const dayCarbs = tmpl.b.carbohydrates + tmpl.ms.carbohydrates + tmpl.l.carbohydrates + tmpl.es.carbohydrates + tmpl.d.carbohydrates + tmpl.bs.carbohydrates;
      const dayFat = tmpl.b.fat + tmpl.ms.fat + tmpl.l.fat + tmpl.es.fat + tmpl.d.fat + tmpl.bs.fat;
      const dayFiber = tmpl.b.fiber + tmpl.ms.fiber + tmpl.l.fiber + tmpl.es.fiber + tmpl.d.fiber + tmpl.bs.fiber;

      return {
        date: dt.dateStr,
        dayName: dt.dayName,
        breakfast: { ...tmpl.b, mealId: `b_${dt.dateStr}` },
        morningSnack: { ...tmpl.ms, mealId: `ms_${dt.dateStr}` },
        lunch: { ...tmpl.l, mealId: `l_${dt.dateStr}` },
        eveningSnack: { ...tmpl.es, mealId: `es_${dt.dateStr}` },
        dinner: { ...tmpl.d, mealId: `d_${dt.dateStr}` },
        bedtimeSnack: { ...tmpl.bs, mealId: `bs_${dt.dateStr}` },
        nutritionSummary: {
          calories: dayCalories,
          protein: dayProtein,
          carbs: dayCarbs,
          fat: dayFat,
          fiber: dayFiber,
          waterGoal: questionnaire?.waterGoal || 2.5,
        },
      };
    });

    const avgCalories = Math.round(dailyPlans.reduce((a, c) => a + c.nutritionSummary.calories, 0) / 7);
    const avgProtein = Math.round(dailyPlans.reduce((a, c) => a + c.nutritionSummary.protein, 0) / 7);
    const avgCarbs = Math.round(dailyPlans.reduce((a, c) => a + c.nutritionSummary.carbs, 0) / 7);
    const avgFat = Math.round(dailyPlans.reduce((a, c) => a + c.nutritionSummary.fat, 0) / 7);
    const avgFiber = Math.round(dailyPlans.reduce((a, c) => a + c.nutritionSummary.fiber, 0) / 7);

    return {
      dailyPlans,
      weeklySummary: {
        avgCalories,
        avgProtein,
        avgCarbs,
        avgFat,
        avgFiber,
        expectedWeightProgress: questionnaire?.weightGoal === 'Weight Loss' ? '0.5 kg healthy reduction per week' : 'Maintain optimal metabolic weight',
        expectedSugarControl: 'HbA1c optimization with post-meal readings <140 mg/dL',
      },
      shoppingList: {
        vegetables: [
          { name: 'Spinach / Palak', quantity: '500g' },
          { name: 'Broccoli & Cauliflower', quantity: '1 kg' },
          { name: 'Cucumber & Tomatoes', quantity: '1.5 kg' },
          { name: 'Okra (Bhindi)', quantity: '500g' },
        ],
        fruits: [
          { name: 'Papaya', quantity: '1 Whole' },
          { name: 'Green Apples', quantity: '6 Pieces' },
        ],
        grains: [
          { name: 'Rolled Oats & Rava', quantity: '1 kg' },
          { name: 'Multigrain Atta', quantity: '2 kg' },
          { name: 'Brown Basmati Rice', quantity: '1 kg' },
          { name: 'Quinoa', quantity: '500g' },
        ],
        protein: [
          { name: 'Moong Dal & Yellow Arhar Dal', quantity: '1 kg' },
          { name: 'Black Chana & Sprouts', quantity: '1 kg' },
          { name: 'Fresh Cottage Cheese (Paneer)', quantity: '500g' },
          { name: isVeg ? 'Tofu Cubes' : 'Lean Chicken Breast & Fish Fillets', quantity: '1 kg' },
        ],
        dairy: [
          { name: 'Low Fat Curd / Yogurt', quantity: '1 kg' },
          { name: 'Skimmed Milk', quantity: '2 Liters' },
        ],
        spices: [
          { name: 'Turmeric, Cumin, Mustard seeds', quantity: '1 Pack' },
          { name: 'Cinnamon & Black Pepper', quantity: '100g' },
        ],
        other: [
          { name: 'Raw Almonds & Walnuts', quantity: '250g' },
          { name: 'Chia seeds & Flaxseeds', quantity: '200g' },
          { name: 'Green Tea Bags', quantity: '1 Box' },
        ],
      },
      recommendations: {
        foodsToAvoid: ['Refined white sugar & syrups', 'Deep fried snacks & maida items', 'Sweetened fruit juices & sodas', 'High GI refined white rice'],
        foodsToEatMore: ['Leafy green vegetables', 'Whole legumes & dal sprouts', 'Chia seeds & cinnamon', 'Low fat paneer / tofu'],
        hydrationTips: [`Maintain at least ${questionnaire?.waterGoal || 2.5} Liters of water daily`, 'Drink 1 glass of water 20 mins before major meals', 'Incorporate unsweetened green tea or lemon water'],
        exerciseSuggestions: ['30 mins brisk walking post lunch or dinner', 'Light resistance training 3 days a week'],
        mealTimingAdvice: ['Never skip breakfast to prevent mid-day glycemic spikes', 'Eat dinner at least 2.5 hours before sleep time'],
      },
    };
  }

  // 3. Generate Full 7-Day Plan
  async generateWeeklyDietPlan(userId) {
    // 1. Gather all patient metrics
    const [profile, user, bloodSugarLogs, meds, insulin, questionnaire, analytics] = await Promise.all([
      PatientProfile.findOne({ userId }),
      User.findById(userId).select('-password'),
      BloodSugarLog.find({ userId }).sort({ createdAt: -1 }).limit(15),
      Medication.find({ userId, status: 'Active' }),
      InsulinSchedule.find({ userId, status: 'Active' }),
      DietQuestionnaire.findOne({ userId }),
      analyticsService.getDashboardAnalytics(userId, 30),
    ]);

    // Construct 7 actual dates starting from today
    const datesList = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      datesList.push({
        dateStr: this.formatDateStr(nextDate),
        dayName: nextDate.toLocaleDateString('en-US', { weekday: 'long' }),
      });
    }

    const weekStartDate = datesList[0].dateStr;
    const weekEndDate = datesList[6].dateStr;

    let planOutput = null;

    if (groqService.isConfigured()) {
      try {
        const systemInstruction =
          'You are an expert Endocrinologist, Diabetes Specialist, and Clinical Nutritionist. Generate a 7-day personalized meal plan in valid JSON. Each meal object (breakfast, morningSnack, lunch, eveningSnack, dinner, bedtimeSnack) MUST include "mealId" (string), "mealName" (string dish name), "ingredients" (string array), "servingSize" (string), "calories" (number), "protein" (number), "carbohydrates" (number), "fat" (number), "fiber" (number), "estimatedGlycemicImpact" ("Low"|"Medium"|"High"), "preparationTime" (string), "reasonRecommended" (string), and "healthyAlternative" (string). Format structure matching: {"dailyPlans":[{"date":"","dayName":"","breakfast":{},"morningSnack":{},"lunch":{},"eveningSnack":{},"dinner":{},"bedtimeSnack":{},"nutritionSummary":{}}],"weeklySummary":{},"shoppingList":{},"recommendations":{}}. Never output markdown.';
        const prompt = `Patient Profile: Age ${profile?.age || 35}, Diabetes Type: ${profile?.diabetesType || 'Type 2'}, Weight: ${profile?.weight || 70}kg, Height: ${profile?.height || 170}cm, BMI: ${profile?.bmi || 24.2}, HbA1c: ${profile?.hba1c || 6.5}%. Diet Type: ${questionnaire?.dietType || 'Vegetarian'}, Cuisines: ${questionnaire?.preferredCuisine?.join(', ') || 'Indian'}, Allergies: ${questionnaire?.allergies?.join(', ') || 'None'}, Water Goal: ${questionnaire?.waterGoal || 2.5}L, Dates: ${datesList.map((d) => d.dateStr).join(', ')}. Generate 7-day meal plan.`;

        const rawOutput = await groqService.generateStructuredJson(systemInstruction, prompt);
        planOutput = this.sanitizeWeeklyPlan(rawOutput, datesList, questionnaire);
      } catch (err) {
        console.warn('Groq 7-Day Diet Generation failed, switching to clinical engine:', err.message);
      }
    }

    if (!planOutput || !planOutput.dailyPlans || planOutput.dailyPlans.length === 0) {
      planOutput = this.generateClinicalWeeklyFallback(profile, questionnaire, datesList);
    }

    // Archive all previous active plans
    await WeeklyDietPlan.updateMany({ userId, status: 'Active' }, { $set: { status: 'Archived' } });

    // Save new WeeklyDietPlan
    const newWeeklyPlan = await WeeklyDietPlan.create({
      userId,
      weekStartDate,
      weekEndDate,
      status: 'Active',
      dailyPlans: planOutput.dailyPlans,
      weeklySummary: planOutput.weeklySummary,
      shoppingList: planOutput.shoppingList,
      recommendations: planOutput.recommendations,
    });

    // Save Shopping List document
    await ShoppingList.findOneAndDelete({ userId, weeklyPlanId: newWeeklyPlan._id });
    const shoppingDoc = await ShoppingList.create({
      userId,
      weeklyPlanId: newWeeklyPlan._id,
      categories: {
        vegetables: planOutput.shoppingList?.vegetables || [],
        fruits: planOutput.shoppingList?.fruits || [],
        grains: planOutput.shoppingList?.grains || [],
        protein: planOutput.shoppingList?.protein || [],
        dairy: planOutput.shoppingList?.dairy || [],
        spices: planOutput.shoppingList?.spices || [],
        other: planOutput.shoppingList?.other || [],
      },
    });

    return { weeklyPlan: newWeeklyPlan, shoppingList: shoppingDoc };
  }

  // 4. Get Current Active Week Plan
  async getCurrentWeekPlan(userId) {
    let plan = await WeeklyDietPlan.findOne({ userId, status: 'Active' }).sort({ createdAt: -1 });
    if (!plan) {
      const generated = await this.generateWeeklyDietPlan(userId);
      plan = generated.weeklyPlan;
    } else if (plan.dailyPlans && plan.dailyPlans.length > 0) {
      // Ensure dailyPlans are sanitized if loaded from older DB records
      const datesList = plan.dailyPlans.map((dp) => ({ dateStr: dp.date, dayName: dp.dayName }));
      const sanitized = this.sanitizeWeeklyPlan(plan, datesList);
      if (sanitized && sanitized.dailyPlans) {
        plan.dailyPlans = sanitized.dailyPlans;
      }
    }
    return plan;
  }

  // 5. Get Diet Plan for specific date
  async getDayDiet(userId, dateStr) {
    const plan = await this.getCurrentWeekPlan(userId);
    const dayPlan = plan.dailyPlans.find((dp) => dp.date === dateStr) || plan.dailyPlans[0];
    return { date: dateStr, dayPlan, weeklyPlanId: plan._id };
  }

  // 6. Manual Edit Meal
  async editMeal(userId, { date, mealType, customMeal }) {
    const plan = await WeeklyDietPlan.findOne({ userId, status: 'Active' });
    if (!plan) throw new Error('No active diet plan found.');

    const dayIndex = plan.dailyPlans.findIndex((dp) => dp.date === date);
    if (dayIndex === -1) throw new Error('Date not found in current weekly plan.');

    const originalMeal = plan.dailyPlans[dayIndex][mealType];
    const updatedMeal = {
      ...originalMeal,
      ...customMeal,
      mealId: originalMeal?.mealId || `${mealType}_${date}`,
    };

    plan.dailyPlans[dayIndex][mealType] = updatedMeal;

    // Recalculate Day Nutrition Summary
    const day = plan.dailyPlans[dayIndex];
    const meals = [day.breakfast, day.morningSnack, day.lunch, day.eveningSnack, day.dinner, day.bedtimeSnack];
    day.nutritionSummary.calories = meals.reduce((a, m) => a + (m?.calories || 0), 0);
    day.nutritionSummary.protein = meals.reduce((a, m) => a + (m?.protein || 0), 0);
    day.nutritionSummary.carbs = meals.reduce((a, m) => a + (m?.carbohydrates || 0), 0);
    day.nutritionSummary.fat = meals.reduce((a, m) => a + (m?.fat || 0), 0);
    day.nutritionSummary.fiber = meals.reduce((a, m) => a + (m?.fiber || 0), 0);

    await plan.save();

    // Log Meal Replacement Record
    await MealReplacement.create({
      userId,
      weeklyPlanId: plan._id,
      date,
      mealType,
      originalMeal,
      updatedMeal,
      reason: customMeal.reason || 'Manual user meal edit',
    });

    return { dayPlan: plan.dailyPlans[dayIndex], updatedMeal };
  }

  // 7. AI Single Meal Replacement (Regenerate ONLY that meal)
  async replaceSingleMealAI(userId, { date, mealType, replacementReason }) {
    const plan = await WeeklyDietPlan.findOne({ userId, status: 'Active' });
    if (!plan) throw new Error('No active diet plan found.');

    const dayIndex = plan.dailyPlans.findIndex((dp) => dp.date === date);
    if (dayIndex === -1) throw new Error('Date not found in current weekly plan.');

    const originalMeal = plan.dailyPlans[dayIndex][mealType];
    const questionnaire = await DietQuestionnaire.findOne({ userId });

    let replacementMeal = null;
    if (groqService.isConfigured()) {
      try {
        const systemInstruction =
          'You are an expert Endocrinologist and Clinical Nutritionist. Generate a single meal replacement in valid JSON matching: {"mealName":"","ingredients":[],"servingSize":"","calories":0,"protein":0,"carbohydrates":0,"fat":0,"fiber":0,"estimatedGlycemicImpact":"Low","preparationTime":"","reasonRecommended":"","healthyAlternative":""}. Never output markdown.';
        const prompt = `Generate a single diabetes-friendly ${mealType} replacement meal for date ${date}. Reason: ${replacementReason || 'Preference'}. Diet Type: ${questionnaire?.dietType || 'Vegetarian'}, Allergies: ${questionnaire?.allergies?.join(', ') || 'None'}. Keep calories and glycemic impact similar to original: ${originalMeal?.mealName || ''}.`;

        replacementMeal = await groqService.generateStructuredJson(systemInstruction, prompt);
      } catch (err) {
        console.warn('Groq single meal replacement failed, using fallback options:', err.message);
      }
    }

    // Clinical Fallback Replacements list by meal type
    const fallbackOptions = {
      breakfast: [
        {
          mealName: 'Besan Chela with Mint Chutney & Cucumber',
          ingredients: ['Gram flour (Besan)', 'Spinach', 'Onions', 'Green chili', 'Mint chutney'],
          servingSize: '2 Chelas (160g)',
          calories: 270,
          protein: 13,
          carbohydrates: 36,
          fat: 8,
          fiber: 7,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '15 Mins',
          reasonRecommended: 'High complex protein legume chela preventing morning spike.',
          healthyAlternative: 'Sprouted Moong Dosa',
        },
        {
          mealName: 'Vegetable Dalia Upma with Roasted Peanuts',
          ingredients: ['Broken wheat (Dalia)', 'Carrots', 'Peas', 'Peanuts', 'Curry leaves'],
          servingSize: '1 Bowl (200g)',
          calories: 290,
          protein: 11,
          carbohydrates: 42,
          fat: 9,
          fiber: 8,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '20 Mins',
          reasonRecommended: 'Rich in insoluble fiber to sustain steady insulin secretion.',
          healthyAlternative: 'Oats Vegetable Upma',
        },
      ],
      morningSnack: [
        {
          mealName: 'Sprouted Moong Salad with Lemon & Pomegranate',
          ingredients: ['Sprouted green moong 1 cup', 'Pomegranate seeds 2 tbsp', 'Lemon juice', 'Coriander'],
          servingSize: '1 Bowl (140g)',
          calories: 140,
          protein: 8,
          carbohydrates: 22,
          fat: 1,
          fiber: 6,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Enzyme-rich fresh sprouts supporting metabolic rate.',
          healthyAlternative: 'Handful of Pumpkin & Sunflower seeds',
        },
      ],
      lunch: [
        {
          mealName: 'Jowar Roti with Baingan Bharta & Curd',
          ingredients: ['2 Jowar rotis', 'Roasted eggplant bharta', 'Low fat curd 100g', 'Salad'],
          servingSize: '1 Plate (340g)',
          calories: 410,
          protein: 18,
          carbohydrates: 54,
          fat: 12,
          fiber: 10,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '30 Mins',
          reasonRecommended: 'Gluten-free sorghum millet lowers post-prandial glycemic response.',
          healthyAlternative: 'Ragi Roti with Paneer Bhurji',
        },
      ],
      eveningSnack: [
        {
          mealName: 'Roasted Makhana (Fox Nuts) with Rock Salt & Black Pepper',
          ingredients: ['Fox nuts 30g', 'Olive oil 1 tsp', 'Black pepper', 'Rock salt'],
          servingSize: '1 Large Bowl (30g)',
          calories: 130,
          protein: 4,
          carbohydrates: 21,
          fat: 3,
          fiber: 4,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '5 Mins',
          reasonRecommended: 'Crispy low-calorie snack with low glycemic load.',
          healthyAlternative: 'Boiled Chana Salad',
        },
      ],
      dinner: [
        {
          mealName: 'Paneer / Tofu Tikka Salad with Grilled Bell Peppers',
          ingredients: ['Paneer/Tofu 120g', 'Bell peppers', 'Curd marinade', 'Lemon Juice', 'Green Salad'],
          servingSize: '1 Plate (250g)',
          calories: 340,
          protein: 20,
          carbohydrates: 18,
          fat: 16,
          fiber: 6,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '20 Mins',
          reasonRecommended: 'Protein-dense dinner maintaining nocturnal euglycemia.',
          healthyAlternative: 'Soya Chunk Salad with Mint Dressing',
        },
      ],
      bedtimeSnack: [
        {
          mealName: 'Chamomile Herbal Tea with Soaked Almonds',
          ingredients: ['1 Cup Chamomile tea', '5 Soaked almonds'],
          servingSize: '1 Cup + 5 Nuts',
          calories: 60,
          protein: 2,
          carbohydrates: 3,
          fat: 4,
          fiber: 2,
          estimatedGlycemicImpact: 'Low',
          preparationTime: '3 Mins',
          reasonRecommended: 'Calming herbs promote restful sleep and prevent night sugar drops.',
          healthyAlternative: 'Warm Cinnamon Milk',
        },
      ],
    };

    const typeKey = mealType in fallbackOptions ? mealType : 'lunch';
    const opts = fallbackOptions[typeKey] || fallbackOptions.lunch;
    const replacementTemplate = replacementMeal || opts[Math.floor(Math.random() * opts.length)];

    const updatedMeal = this.sanitizeMeal(replacementTemplate, mealType, date, 'replaced');

    plan.dailyPlans[dayIndex][mealType] = updatedMeal;

    // Recalculate Day Nutrition
    const day = plan.dailyPlans[dayIndex];
    const meals = [day.breakfast, day.morningSnack, day.lunch, day.eveningSnack, day.dinner, day.bedtimeSnack];
    day.nutritionSummary.calories = meals.reduce((a, m) => a + (m?.calories || 0), 0);
    day.nutritionSummary.protein = meals.reduce((a, m) => a + (m?.protein || 0), 0);
    day.nutritionSummary.carbs = meals.reduce((a, m) => a + (m?.carbohydrates || 0), 0);
    day.nutritionSummary.fat = meals.reduce((a, m) => a + (m?.fat || 0), 0);
    day.nutritionSummary.fiber = meals.reduce((a, m) => a + (m?.fiber || 0), 0);

    await plan.save();

    // Log Replacement
    await MealReplacement.create({
      userId,
      weeklyPlanId: plan._id,
      date,
      mealType,
      originalMeal,
      updatedMeal,
      reason: replacementReason || 'Single-meal AI replacement requested by patient',
    });

    return { dayPlan: plan.dailyPlans[dayIndex], updatedMeal };
  }

  // 8. Mark Complete / Skip Meal
  async completeMeal(userId, { date, mealType, status }) {
    const plan = await WeeklyDietPlan.findOne({ userId, status: 'Active' });
    if (!plan) throw new Error('No active diet plan found.');

    const dayIndex = plan.dailyPlans.findIndex((dp) => dp.date === date);
    if (dayIndex === -1) throw new Error('Date not found in current weekly plan.');

    const targetMeal = plan.dailyPlans[dayIndex][mealType];
    if (targetMeal) {
      targetMeal.status = status;
      await plan.save();

      // Save to MealLog history
      await MealLog.create({
        userId,
        date,
        mealType,
        mealId: targetMeal.mealId,
        mealName: targetMeal.mealName,
        status,
        completedAt: new Date(),
      });
    }

    return { dayPlan: plan.dailyPlans[dayIndex], meal: targetMeal };
  }

  // 9. Get Shopping List
  async getShoppingList(userId) {
    const plan = await this.getCurrentWeekPlan(userId);
    let shopping = await ShoppingList.findOne({ userId, weeklyPlanId: plan._id });
    if (!shopping) {
      shopping = await ShoppingList.create({
        userId,
        weeklyPlanId: plan._id,
        categories: plan.shoppingList || {},
      });
    }
    return shopping;
  }
}

module.exports = new DietService();
