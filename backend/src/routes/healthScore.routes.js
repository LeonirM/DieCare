const express = require('express');
const router = express.Router();
const healthScoreController = require('../controllers/healthScore.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/', healthScoreController.getHealthScore);

module.exports = router;
