const InsulinSchedule = require('../models/InsulinSchedule');
const InsulinLog = require('../models/InsulinLog');

class InsulinService {
  async createInsulinSchedule(userId, data) {
    return await InsulinSchedule.create({ ...data, userId });
  }

  async getInsulinSchedules(userId, statusFilter) {
    const query = { userId };
    if (statusFilter && statusFilter !== 'All') {
      query.status = statusFilter;
    }
    return await InsulinSchedule.find(query).sort({ createdAt: -1 });
  }

  async updateInsulinSchedule(userId, id, updateData) {
    return await InsulinSchedule.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async deleteInsulinSchedule(userId, id) {
    return await InsulinSchedule.findOneAndDelete({ _id: id, userId });
  }

  async logDose(userId, logData) {
    const todayStr = new Date().toISOString().split('T')[0];
    const targetDate = logData.date || todayStr;

    if (logData.insulinScheduleId) {
      const existing = await InsulinLog.findOne({
        userId,
        insulinScheduleId: logData.insulinScheduleId,
        date: targetDate,
      });
      if (existing) {
        return await InsulinLog.findOneAndUpdate(
          { _id: existing._id, userId },
          { 
            $set: { 
              ...logData, 
              date: targetDate,
              recordedAt: new Date() 
            } 
          },
          { new: true, runValidators: true }
        );
      }
    }

    return await InsulinLog.create({
      ...logData,
      userId,
      date: targetDate,
      recordedAt: new Date(),
    });
  }

  async getHistory(userId) {
    const logs = await InsulinLog.find({ userId }).sort({ recordedAt: -1 }).limit(100);

    const latestLog = logs.length > 0 ? logs[0] : null;

    // Site rotation recommendation
    const siteRotationMap = {
      'Abdomen': 'Left Arm',
      'Left Arm': 'Right Arm',
      'Right Arm': 'Left Thigh',
      'Left Thigh': 'Right Thigh',
      'Right Thigh': 'Left Hip',
      'Left Hip': 'Right Hip',
      'Right Hip': 'Abdomen',
    };

    const lastSite = latestLog ? latestLog.injectionSite : 'Abdomen';
    const recommendedSite = siteRotationMap[lastSite] || 'Abdomen';

    return {
      logs,
      lastSite,
      recommendedSite,
    };
  }
}

module.exports = new InsulinService();
