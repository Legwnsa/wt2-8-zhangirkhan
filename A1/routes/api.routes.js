const express = require('express');
const habitsController = require('../controllers/habits.controller');
const calculatorController = require('../controllers/calculator.controller');
const loadHabit = require('../middlewares/load-habit');

const router = express.Router();

router.get('/habits', habitsController.listJson);
router.get('/habits/:id', loadHabit, habitsController.showJson);
router.get('/calculate', calculatorController.calculateJson);

module.exports = router;