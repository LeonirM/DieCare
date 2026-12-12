const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminder.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { reminderSchema } = require('../validators/reminder.validator');

router.use(protect);

router.get('/timeline', reminderController.getTimeline);

router.post('/', validate(reminderSchema), reminderController.create);
router.get('/', reminderController.getAll);
router.put('/:id', validate(reminderSchema.partial()), reminderController.update);
router.delete('/:id', reminderController.delete);

module.exports = router;
