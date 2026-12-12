const Reminder = require('../models/Reminder');
const Medication = require('../models/Medication');
const InsulinSchedule = require('../models/InsulinSchedule');

class ReminderService {
  async createReminder(userId, data) {
    return await Reminder.create({ ...data, userId });
  }

  async getReminders(userId) {
    return await Reminder.find({ userId }).sort({ time: 1 });
  }

  async updateReminder(userId, id, updateData) {
    return await Reminder.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async deleteReminder(userId, id) {
    return await Reminder.findOneAndDelete({ _id: id, userId });
  }

  async getTimeline(userId) {
    // Generate unified 24-hour health timeline from active meds, insulin schedules, and reminders
    const [meds, insulin, reminders] = await Promise.all([
      Medication.find({ userId, status: 'Active' }),
      InsulinSchedule.find({ userId, status: 'Active' }),
      Reminder.find({ userId }),
    ]);

    const timelineEvents = [];

    // Map Meds to timeline
    meds.forEach((m) => {
      m.times.forEach((t) => {
        timelineEvents.push({
          id: `med_${m._id}_${t}`,
          title: `Take ${m.medicineName} (${m.dosage}${m.unit})`,
          subtitle: `${m.foodTiming} • ${m.medicineType}`,
          time: t === 'Morning' ? '08:00 AM' : t === 'Afternoon' ? '01:00 PM' : t === 'Evening' ? '07:00 PM' : '10:00 PM',
          type: 'Medicine',
          status: 'Upcoming',
          refId: m._id,
        });
      });
    });

    // Map Insulin to timeline
    insulin.forEach((ins) => {
      timelineEvents.push({
        id: `ins_${ins._id}`,
        title: `Inject ${ins.insulinName} (${ins.doseUnits} Units)`,
        subtitle: `${ins.mealTiming} • ${ins.injectionSite}`,
        time: ins.injectionTime || '08:00 AM',
        type: 'Insulin',
        status: 'Upcoming',
        refId: ins._id,
      });
    });

    // Map Custom Reminders
    reminders.forEach((r) => {
      timelineEvents.push({
        id: `rem_${r._id}`,
        title: r.title,
        subtitle: `${r.frequency} Schedule`,
        time: r.time,
        type: r.reminderType,
        status: r.status,
        refId: r._id,
      });
    });

    // Sort chronologically by time
    timelineEvents.sort((a, b) => a.time.localeCompare(b.time));

    return { timeline: timelineEvents };
  }
}

module.exports = new ReminderService();
