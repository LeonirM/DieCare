const express = require('express');
const router = express.Router();
const dietController = require('../controllers/diet.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.post('/questionnaire', dietController.saveQuestionnaire);
router.get('/questionnaire', dietController.getQuestionnaire);
router.post('/generate', dietController.generateWeeklyPlan);
router.get('/current-week', dietController.getCurrentWeek);
router.get('/day/:date', dietController.getDayPlan);
router.put('/meal', dietController.editMeal);
router.post('/replace-meal', dietController.replaceMeal);
router.post('/complete-meal', dietController.completeMeal);
router.get('/shopping-list', dietController.getShoppingList);

module.exports = router;
