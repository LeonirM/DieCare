const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

// Existing diet & recommendation endpoints
router.post('/generate-diet', aiController.generateDiet);
router.get('/diet', aiController.getTodayDiet);
router.get('/diet/history', aiController.getDietHistory);
router.get('/recommendations', aiController.getRecommendations);

// AI Health Assistant Chatbot endpoints
router.post('/chat', aiController.sendMessage);
router.get('/history', aiController.getHistory);
router.get('/chat/:id', aiController.getChatDetails);
router.put('/chat/:id', aiController.renameChat);
router.delete('/chat/:id', aiController.deleteChat);
router.post('/weekly-summary', aiController.getWeeklySummary);
router.post('/daily-insight', aiController.getDailyInsight);
router.get('/patient-snapshot', aiController.getPatientSnapshot);

module.exports = router;
