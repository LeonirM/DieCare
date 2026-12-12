const express = require('express');
const router = express.Router();
const medicationController = require('../controllers/medication.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { medicationSchema, logMedicationSchema } = require('../validators/medication.validator');

router.use(protect);

router.post('/log', validate(logMedicationSchema), medicationController.logAdherence);
router.get('/history', medicationController.getHistory);

router.post('/', validate(medicationSchema), medicationController.create);
router.get('/', medicationController.getAll);
router.get('/:id', medicationController.getById);
router.put('/:id', validate(medicationSchema.partial()), medicationController.update);
router.delete('/:id', medicationController.delete);

module.exports = router;
