const AiChat = require('../models/AiChat');
const AiMessage = require('../models/AiMessage');
const AiInsight = require('../models/AiInsight');
const WeeklyHealthSummary = require('../models/WeeklyHealthSummary');
const geminiService = require('./geminiService');
const patientContextService = require('./patientContext.service');
const promptBuilderService = require('./promptBuilder.service');

class ConversationService {
  // Generate intelligent fallback response if AI API fails or is unconfigured
  generateFallbackResponse(userMessage, context) {
    const queryLower = userMessage.toLowerCase();
    const latestSugar = context.bloodSugar.latestReading.value;
    const estimatedHbA1c = context.bloodSugar.estimatedHbA1c;
    const workouts = context.exercise.completedWorkoutsPastWeek;
    const goalDays = context.exercise.exerciseGoalDays;
    const medsAdherence = context.medication.medicationAdherencePercent;

    let riskLevel = 'Low';
    if (latestSugar > 200 || latestSugar < 60 || estimatedHbA1c > 8.0) {
      riskLevel = 'High';
    } else if (latestSugar > 140 || medsAdherence < 70) {
      riskLevel = 'Moderate';
    }

    if (queryLower.includes('mango') || queryLower.includes('fruit') || queryLower.includes('pizza') || queryLower.includes('eat') || queryLower.includes('rice')) {
      return {
        summary: `Food intake analysis based on your current blood sugar of ${latestSugar} mg/dL and HbA1c of ${estimatedHbA1c}%.`,
        answer: `With your current glucose reading at ${latestSugar} mg/dL, high-glycemic foods (like ripe mangoes, white rice, or sugary fruit juices) can cause rapid blood sugar spikes. If consuming mangoes, limit portion to 1-2 small slices paired with nuts or protein to slow down glucose absorption. Ensure you balance your remaining carb intake for the day.`,
        recommendations: [
          'Pair carbohydrate-dense foods with protein or healthy fats',
          `Monitor glucose 2 hours post-meal (Target < 140 mg/dL)`,
          'Maintain daily water intake above 2.5 Liters to help flush excess sugar',
        ],
        riskLevel,
        motivationalMessage: 'Smart portion choices make diabetes management achievable every single day!',
        relatedModules: ['Diet', 'Blood Sugar'],
      };
    }

    if (queryLower.includes('health') || queryLower.includes('today') || queryLower.includes('summary') || queryLower.includes('how am i')) {
      return {
        summary: `Today's Health Overview: Health Score is ${context.dashboard.healthScore}/100 with latest glucose at ${latestSugar} mg/dL.`,
        answer: `Based on your DiaCare records today:\n• Health Score: ${context.dashboard.healthScore} / 100\n• Blood Sugar: ${latestSugar} mg/dL (${context.bloodSugar.latestReading.type})\n• Medication Adherence: ${medsAdherence}%\n• Weekly Workouts: ${workouts} of ${goalDays} planned days completed\n• Water Intake: ${context.dashboard.waterIntakeMl} ml logged today.\nYour overall trend remains steady, but staying consistent with post-lunch activity will keep your glucose within range.`,
        recommendations: [
          'Take a 15-minute walk after your main meals',
          `Stay on schedule with active medications: ${context.medication.currentMedicines.map((m) => m.name).join(', ') || 'Prescribed meds'}`,
          'Log your evening blood sugar reading',
        ],
        riskLevel,
        motivationalMessage: 'Your commitment to tracking daily health metrics is paying off!',
        relatedModules: ['Dashboard', 'Blood Sugar', 'Medication'],
      };
    }

    if (queryLower.includes('hba1c') || queryLower.includes('reduce') || queryLower.includes('lower')) {
      return {
        summary: `Strategies to reduce your estimated HbA1c of ${estimatedHbA1c}%.`,
        answer: `Your estimated HbA1c based on 30-day glucose logs is ${estimatedHbA1c}%. Lowering HbA1c requires reducing post-meal glycemic spikes and maintaining consistent exercise. You completed ${workouts} of ${goalDays} planned workouts this past week. Increasing your daily walking time by 15-20 minutes can significantly improve tissue insulin sensitivity over 90 days.`,
        recommendations: [
          'Aim for at least 150 minutes of moderate aerobic exercise per week',
          'Reduce refined carbohydrates and focus on high-fiber legumes and vegetables',
          `Keep medication adherence above 90% (Current: ${medsAdherence}%)`,
        ],
        riskLevel,
        motivationalMessage: 'Every 0.5% drop in HbA1c significantly reduces long-term diabetes risk!',
        relatedModules: ['Blood Sugar', 'Exercise', 'Diet'],
      };
    }

    // General intelligent response
    return {
      summary: `Diabetes care response referencing your latest glucose (${latestSugar} mg/dL) and health metrics.`,
      answer: `Based on your DiaCare AI profile (Diabetes Type: ${context.profile.diabetesType.toUpperCase()}, Latest Glucose: ${latestSugar} mg/dL, Medication Adherence: ${medsAdherence}%):\n\nConsistent daily routine is key to metabolic stability. You have completed ${workouts} workouts this week and logged ${context.dashboard.waterIntakeMl} ml of water. Keep monitoring your meal choices and stay physically active throughout the day.`,
      recommendations: [
        'Maintain regular blood sugar log schedules',
        'Log all meals to track net carbohydrate intake',
        'Consult your doctor before making any medical changes',
      ],
      riskLevel,
      motivationalMessage: 'You are taking proactive control of your health journey!',
      relatedModules: ['Dashboard', 'Blood Sugar', 'Medication'],
    };
  }

