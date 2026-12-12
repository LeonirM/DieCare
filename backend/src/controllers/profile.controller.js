const profileService = require('../services/profile.service');
const { sendSuccess, sendError } = require('../utils/response');

class ProfileController {
  async onboarding(req, res, next) {
    try {
      const userId = req.user._id;
      const result = await profileService.saveOnboardingProfile(userId, req.body);

      return sendSuccess(res, 'Onboarding completed successfully', result, 201);
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user._id;
      const result = await profileService.getProfileByUserId(userId);

      if (!result || !result.profile) {
        return sendError(res, 'Patient profile not found', null, 404);
      }

      return sendSuccess(res, 'Profile retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.user._id;
      const result = await profileService.updateProfile(userId, req.body);

      return sendSuccess(res, 'Profile updated successfully', result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProfileController();
