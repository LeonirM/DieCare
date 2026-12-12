const PatientProfile = require('../models/PatientProfile');
const User = require('../models/User');

class ProfileService {
  calculateBMI(heightCm, weightKg) {
    if (!heightCm || !weightKg || heightCm <= 0) return 0;
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    return parseFloat(bmi.toFixed(1));
  }

  async saveOnboardingProfile(userId, profileData) {
    // Calculate BMI server-side to guarantee accuracy
    const bmi = this.calculateBMI(profileData.height, profileData.weight);

    const payload = {
      ...profileData,
      userId,
      bmi,
    };

    let profile = await PatientProfile.findOne({ userId });
    if (profile) {
      Object.assign(profile, payload);
      await profile.save();
    } else {
      profile = await PatientProfile.create(payload);
    }

    // Mark user profile completed
    const user = await User.findByIdAndUpdate(
      userId,
      { isProfileCompleted: true },
      { new: true }
    ).select('-password');

    return { profile, user };
  }

  async getProfileByUserId(userId) {
    const profile = await PatientProfile.findOne({ userId });
    const user = await User.findById(userId).select('-password');
    return { profile, user };
  }

  async updateProfile(userId, updateData) {
    const { fullName, ...profilePayload } = updateData;

    let user = null;
    if (fullName) {
      user = await User.findByIdAndUpdate(
        userId,
        { fullName },
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      user = await User.findById(userId).select('-password');
    }

    const currentProfile = await PatientProfile.findOne({ userId });
    const targetHeight = profilePayload.height !== undefined ? profilePayload.height : currentProfile?.height;
    const targetWeight = profilePayload.weight !== undefined ? profilePayload.weight : currentProfile?.weight;

    if (targetHeight && targetWeight) {
      profilePayload.bmi = this.calculateBMI(targetHeight, targetWeight);
    }

    const profile = await PatientProfile.findOneAndUpdate(
      { userId },
      { $set: profilePayload },
      { new: true, runValidators: true, upsert: true }
    );

    return { profile, user };
  }
}

module.exports = new ProfileService();
