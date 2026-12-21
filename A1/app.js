const path = require('node:path');
const express = require('express');

const config = require('./lib/config');
const { CATEGORIES, FREQUENCIES, SORT_FIELDS } = require('./lib/habit-schema');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const pagesRoutes = require('./routes/pages.routes');
const habitsRoutes = require('./routes/habits.routes');
const calculatorRoutes = require('./routes/calculator.routes');
const apiRoutes = require('./routes/api.routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.student = { name: config.STUDENT_NAME, id: config.STUDENT_ID };
app.locals.categories = CATEGORIES;
app.locals.frequencies = FREQUENCIES;
app.locals.sortFields = SORT_FIELDS;

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(logger);

app.use('/', pagesRoutes);
app.use('/habits', habitsRoutes);
app.use('/calculator', calculatorRoutes);
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
