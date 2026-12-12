const Medication = require('../models/Medication');
const MedicationLog = require('../models/MedicationLog');

class MedicationService {
  async createMedication(userId, data) {
    const med = await Medication.create({ ...data, userId });
    return med;
  }

  async getMedications(userId, statusFilter) {
    const query = { userId };
    if (statusFilter && statusFilter !== 'All') {
      query.status = statusFilter;
    }
    const meds = await Medication.find(query).sort({ createdAt: -1 });
    return meds;
  }

  async getMedicationById(userId, medId) {
    return await Medication.findOne({ _id: medId, userId });
  }

  async updateMedication(userId, medId, updateData) {
    return await Medication.findOneAndUpdate(
      { _id: medId, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async deleteMedication(userId, medId) {
    return await Medication.findOneAndDelete({ _id: medId, userId });
  }

  async logAdherence(userId, logData) {
    const log = await MedicationLog.create({
      ...logData,
      userId,
      recordedAt: new Date(),
    });
    return log;
  }

  async getHistory(userId) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const logs = await MedicationLog.find({ userId }).sort({ recordedAt: -1 }).limit(100);

    // Calculate Adherence Percentage
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const logs30d = await MedicationLog.find({
      userId,
      recordedAt: { $gte: last30Days },
    });

    const taken30d = logs30d.filter((l) => l.status === 'Taken').length;
    const total30d = logs30d.length;
    const adherenceRate = total30d > 0 ? Math.round((taken30d / total30d) * 100) : 100;

    return {
      logs,
      adherenceRate,
      totalTaken: taken30d,
      totalMissed: total30d - taken30d,
    };
  }
}

module.exports = new MedicationService();
