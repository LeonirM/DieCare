class InsightService {
  generateRuleBasedInsights({ latestSugar, totalWaterMl, medsTakenCount, exerciseMins, mealsLoggedCount }) {
    const insights = [];

    // Water rule
    const waterGoalMl = 2500;
    if (totalWaterMl < 1500) {
      insights.push({
        id: 'water_low',
        type: 'warning',
        title: 'Hydration Alert',
        message: `Drink more water! You have consumed ${(totalWaterMl / 1000).toFixed(1)}L of your ${waterGoalMl / 1000}L daily goal.`,
      });
    } else {
      insights.push({
        id: 'water_good',
        type: 'success',
        title: 'Hydration Target Achieved',
        message: `Great job! You reached ${(totalWaterMl / 1000).toFixed(1)}L of hydration today.`,
      });
    }

    // Sugar rule
    if (!latestSugar) {
      insights.push({
        id: 'sugar_missing',
        type: 'alert',
        title: 'Blood Sugar Log Needed',
        message: 'No blood sugar reading logged today. Record your fasting or post-meal glucose.',
      });
    } else if (latestSugar.value > 140) {
      insights.push({
        id: 'sugar_high',
        type: 'warning',
        title: 'Post-Meal Glucose Elevation',
        message: `Your latest reading is ${latestSugar.value} mg/dL (${(latestSugar.mealTime || 'Random').replace('_', ' ')}). Consider a 15-minute walk.`,
      });
    } else if (latestSugar.value < 70) {
      insights.push({
        id: 'sugar_low',
        type: 'alert',
        title: 'Hypoglycemia Warning',
        message: `Reading of ${latestSugar.value} mg/dL is low. Consume 15g fast-acting carbs immediately.`,
      });
    } else {
      insights.push({
        id: 'sugar_normal',
        type: 'success',
        title: 'Glucose in Optimal Range',
        message: `Latest reading of ${latestSugar.value} mg/dL is within healthy glycemic target range.`,
      });
    }

    // Exercise rule
    if (exerciseMins === 0) {
      insights.push({
        id: 'exercise_none',
        type: 'info',
        title: 'Daily Activity Reminder',
        message: 'You haven’t logged exercise today. A quick 20-minute brisk walk improves insulin sensitivity.',
      });
    } else {
      insights.push({
        id: 'exercise_good',
        type: 'success',
        title: 'Active Day',
        message: `Awesome! Logged ${exerciseMins} minutes of physical activity today.`,
      });
    }

    // Medication rule
    if (medsTakenCount > 0) {
      insights.push({
        id: 'meds_good',
        type: 'success',
        title: 'Medication Adherence',
        message: 'Excellent medicine adherence. All scheduled doses recorded.',
      });
    }

    return insights;
  }
}

module.exports = new InsightService();
