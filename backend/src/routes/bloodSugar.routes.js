const express = require('express');
const router = express.Router();
const bloodSugarController = require('../controllers/bloodSugar.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  createBloodSugarSchema,
  updateBloodSugarSchema,
} = require('../validators/bloodSugar.validator');

router.use(protect);

// Specific routes first
router.get('/statistics', bloodSugarController.getStatistics);
router.get('/trends', bloodSugarController.getTrends);

// CRUD routes
router.post('/', validate(createBloodSugarSchema), bloodSugarController.create);
router.get('/', bloodSugarController.getAll);
router.get('/:id', bloodSugarController.getById);
router.put('/:id', validate(updateBloodSugarSchema), bloodSugarController.update);
router.delete('/:id', bloodSugarController.delete);

module.exports = router;
