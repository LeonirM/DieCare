const BloodSugarLog = require('../models/BloodSugarLog');

class BloodSugarService {
  classifyReading(val) {
    if (val < 54) return 'Critical Low';
    if (val >= 54 && val <= 69) return 'Low';
    if (val >= 70 && val <= 140) return 'Normal';
    if (val >= 141 && val <= 180) return 'Slightly High';
    if (val >= 181 && val <= 250) return 'High';
    return 'Critical High';
  }

  async createReading(userId, data) {
    const status = this.classifyReading(data.readingValue);
    const log = await BloodSugarLog.create({
      ...data,
      userId,
      readingStatus: status,
    });
    return log;
  }

  async getReadings(userId, queryParams = {}) {
    const {
      page = 1,
      limit = 10,
      readingType,
      status,
      startDate,
      endDate,
      minValue,
      maxValue,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = queryParams;

    const query = { userId };

    if (readingType) query.readingType = readingType;
    if (status) query.readingStatus = status;

    if (minValue || maxValue) {
      query.readingValue = {};
      if (minValue) query.readingValue.$gte = Number(minValue);
      if (maxValue) query.readingValue.$lte = Number(maxValue);
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ notes: regex }, { mealTag: regex }, { device: regex }];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [logs, total] = await Promise.all([
      BloodSugarLog.find(query).sort(sort).skip(skip).limit(limitNum),
      BloodSugarLog.countDocuments(query),
    ]);

    return {
      logs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  async getReadingById(userId, logId) {
    const log = await BloodSugarLog.findOne({ _id: logId, userId });
    return log;
  }

  async updateReading(userId, logId, updateData) {
    if (updateData.readingValue !== undefined) {
      updateData.readingStatus = this.classifyReading(updateData.readingValue);
    }

    const log = await BloodSugarLog.findOneAndUpdate(
      { _id: logId, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return log;
  }

  async deleteReading(userId, logId) {
    const log = await BloodSugarLog.findOneAndDelete({ _id: logId, userId });
    return log;
  }

  async getStatistics(userId) {
    const logs = await BloodSugarLog.find({ userId }).sort({ createdAt: -1 });

    if (logs.length === 0) {
      return {
        hasData: false,
        latestReading: null,
        average: 0,
        highest: 0,
        lowest: 0,
        timeInRange: 0,
        totalReadings: 0,
        estimatedHbA1c: 6.5,
        avgDailyReadings: 0,
        criticalAlerts: [],
      };
    }

    const latestReading = logs[0];
    const values = logs.map((l) => l.readingValue);
    const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    const highest = Math.max(...values);
    const lowest = Math.min(...values);

    // Time in Range (Normal readings 70-140 / Total)
    const normalCount = logs.filter((l) => l.readingValue >= 70 && l.readingValue <= 140).length;
    const timeInRange = Math.round((normalCount / logs.length) * 100);

    // Estimated HbA1c = (Avg + 46.7) / 28.7
    const estimatedHbA1c = parseFloat(((average + 46.7) / 28.7).toFixed(1));

    // Unique days count for average daily readings
    const uniqueDays = new Set(logs.map((l) => l.date)).size || 1;
    const avgDailyReadings = parseFloat((logs.length / uniqueDays).toFixed(1));

    // Critical Alerts (<54 or >250)
    const criticalAlerts = logs
      .filter((l) => l.readingValue < 54 || l.readingValue > 250)
      .slice(0, 3);

    return {
      hasData: true,
      latestReading,
      average,
      highest,
      lowest,
      timeInRange,
      totalReadings: logs.length,
      estimatedHbA1c,
      avgDailyReadings,
      criticalAlerts,
    };
  }

  async getTrends(userId, days = 7) {
    const daysInt = parseInt(days) || 7;
    const startDate = new Date(Date.now() - daysInt * 24 * 60 * 60 * 1000);

    const logs = await BloodSugarLog.find({
      userId,
      createdAt: { $gte: startDate },
    }).sort({ createdAt: 1 });

    // Status Distribution
    const statusCounts = {
      'Critical Low': 0,
      'Low': 0,
      'Normal': 0,
      'Slightly High': 0,
      'High': 0,
      'Critical High': 0,
    };

    logs.forEach((l) => {
      if (statusCounts[l.readingStatus] !== undefined) {
        statusCounts[l.readingStatus]++;
      }
    });

    return {
      periodDays: daysInt,
      logs,
      statusDistribution: statusCounts,
    };
  }
}

module.exports = new BloodSugarService();
