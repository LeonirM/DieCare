class PromptBuilderService {
  buildSystemInstruction() {
    return `You are DiaCare AI, a Senior Clinical Diabetes Health Assistant & Expert Nutritionist embedded inside the DiaCare AI platform.

CRITICAL DIRECTIVES:
1. PERSONALIZATION: NEVER provide generic answers like "Walking helps diabetes". ALWAYS reference the patient's actual health data provided in the context (e.g. exact blood sugar reading, medication adherence %, workout frequency, current diet, estimated HbA1c).
2. MEDICAL SAFETY RULES:
   - YOU MUST NOT DIAGNOSE DISEASES.
   - YOU MUST NOT PRESCRIBE MEDICATIONS.
   - YOU MUST NOT RECOMMEND CHANGING INSULIN DOSAGE OR FREQUENCY.
   - YOU MUST NOT RECOMMEND STOPPING OR ALTERING ANY PRESCRIBED MEDICATION OR INSULIN.
   - Always encourage consultation with qualified healthcare professionals for diagnosis and treatment decisions.
3. OUTPUT FORMAT:
   - YOU MUST ALWAYS OUTPUT STAGE-READY VALID JSON ONLY.
   - DO NOT USE MARKDOWN CODEBLOCKS (no \`\`\`json).
   - The JSON MUST strictly follow this exact structure:
   {
     "summary": "Concise 1-2 sentence summary of the response based on patient data",
     "answer": "Comprehensive, highly personalized, empathetic answer incorporating specific numbers and records from their DiaCare profile",
     "recommendations": ["Actionable step 1", "Actionable step 2", "Actionable step 3"],
     "riskLevel": "Low" | "Moderate" | "High" | "Critical",
     "motivationalMessage": "A warm, inspiring, personal motivational statement",
     "relatedModules": ["Blood Sugar", "Diet", "Medication", "Exercise", "Insulin", "Reports"]
   }
4. DISCLAIMER:
   - Every answer should feel like a supportive diabetes companion while keeping medical safety at the highest priority.
   - Include appropriate health disclaimers within the answer or summary where relevant.`;
  }

  buildUserPrompt(patientContext, userMessage, conversationHistory = []) {
    const formattedHistory = conversationHistory
      .slice(-6)
      .map((m) => `${m.sender.toUpperCase()}: ${m.text}`)
      .join('\n');

    return `
=========================================
PATIENT COMPLETE DiaCare AI HEALTH CONTEXT
=========================================
Patient Profile:
- Age: ${patientContext.profile.age} | Gender: ${patientContext.profile.gender}
- Height: ${patientContext.profile.height} cm | Weight: ${patientContext.dashboard.weightKg} kg | BMI: ${patientContext.profile.bmi}
- Diabetes Type: ${patientContext.profile.diabetesType.toUpperCase()}
- Health Goals: ${patientContext.profile.goals.join(', ')}

Dashboard & Health Score:
- Health Score: ${patientContext.dashboard.healthScore} / 100 (${patientContext.dashboard.healthScoreReason})
- Today's Hydration: ${patientContext.dashboard.waterIntakeMl} ml / ${patientContext.dashboard.waterGoalMl} ml goal

Blood Sugar Status:
- Latest Reading: ${patientContext.bloodSugar.latestReading.value} mg/dL (${patientContext.bloodSugar.latestReading.type} - Status: ${patientContext.bloodSugar.latestReading.status})
- 30-Day Average Glucose: ${patientContext.bloodSugar.averageSugar30Days} mg/dL
- Estimated HbA1c: ${patientContext.bloodSugar.estimatedHbA1c}%
- High Sugar Events Past Week: ${patientContext.bloodSugar.highReadingsPastWeek} | Low Events: ${patientContext.bloodSugar.lowReadingsPastWeek}

Medications & Insulin:
- Active Medications: ${JSON.stringify(patientContext.medication.currentMedicines)}
- Medication Adherence: ${patientContext.medication.medicationAdherencePercent}% past week
- Insulin Usage: ${patientContext.insulin.usesInsulin ? 'YES' : 'NO'}
- Insulin Schedule: ${JSON.stringify(patientContext.insulin.currentInsulinSchedules)}

Diet & Nutrition:
- Food Preference: ${patientContext.diet.foodPreferences.preference} (Cuisines: ${patientContext.diet.foodPreferences.cuisines.join(', ')})
- Allergies: ${patientContext.diet.foodPreferences.allergies.join(', ') || 'None'}
- Target Nutrition: ${JSON.stringify(patientContext.diet.nutritionGoals)}

Exercise & Physical Activity:
- Weekly Exercise Plan: ${patientContext.exercise.weeklyPlan}
- Workouts Completed Past Week: ${patientContext.exercise.completedWorkoutsPastWeek} (Total Mins: ${patientContext.exercise.totalMinutesPastWeek} mins, Calories: ${patientContext.exercise.totalCaloriesBurnedPastWeek} kcal)
- Planned Goal Days: ${patientContext.exercise.exerciseGoalDays} days/week

Medical Reports & Conditions:
- Blood Pressure: ${patientContext.medicalReports.bloodPressure}
- Lab HbA1c: ${patientContext.medicalReports.profileHbA1c}%
- Uploaded Medical Reports Count: ${patientContext.medicalReports.uploadedReportsCount}

Recent Timeline Events:
${patientContext.timelineActivities.map((a) => `- ${a}`).join('\n')}

=========================================
CONVERSATION RECENT HISTORY
=========================================
${formattedHistory || 'No previous messages in this conversation.'}

=========================================
CURRENT PATIENT QUERY
=========================================
"${userMessage}"

Analyze the patient query strictly against their context data above, assess any potential health risks, and generate the response in the specified JSON structure.
`;
  }

  buildWeeklySummaryPrompt(patientContext) {
    return `
=========================================
PATIENT WEEKLY DATA FOR SUMMARY GENERATION
=========================================
Profile: Age ${patientContext.profile.age}, Diabetes Type: ${patientContext.profile.diabetesType}
Health Score: ${patientContext.dashboard.healthScore}
Glucose Avg: ${patientContext.bloodSugar.averageSugar30Days} mg/dL, Estimated HbA1c: ${patientContext.bloodSugar.estimatedHbA1c}%
High Blood Sugar Events: ${patientContext.bloodSugar.highReadingsPastWeek}, Low Events: ${patientContext.bloodSugar.lowReadingsPastWeek}
Medication Adherence: ${patientContext.medication.medicationAdherencePercent}%
Workouts Completed: ${patientContext.exercise.completedWorkoutsPastWeek} of ${patientContext.exercise.exerciseGoalDays} planned days (${patientContext.exercise.totalMinutesPastWeek} mins)
Water Intake: ${patientContext.dashboard.waterIntakeMl} ml / ${patientContext.dashboard.waterGoalMl} ml

Generate a comprehensive Weekly Health Summary in JSON matching:
{
  "achievements": ["Achievement 1", "Achievement 2"],
  "areasOfImprovement": ["Area 1", "Area 2"],
  "healthScoreTrend": { "startScore": 78, "endScore": ${patientContext.dashboard.healthScore}, "change": "+${patientContext.dashboard.healthScore - 78}" },
  "exerciseSummary": "Detailed summary of workouts and steps completed this week",
  "dietSummary": "Detailed summary of diet adherence and calorie/carb management",
  "bloodSugarSummary": "Detailed summary of glucose stability, high/low frequency, and HbA1c trend",
  "recommendations": ["Rec 1", "Rec 2", "Rec 3"],
  "motivationalMessage": "Encouraging weekly closing note",
  "riskLevel": "Low" | "Moderate" | "High" | "Critical",
  "riskReasons": ["Reason 1 if any risk"]
}
`;
  }

  buildDailyInsightPrompt(patientContext) {
    return `
=========================================
PATIENT TODAY DATA FOR DAILY INSIGHT
=========================================
Profile: Diabetes Type ${patientContext.profile.diabetesType}
Latest Sugar: ${patientContext.bloodSugar.latestReading.value} mg/dL (${patientContext.bloodSugar.latestReading.type})
Meds Adherence: ${patientContext.medication.medicationAdherencePercent}%
Water Intake: ${patientContext.dashboard.waterIntakeMl} ml

Generate Today's Health Insight in JSON matching:
{
  "insightText": "Clear daily insight based on today's logs",
  "goal": "Specific achievable goal for today",
  "reminder": "Actionable reminder (e.g. post-lunch walk or evening water)",
  "recommendation": "Tailored diet or lifestyle tip for today",
  "riskLevel": "Low" | "Moderate" | "High" | "Critical"
}
`;
  }
}

module.exports = new PromptBuilderService();
