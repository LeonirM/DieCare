const FitnessData = require('../models/FitnessData');
const ActivitySession = require('../models/ActivitySession');
const FitnessGoal = require('../models/FitnessGoal');
const GoogleConnection = require('../models/GoogleConnection');

class FitnessAnalyticsService {
  /**
   * Get Today's Summary cards & comparison with yesterday
   */
  async getDashboardSummary(userId) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayEnd = new Date(todayEnd);
    yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);

    const todayStr = todayStart.toISOString().split('T')[0];
    const yesterdayStr = yesterdayStart.toISOString().split('T')[0];

    // Fetch Connection Status
    const connection = await GoogleConnection.findOne({ userId });

    // Fetch User Goals
    let goals = await FitnessGoal.findOne({ userId });
    if (!goals) {
      goals = {
        stepsGoal: 10000,
        activeMinutesGoal: 30,
        distanceGoal: 5.0,
        caloriesGoal: 500,
        sleepGoal: 8.0,
      };
    }

    // Aggregates for Today & Yesterday by date or range
    const todayData = await FitnessData.find({
      userId,
      $or: [{ date: todayStr }, { startTime: { $gte: todayStart, $lte: todayEnd } }],
    });

    const yesterdayData = await FitnessData.find({
      userId,
      $or: [{ date: yesterdayStr }, { startTime: { $gte: yesterdayStart, $lte: yesterdayEnd } }],
    });

    // Helper: for daily aggregate metrics (steps, calories, distance, activeMins, sleep), take the latest/max daily reading
    const getMetricValue = (list, type) => {
      const filtered = list.filter((item) => item.metricType === type);
      if (filtered.length === 0) return null;

      if (type === 'heartRate') {
        const sum = filtered.reduce((acc, curr) => acc + (curr.value || 0), 0);
        return Math.round(sum / filtered.length);
      }

      // Return max/latest recorded value for the day (prevents duplicate accumulation)
      const values = filtered.map((item) => item.value || 0);
      return Math.max(...values);
    };

    // Today values
    const stepsToday = getMetricValue(todayData, 'steps');
    const distanceToday = getMetricValue(todayData, 'distance');
    const caloriesToday = getMetricValue(todayData, 'calories');
    const activeMinsToday = getMetricValue(todayData, 'activeMinutes');
    const heartRateToday = getMetricValue(todayData, 'heartRate');
    const sleepToday = getMetricValue(todayData, 'sleep');

    // Yesterday values
    const stepsYesterday = getMetricValue(yesterdayData, 'steps');
    const distanceYesterday = getMetricValue(yesterdayData, 'distance');
    const caloriesYesterday = getMetricValue(yesterdayData, 'calories');
    const activeMinsYesterday = getMetricValue(yesterdayData, 'activeMinutes');

    // Comparison percentages
    const calcDiffPct = (curr, prev) => {
      if (curr === null || prev === null || prev === 0) return null;
      const diff = Math.round(((curr - prev) / prev) * 100);
      return diff;
    };

    return {
      connection: {
        isConnected: connection?.isActive || false,
        googleEmail: connection?.googleEmail || '',
        lastSyncAt: connection?.lastSyncAt || null,
        lastSyncStatus: connection?.lastSyncStatus || 'idle',
      },
      goals,
      summary: {
        steps: {
          value: stepsToday !== null ? Math.round(stepsToday) : null,
          target: goals.stepsGoal,
          unit: 'steps',
          progressPct: stepsToday !== null ? Math.min(100, Math.round((stepsToday / goals.stepsGoal) * 100)) : 0,
          changePct: calcDiffPct(stepsToday, stepsYesterday),
          isAvailable: stepsToday !== null,
        },
        heartRate: {
          value: heartRateToday !== null ? heartRateToday : null,
          unit: 'bpm',
          isAvailable: heartRateToday !== null,
          statusLabel: heartRateToday ? (heartRateToday < 60 ? 'Bradycardia' : heartRateToday > 100 ? 'Elevated' : 'Normal Resting') : 'No Data',
        },
        calories: {
          value: caloriesToday !== null ? Math.round(caloriesToday) : null,
          target: goals.caloriesGoal,
          unit: 'kcal',
          progressPct: caloriesToday !== null ? Math.min(100, Math.round((caloriesToday / goals.caloriesGoal) * 100)) : 0,
          changePct: calcDiffPct(caloriesToday, caloriesYesterday),
          isAvailable: caloriesToday !== null,
        },
        distance: {
          value: distanceToday !== null ? Math.round(distanceToday * 100) / 100 : null,
          target: goals.distanceGoal,
          unit: 'km',
          progressPct: distanceToday !== null ? Math.min(100, Math.round((distanceToday / goals.distanceGoal) * 100)) : 0,
          changePct: calcDiffPct(distanceToday, distanceYesterday),
          isAvailable: distanceToday !== null,
        },
        activeMinutes: {
          value: activeMinsToday !== null ? Math.round(activeMinsToday) : null,
          target: goals.activeMinutesGoal,
          unit: 'mins',
          progressPct: activeMinsToday !== null ? Math.min(100, Math.round((activeMinsToday / goals.activeMinutesGoal) * 100)) : 0,
          changePct: calcDiffPct(activeMinsToday, activeMinsYesterday),
          isAvailable: activeMinsToday !== null,
        },
        sleep: {
          value: sleepToday !== null ? Math.round(sleepToday * 10) / 10 : null,
          target: goals.sleepGoal,
          unit: 'hrs',
          progressPct: sleepToday !== null ? Math.min(100, Math.round((sleepToday / goals.sleepGoal) * 100)) : 0,
          isAvailable: sleepToday !== null,
        },
      },
    };
  }

  /**
   * Get ApexCharts Analytics trends (7-day / 30-day)
   */
  async getAnalyticsTrends(userId, days = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const fitnessRecords = await FitnessData.find({
      userId,
      startTime: { $gte: startDate, $lte: endDate },
    }).sort({ startTime: 1 });

    const dates = [];
    const dateMap = {};

    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dates.push(label);
      dateMap[key] = {
        steps: [],
        distance: [],
        calories: [],
        activeMinutes: [],
        heartRates: [],
        sleep: [],
      };
    }

    fitnessRecords.forEach((rec) => {
      const key = rec.date || new Date(rec.startTime).toISOString().split('T')[0];
      if (dateMap[key]) {
        if (rec.metricType === 'steps') dateMap[key].steps.push(rec.value);
        if (rec.metricType === 'distance') dateMap[key].distance.push(rec.value);
        if (rec.metricType === 'calories') dateMap[key].calories.push(rec.value);
        if (rec.metricType === 'activeMinutes') dateMap[key].activeMinutes.push(rec.value);
        if (rec.metricType === 'heartRate') dateMap[key].heartRates.push(rec.value);
        if (rec.metricType === 'sleep') dateMap[key].sleep.push(rec.value);
      }
    });

    const stepsSeries = [];
    const distanceSeries = [];
    const caloriesSeries = [];
    const activeMinsSeries = [];
    const heartRateSeries = [];
    const sleepSeries = [];

    Object.keys(dateMap).forEach((key) => {
      const item = dateMap[key];
      stepsSeries.push(item.steps.length > 0 ? Math.round(Math.max(...item.steps)) : 0);
      distanceSeries.push(item.distance.length > 0 ? Math.round(Math.max(...item.distance) * 100) / 100 : 0);
      caloriesSeries.push(item.calories.length > 0 ? Math.round(Math.max(...item.calories)) : 0);
      activeMinsSeries.push(item.activeMinutes.length > 0 ? Math.round(Math.max(...item.activeMinutes)) : 0);

      if (item.heartRates.length > 0) {
        const avg = Math.round(item.heartRates.reduce((a, b) => a + b, 0) / item.heartRates.length);
        heartRateSeries.push(avg);
      } else {
        heartRateSeries.push(0);
      }

      sleepSeries.push(item.sleep.length > 0 ? Math.round(Math.max(...item.sleep) * 10) / 10 : 0);
    });

    return {
      categories: dates,
      series: {
        steps: stepsSeries,
        distance: distanceSeries,
        calories: caloriesSeries,
        activeMinutes: activeMinsSeries,
        heartRate: heartRateSeries,
        sleep: sleepSeries,
      },
    };
  }

  /**
   * Get Activity History Table rows
   */
  async getActivityHistory(userId, timeframe = 'last7days') {
    let days = 7;
    if (timeframe === 'today') days = 1;
    if (timeframe === 'yesterday') days = 2;
    if (timeframe === 'last30days') days = 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const records = await FitnessData.find({
      userId,
      startTime: { $gte: startDate },
    }).sort({ startTime: -1 });

    const groupedByDate = {};

    records.forEach((rec) => {
      const dateKey = rec.date || new Date(rec.startTime).toISOString().split('T')[0];
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = {
          date: dateKey,
          steps: [],
          distance: [],
          calories: [],
          activeMinutes: [],
          heartRates: [],
          sleep: [],
        };
      }

      if (rec.metricType === 'steps') groupedByDate[dateKey].steps.push(rec.value);
      if (rec.metricType === 'distance') groupedByDate[dateKey].distance.push(rec.value);
      if (rec.metricType === 'calories') groupedByDate[dateKey].calories.push(rec.value);
      if (rec.metricType === 'activeMinutes') groupedByDate[dateKey].activeMinutes.push(rec.value);
      if (rec.metricType === 'heartRate') groupedByDate[dateKey].heartRates.push(rec.value);
      if (rec.metricType === 'sleep') groupedByDate[dateKey].sleep.push(rec.value);
    });

    const historyTable = Object.keys(groupedByDate).map((dateKey) => {
      const row = groupedByDate[dateKey];
      const avgHr = row.heartRates.length > 0 ? Math.round(row.heartRates.reduce((a, b) => a + b, 0) / row.heartRates.length) : null;

      return {
        date: row.date,
        steps: row.steps.length > 0 ? Math.round(Math.max(...row.steps)) : 0,
        distance: row.distance.length > 0 ? Math.round(Math.max(...row.distance) * 100) / 100 : 0,
        calories: row.calories.length > 0 ? Math.round(Math.max(...row.calories)) : 0,
        activeMinutes: row.activeMinutes.length > 0 ? Math.round(Math.max(...row.activeMinutes)) : 0,
        avgHeartRate: avgHr,
        sleep: row.sleep.length > 0 ? Math.round(Math.max(...row.sleep) * 10) / 10 : 0,
      };
    });

    return historyTable;
  }

  /**
   * Get Today's Activity Timeline
   */
  async getTodayTimeline(userId) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const sessions = await ActivitySession.find({
      userId,
      startTime: { $gte: todayStart },
    }).sort({ startTime: -1 });

    const stepIntervals = await FitnessData.find({
      userId,
      metricType: 'steps',
      startTime: { $gte: todayStart },
      value: { $gt: 100 },
    }).sort({ startTime: -1 });

    const timeline = [];

    sessions.forEach((s) => {
      timeline.push({
        id: `sess_${s._id}`,
        time: new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: s.activityType,
        subtitle: `${s.duration} mins • ${s.calories} kcal burned`,
        type: 'session',
      });
    });

    stepIntervals.forEach((st) => {
      timeline.push({
        id: `step_${st._id}`,
        time: new Date(st.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: 'Walked / Active Movement',
        subtitle: `${Math.round(st.value)} steps recorded`,
        type: 'steps',
      });
    });

    timeline.sort((a, b) => new Date(`1970/01/01 ${b.time}`) - new Date(`1970/01/01 ${a.time}`));
    return timeline;
  }
}

module.exports = new FitnessAnalyticsService();
