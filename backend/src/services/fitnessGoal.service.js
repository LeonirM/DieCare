const FitnessGoal = require('../models/FitnessGoal');

class FitnessGoalService {
  /**
   * Get user fitness goals (or create default)
   */
  async getUserGoals(userId) {
    let goals = await FitnessGoal.findOne({ userId });
    if (!goals) {
      goals = await FitnessGoal.create({
        userId,
        stepsGoal: 10000,
        activeMinutesGoal: 30,
        distanceGoal: 5.0,
        caloriesGoal: 500,
        sleepGoal: 8.0,
      });
    }
    return goals;
  }

  /**
   * Update user fitness goals
   */
  async updateUserGoals(userId, goalData) {
    let goals = await FitnessGoal.findOne({ userId });
    if (!goals) {
      goals = new FitnessGoal({ userId, ...goalData });
    } else {
      if (goalData.stepsGoal !== undefined) goals.stepsGoal = goalData.stepsGoal;
      if (goalData.activeMinutesGoal !== undefined) goals.activeMinutesGoal = goalData.activeMinutesGoal;
      if (goalData.distanceGoal !== undefined) goals.distanceGoal = goalData.distanceGoal;
      if (goalData.caloriesGoal !== undefined) goals.caloriesGoal = goalData.caloriesGoal;
      if (goalData.sleepGoal !== undefined) goals.sleepGoal = goalData.sleepGoal;
    }
    await goals.save();
    return goals;
  }
}

module.exports = new FitnessGoalService();
