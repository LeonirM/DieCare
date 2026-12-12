const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/glucose', analyticsController.getDashboardAnalytics);
router.get('/hba1c', analyticsController.getDashboardAnalytics);
router.get('/weight', analyticsController.getDashboardAnalytics);
router.get('/medication', analyticsController.getDashboardAnalytics);
router.get('/exercise', analyticsController.getDashboardAnalytics);
router.get('/water', analyticsController.getDashboardAnalytics);
router.get('/sleep', analyticsController.getDashboardAnalytics);
router.get('/stress', analyticsController.getDashboardAnalytics);

module.exports = router;
