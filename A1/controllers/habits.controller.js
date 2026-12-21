const habitsService = require('../services/habits.service');

const MESSAGES = new Map([
  ['created', 'Habit created'],
  ['updated', 'Habit updated'],
  ['deleted', 'Habit deleted'],
]);

function messageFrom(req) {
  return MESSAGES.get(req.query.msg) || '';
}

function listUrl(options, page) {
  const params = new URLSearchParams();
  if (options.q) params.set('q', options.q);
  if (options.category) params.set('category', options.category);
  params.set('sort', options.sort);
  params.set('order', options.order);
  params.set('limit', options.limit);
  params.set('page', page);
  return `/habits?${params.toString()}`;
}

async function listPage(req, res) {
  const options = habitsService.parseQuery(req.query);
  const found = await habitsService.search(options);
  const pageData = habitsService.paginate(found, options);

  res.render('habits/list', {
    title: 'Habits',
    message: messageFrom(req),
    options,
    habits: pageData.items,
    total: pageData.total,
    page: pageData.page,
    totalPages: pageData.totalPages,
    prevUrl: pageData.page > 1 ? listUrl(options, pageData.page - 1) : null,
    nextUrl: pageData.page < pageData.totalPages ? listUrl(options, pageData.page + 1) : null,
  });
}

function newForm(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  res.render('habits/form', {
    title: 'New habit',
    habit: { frequency: 'daily', targetPerWeek: 7, startDate: today, archived: false },
    errors: {},
    formError: '',
  });
}

async function create(req, res) {
  const habit = await habitsService.create(req.body);
  res.redirect(303, `/habits/${habit.id}?msg=created`);
}

function showPage(req, res) {
  res.render('habits/show', { title: req.habit.name, message: messageFrom(req) });
}

function editForm(req, res) {
  res.render('habits/form', { title: 'Edit habit', habit: req.habit, errors: {}, formError: '' });
}

async function update(req, res) {
  await habitsService.update(req.params.id, req.body);
  res.redirect(303, `/habits/${req.params.id}?msg=updated`);
}

async function remove(req, res) {
  await habitsService.remove(req.params.id);
  res.redirect(303, '/habits?msg=deleted');
}


async function listJson(req, res) {
  const options = habitsService.parseQuery(req.query);
  res.json(await habitsService.search(options));
}

function showJson(req, res) {
  res.json(req.habit);
}

module.exports = {
  listPage, newForm, create, showPage, editForm, update, remove,
  listJson, showJson,
};
