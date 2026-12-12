const express = require('express');
const router = express.Router();
const exerciseController = require('../controllers/exercise.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/questionnaire', exerciseController.getQuestionnaire);
router.post('/questionnaire', exerciseController.saveQuestionnaire);

router.get('/current-week', exerciseController.getCurrentWeek);
router.get('/day/:date', exerciseController.getDayPlan);

router.post('/generate', exerciseController.generatePlan);
router.post('/regenerate', exerciseController.generatePlan);

router.put('/complete', exerciseController.completeExercise);
router.put('/skip', exerciseController.skipExercise);

router.get('/progress', exerciseController.getProgress);

module.exports = router;