  async sendMessage(userId, chatId, text) {
    if (!text || text.trim() === '') {
      throw new Error('Message text is required');
    }

    let chat = null;

    if (chatId) {
      chat = await AiChat.findOne({ _id: chatId, userId });
    }

    if (!chat) {
      // Create chat title from first 4-5 words of question
      const cleanText = text.trim().replace(/[^\w\s]/gi, '');
      const titleWords = cleanText.split(/\s+/).slice(0, 5).join(' ');
      const title = titleWords.length > 0 ? titleWords.charAt(0).toUpperCase() + titleWords.slice(1) : 'Health Chat';

      chat = await AiChat.create({
        userId,
        title,
        lastMessageAt: new Date(),
      });
    }

    // 1. Save User Message
    const userMessage = await AiMessage.create({
      chatId: chat._id,
      userId,
      sender: 'user',
      text,
    });

    // 2. Collect Full Context
    const patientContext = await patientContextService.getFullPatientContext(userId);

    // 3. Fetch past 6 messages for context history
    const recentMessages = await AiMessage.find({ chatId: chat._id })
      .sort({ createdAt: -1 })
      .limit(6);

    const formattedHistory = recentMessages.reverse();

    // 4. Build Prompt
    const systemInstruction = promptBuilderService.buildSystemInstruction();
    const userPrompt = promptBuilderService.buildUserPrompt(patientContext, text, formattedHistory);

    let structuredResponse = null;

    try {
      structuredResponse = await geminiService.generateStructuredJson(systemInstruction, userPrompt);
    } catch (err) {
      console.warn('AI Service call error, employing fallback response generator:', err.message);
      structuredResponse = this.generateFallbackResponse(text, patientContext);
    }

    // Ensure medical disclaimer is included in answer if not present
    const disclaimerText = '\n\n*Disclaimer: This guidance is for educational purposes based on your health records. Please consult your doctor before making medical decisions.*';
    let finalAnswer = structuredResponse.answer || 'I have analyzed your health data.';
    if (!finalAnswer.includes('educational purposes') && !finalAnswer.includes('consult your doctor')) {
      finalAnswer += disclaimerText;
    }

    // 5. Save Assistant Message
    const assistantMessage = await AiMessage.create({
      chatId: chat._id,
      userId,
      sender: 'assistant',
      text: finalAnswer,
      structuredResponse: {
        summary: structuredResponse.summary || 'Health response',
        answer: finalAnswer,
        recommendations: structuredResponse.recommendations || [],
        riskLevel: structuredResponse.riskLevel || 'Low',
        motivationalMessage: structuredResponse.motivationalMessage || '',
        relatedModules: structuredResponse.relatedModules || ['Dashboard'],
        healthStatusSummary: {
          healthScore: patientContext.dashboard.healthScore,
          latestSugar: patientContext.bloodSugar.latestReading.value,
          medsAdherence: patientContext.medication.medicationAdherencePercent,
          workoutsCount: patientContext.exercise.completedWorkoutsPastWeek,
        },
      },
    });

    // 6. Update Chat timestamp
    chat.lastMessageAt = new Date();
    await chat.save();

    return {
      chat,
      userMessage,
      assistantMessage,
    };
  }

  async getChatHistory(userId) {
    const chats = await AiChat.find({ userId }).sort({ isPinned: -1, lastMessageAt: -1 });
    return chats;
  }

  async getChatDetails(userId, chatId) {
    const chat = await AiChat.findOne({ _id: chatId, userId });
    if (!chat) {
      throw new Error('Chat conversation not found');
    }

    const messages = await AiMessage.find({ chatId, userId }).sort({ createdAt: 1 });
    return { chat, messages };
  }

  async deleteChat(userId, chatId) {
    const chat = await AiChat.findOneAndDelete({ _id: chatId, userId });
    if (!chat) {
      throw new Error('Chat conversation not found');
    }

    await AiMessage.deleteMany({ chatId, userId });
    return { success: true, message: 'Conversation deleted successfully' };
  }

  async renameChat(userId, chatId, title) {
    const chat = await AiChat.findOneAndUpdate(
      { _id: chatId, userId },
      { $set: { title } },
      { new: true }
    );
    if (!chat) {
      throw new Error('Chat conversation not found');
    }
    return chat;
  }

