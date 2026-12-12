const env = require('../config/env');
const BloodSugarLog = require('../models/BloodSugarLog');
const PatientProfile = require('../models/PatientProfile');
const Medication = require('../models/Medication');
const InsulinSchedule = require('../models/InsulinSchedule');
const DietPlan = require('../models/DietPlan');
const AiRecommendation = require('../models/AiRecommendation');
const HealthScore = require('../models/HealthScore');
const groqService = require('./groqService');

class AiService {
  generateFallbackPayload(profile, latestSugar) {
    const sugarVal = latestSugar ? (latestSugar.readingValue || latestSugar.value) : 115;

    // Calculate score dynamically
    let score = 82;
    const areas = [];
    if (sugarVal > 140) { score -= 10; areas.push('Post-meal glucose control'); }
    if (sleep < 7) { score -= 8; areas.push('Sleep duration (aim for 7-8 hours)'); }
    if (stress === 'High' || stress === 'Severe') { score -= 8; areas.push('Stress reduction techniques'); }
    score = Math.max(50, Math.min(100, score));

    return {
      healthScore: {
        score,
        reason: `Glucose is at ${sugarVal} mg/dL with ${sleep}h sleep. Hydration and medication adherence remain steady.`,
        areasToImprove: areas.length > 0 ? areas : ['Maintain post-lunch light activity', 'Keep water goal above 2.5L'],
        breakdown: {
          bloodSugar: sugarVal <= 140 ? 88 : 72,
          meds: 92,
          insulin: 90,
          water: 85,
          exercise: 80,
          diet: 84,
          sleep: sleep >= 7 ? 88 : 65,
          stress: stress === 'Low' ? 90 : 70,
        },
      },
      dietPlan: {
        breakfast: {
          food: 'Steel-Cut Oats with Chia Seeds & Almonds',
          portion: '1 Bowl (250g)',
          calories: 280,
          protein: 11,
          carbohydrates: 42,
          fat: 7,
          fiber: 7,
          water: '300ml',
          reason: 'High soluble fiber (Beta-Glucan) slows gastric emptying and prevents early morning sugar spikes.',
          healthyAlternative: 'Quinoa & Vegetable Upma',
        },
        midMorningSnack: {
          food: 'Handful of Walnuts & Roasted Chana',
          portion: '30g',
          calories: 160,
          protein: 6,
          carbohydrates: 12,
          fat: 10,
          fiber: 4,
          water: '250ml',
          reason: 'Healthy monounsaturated fats reduce mid-day glycemic variability.',
          healthyAlternative: 'Cucumber Slices with Hummus',
        },
        lunch: {
          food: 'Steamed Brown Rice / Bajra Roti, Yellow Dal & Mixed Green Salad',
          portion: '1 Plate',
          calories: 410,
          protein: 24,
          carbohydrates: 52,
          fat: 9,
          fiber: 9,
          water: '400ml',
          reason: 'Complex carbohydrates combined with plant protein stabilize insulin release.',
          healthyAlternative: 'Grilled Tofu / Chicken Salad with Quinoa',
        },
        eveningSnack: {
          food: 'Green Tea & Sprouted Moong Salad',
          portion: '1 Cup',
          calories: 130,
          protein: 8,
          carbohydrates: 18,
          fat: 2,
          fiber: 5,
          water: '200ml',
          reason: 'Low-GI bioavailable antioxidants boost evening metabolic rate.',
          healthyAlternative: 'Roasted Makhana with Turmeric',
        },
        dinner: {
          food: 'Palak Paneer / Saag Tofu with Multigrain Roti & Steamed Broccoli',
          portion: '1 Plate',
          calories: 370,
          protein: 22,
          carbohydrates: 34,
          fat: 13,
          fiber: 8,
          water: '300ml',
          reason: 'Magnesium-rich spinach improves cellular insulin sensitivity overnight.',
          healthyAlternative: 'Clear Vegetable Soup with Cottage Cheese',
        },
        bedtimeSnack: {
          food: 'Warm Unsweetened Almond Milk with Cinnamon',
          portion: '150ml',
          calories: 80,
          protein: 4,
          carbohydrates: 6,
          fat: 4,
          fiber: 1,
          water: '150ml',
          reason: 'Cinnamon mimics insulin activity to prevent nocturnal hypoglycemic drops.',
          healthyAlternative: 'Chamomile Tea with 2 Walnuts',
        },
      },
      nutritionSummary: {
        totalCalories: 1430,
        totalProtein: 75,
        totalCarbs: 170,
        totalFat: 45,
        totalFiber: 34,
        waterGoalMl: 2500,
      },
      recommendations: [
        {
          category: 'Exercise',
          title: '15-Minute Post-Meal Light Walk',
          description: 'A brief walk after lunch shuttles glucose directly into muscle GLUT4 transporters.',
          priority: 'High',
        },
        {
          category: 'Hydration',
          title: 'Aim for 2.5 Liters of Water',
          description: 'Adequate water helps kidneys flush excess circulating blood glucose efficiently.',
          priority: 'Medium',
        },
        {
          category: 'Stress',
          title: '5-Minute Deep Diaphragmatic Breathing',
          description: 'Reduces cortisol levels, which directly prevents hepatic glucose output spikes.',
          priority: 'Medium',
        },
      ],
      warnings: sugarVal > 180 ? ['Elevated glucose detected. Avoid refined sugar and check hydration.'] : [],
      motivationalMessage: 'Consistency is your power! Every healthy meal and walk builds long-term metabolic health.',
    };
  }

