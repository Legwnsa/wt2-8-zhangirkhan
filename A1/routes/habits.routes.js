const express = require('express');
const controller = require('../controllers/habits.controller');
const { validate } = require('../middlewares/validate');
const loadHabit = require('../middlewares/load-habit');
const { habitSchema } = require('../lib/habit-schema');

const router = express.Router();

router.get('/', controller.listPage);
router.get('/new', controller.newForm);
router.post('/', validate(habitSchema, 'habits/form'), controller.create);

router.get('/:id', loadHabit, controller.showPage);
router.get('/:id/edit', loadHabit, controller.editForm);
router.post('/:id', loadHabit, validate(habitSchema, 'habits/form'), controller.update);
router.post('/:id/delete', loadHabit, controller.remove);

module.exports = router;
