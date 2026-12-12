const express = require('express');
const router = express.Router();
const insulinController = require('../controllers/insulin.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { insulinSchema, logInsulinSchema } = require('../validators/insulin.validator');

router.use(protect);

router.post('/log', validate(logInsulinSchema), insulinController.logDose);
router.get('/history', insulinController.getHistory);

router.post('/', validate(insulinSchema), insulinController.create);
router.get('/', insulinController.getAll);
router.put('/:id', validate(insulinSchema.partial()), insulinController.update);
router.delete('/:id', insulinController.delete);

module.exports = router;
