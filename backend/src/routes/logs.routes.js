const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logs.controller');
const dashboardController = require('../controllers/dashboard.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  bloodSugarSchema,
  waterSchema,
  weightSchema,
  mealSchema,
  exerciseSchema,
  medicationSchema,
  insulinSchema,
} = require('../validators/logs.validator');

router.use(protect);

// Search endpoint
router.get('/search', dashboardController.search);

// Blood Sugar
router.post('/blood-sugar', validate(bloodSugarSchema), logsController.createBloodSugar);
router.get('/blood-sugar', logsController.getBloodSugar);

// Water
router.post('/water', validate(waterSchema), logsController.createWater);
router.get('/water', logsController.getWater);

// Weight
router.post('/weight', validate(weightSchema), logsController.createWeight);
router.get('/weight', logsController.getWeight);
router.put('/weight/:id', validate(weightSchema.partial()), logsController.updateWeight);
router.delete('/weight/:id', logsController.deleteWeight);

// Meals
router.post('/meals', validate(mealSchema), logsController.createMeal);
router.get('/meals', logsController.getMeals);

// Exercise
router.post('/exercise', validate(exerciseSchema), logsController.createExercise);
router.get('/exercise', logsController.getExercise);

// Medication
router.post('/medication', validate(medicationSchema), logsController.createMedication);
router.get('/medication', logsController.getMedication);

// Insulin
router.post('/insulin', validate(insulinSchema), logsController.createInsulin);
router.get('/insulin', logsController.getInsulin);

module.exports = router;
