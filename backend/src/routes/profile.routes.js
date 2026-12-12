const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { onboardingSchema } = require('../validators/profile.validator');

// All profile routes require authentication
router.use(protect);

router.post('/onboarding', validate(onboardingSchema), profileController.onboarding);
router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);

module.exports = router;