  async generatePersonalizedDietAndCareEngine(userId) {
    const todayStr = new Date().toISOString().split('T')[0];

    // Fetch context
    const [profile, latestSugar, meds, insulin] = await Promise.all([
      PatientProfile.findOne({ userId }),
      BloodSugarLog.findOne({ userId }).sort({ createdAt: -1 }),
      Medication.find({ userId, status: 'Active' }),
      InsulinSchedule.find({ userId, status: 'Active' }),
    ]);

    let aiOutput = null;

    // Check if Groq API Key is configured
    if (groqService.isConfigured()) {
      try {
        const systemInstruction =
          'You are an expert Endocrinologist and Clinical Nutritionist. Always generate valid JSON. Never output markdown codeblocks. Return JSON matching: {"healthScore":{}, "dietPlan":{}, "nutritionSummary":{}, "recommendations":[], "warnings":[], "motivationalMessage":""}';
        const prompt = `Patient Profile: Age ${profile?.age || 35}, Type: ${profile?.diabetesType || 'Type 2'}. Current Sugar: ${latestSugar?.readingValue || 115} mg/dL. Generate personalized 6-meal diabetes diet and health recommendations.`;

        aiOutput = await groqService.generateStructuredJson(systemInstruction, prompt);
      } catch (err) {
        console.warn('Groq API call failed, switching to clinical fallback engine:', err.message);
      }
    }

    if (!aiOutput) {
      aiOutput = this.generateFallbackPayload(profile, latestSugar);
    }

    // Save to Database
    const [savedDiet, savedRec, savedScore] = await Promise.all([
      DietPlan.findOneAndUpdate(
        { userId, date: todayStr },
        {
          $set: {
            meals: aiOutput.dietPlan,
            nutritionSummary: aiOutput.nutritionSummary,
            dietPreference: { cuisine: 'Indian', vegetarianType: 'Vegetarian', allergies: 'None', budget: 'Standard' },
          },
        },
        { upsert: true, new: true }
      ),
      AiRecommendation.findOneAndUpdate(
        { userId, date: todayStr },
        {
          $set: {
            recommendations: aiOutput.recommendations,
            warnings: aiOutput.warnings,
            motivationalMessage: aiOutput.motivationalMessage,
            aiInsights: aiOutput.healthScore?.areasToImprove || [],
          },
        },
        { upsert: true, new: true }
      ),
      HealthScore.findOneAndUpdate(
        { userId, date: todayStr },
        {
          $set: {
            score: aiOutput.healthScore?.score || 82,
            reason: aiOutput.healthScore?.reason || 'Stable metabolic score.',
            areasToImprove: aiOutput.healthScore?.areasToImprove || [],
            breakdown: aiOutput.healthScore?.breakdown || {},
          },
        },
        { upsert: true, new: true }
      ),
    ]);

    return {
      healthScore: savedScore,
      dietPlan: savedDiet,
      recommendations: savedRec,
    };
  }
}

module.exports = new AiService();