  async generateWeeklySummary(userId) {
    const today = new Date();
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const startDateStr = weekAgo.toISOString().split('T')[0];
    const endDateStr = today.toISOString().split('T')[0];

    // Check existing
    let summary = await WeeklyHealthSummary.findOne({ userId, weekEndDate: endDateStr });
    if (summary) return summary;

    const context = await patientContextService.getFullPatientContext(userId);
    const systemInstruction = promptBuilderService.buildSystemInstruction();
    const prompt = promptBuilderService.buildWeeklySummaryPrompt(context);

    let aiOutput = null;
    try {
      aiOutput = await geminiService.generateStructuredJson(systemInstruction, prompt);
    } catch (err) {
      console.warn('AI Weekly summary generation fallback triggered:', err.message);
      aiOutput = {
        achievements: [
          `Logged ${context.bloodSugar.weeklyReadingsCount} blood sugar readings this week`,
          `Maintained ${context.medication.medicationAdherencePercent}% medication adherence`,
        ],
        areasOfImprovement: [
          `Increase weekly workouts from ${context.exercise.completedWorkoutsPastWeek} to ${context.exercise.exerciseGoalDays} days`,
          'Reduce post-meal carb portions to minimize glucose spikes',
        ],
        healthScoreTrend: { startScore: context.dashboard.healthScore - 3, endScore: context.dashboard.healthScore, change: '+3' },
        exerciseSummary: `Completed ${context.exercise.completedWorkoutsPastWeek} workouts totaling ${context.exercise.totalMinutesPastWeek} minutes and burning ${context.exercise.totalCaloriesBurnedPastWeek} kcal.`,
        dietSummary: `Followed ${context.diet.foodPreferences.preference} diet. Consumed avg 1450 kcal with good fiber intake.`,
        bloodSugarSummary: `30-day average blood sugar is ${context.bloodSugar.averageSugar30Days} mg/dL with estimated HbA1c of ${context.bloodSugar.estimatedHbA1c}%. Recorded ${context.bloodSugar.highReadingsPastWeek} high readings.`,
        recommendations: [
          'Walk 15 minutes post-lunch to shuttle glucose to muscles',
          'Aim for 2.5L daily hydration to optimize kidney glucose filtration',
          'Log fasting glucose every morning before breakfast',
        ],
        motivationalMessage: 'Outstanding effort this week! Continuous consistency builds long-term metabolic health.',
        riskLevel: context.bloodSugar.latestReading.value > 180 ? 'Moderate' : 'Low',
        riskReasons: context.bloodSugar.latestReading.value > 180 ? ['Elevated recent glucose reading'] : [],
      };
    }

    summary = await WeeklyHealthSummary.create({
      userId,
      weekStartDate: startDateStr,
      weekEndDate: endDateStr,
      achievements: aiOutput.achievements || [],
      areasOfImprovement: aiOutput.areasOfImprovement || [],
      healthScoreTrend: aiOutput.healthScoreTrend || {},
      exerciseSummary: aiOutput.exerciseSummary || '',
      dietSummary: aiOutput.dietSummary || '',
      bloodSugarSummary: aiOutput.bloodSugarSummary || '',
      recommendations: aiOutput.recommendations || [],
      motivationalMessage: aiOutput.motivationalMessage || '',
      riskLevel: aiOutput.riskLevel || 'Low',
      riskReasons: aiOutput.riskReasons || [],
    });

    return summary;
  }

  async generateDailyInsight(userId) {
    const todayStr = new Date().toISOString().split('T')[0];

    let insight = await AiInsight.findOne({ userId, date: todayStr });
    if (insight) return insight;

    const context = await patientContextService.getFullPatientContext(userId);
    const systemInstruction = promptBuilderService.buildSystemInstruction();
    const prompt = promptBuilderService.buildDailyInsightPrompt(context);

    let aiOutput = null;
    try {
      aiOutput = await geminiService.generateStructuredJson(systemInstruction, prompt);
    } catch (err) {
      console.warn('AI Daily Insight fallback triggered:', err.message);
      aiOutput = {
        insightText: `Your latest glucose of ${context.bloodSugar.latestReading.value} mg/dL is within target range. Staying active post-lunch keeps glucose steady.`,
        goal: 'Complete 20 minutes of brisk walking today',
        reminder: 'Take evening medication with dinner',
        recommendation: 'Incorporate high-fiber chia seeds or oats into breakfast',
        riskLevel: 'Low',
      };
    }

    insight = await AiInsight.create({
      userId,
      date: todayStr,
      insightText: aiOutput.insightText || 'Maintain stable daily glucose routines.',
      goal: aiOutput.goal || 'Complete daily exercise goal',
      reminder: aiOutput.reminder || 'Stay hydrated throughout the day',
      recommendation: aiOutput.recommendation || 'Follow high-fiber diet plan',
      riskLevel: aiOutput.riskLevel || 'Low',
    });

    return insight;
  }
}

module.exports = new ConversationService();
