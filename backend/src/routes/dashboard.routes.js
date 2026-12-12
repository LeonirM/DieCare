const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/summary', dashboardController.getSummary);
router.get('/blood-sugar', dashboardController.getBloodSugarSummary);

module.exports = router;
