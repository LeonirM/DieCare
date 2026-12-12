const express = require('express');
const router = express.Router();
const smartwatchController = require('../controllers/smartwatch.controller');
const { protect } = require('../middlewares/auth.middleware');

// Public OAuth callback endpoint (handles Google redirect)
router.get('/callback', smartwatchController.handleOAuthCallback);

// Protected routes (Requires DiaCare JWT authentication)
router.use(protect);

router.get('/status', smartwatchController.getStatus);
router.get('/connect', smartwatchController.getAuthUrl);
router.post('/disconnect', smartwatchController.disconnect);
router.post('/sync', smartwatchController.syncNow);

router.get('/dashboard', smartwatchController.getDashboard);
router.get('/history', smartwatchController.getHistory);
router.get('/analytics', smartwatchController.getAnalytics);

router.get('/goals', smartwatchController.getGoals);
router.put('/goals', smartwatchController.updateGoals);

router.get('/sync-history', smartwatchController.getSyncHistory);

module.exports = router;
