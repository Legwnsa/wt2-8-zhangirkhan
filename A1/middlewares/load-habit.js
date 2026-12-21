const habitsService = require('../services/habits.service');

async function loadHabit(req, res, next) {
  const habit = await habitsService.getById(req.params.id);
  req.habit = habit;
  res.locals.habit = habit;
  next();
}

module.exports = loadHabit;
