const express = require('express');
const { STUDENT_NAME, STUDENT_ID, VARIANT, DOMAIN } = require('../lib/config');

const router = express.Router();

router.get('/', (req, res) => {
  res.render('home', { title: 'Habit Tracker' });
});

router.get('/about', (req, res) => {
  res.render('about', { title: 'About', name: STUDENT_NAME, studentId: STUDENT_ID, variant: VARIANT, domain: DOMAIN });
});

module.exports = router;