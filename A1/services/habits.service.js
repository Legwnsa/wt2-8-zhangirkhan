const crypto = require('node:crypto');
const repository = require('../models/habits.repository');
const { AppError } = require('../lib/errors');
const { CATEGORIES, SORT_FIELDS } = require('../lib/habit-schema');

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 50;

function parseQuery(query) {
  const errors = {};

  function read(name) {
    const value = query[name];
    if (value === undefined) return undefined;
    if (typeof value !== 'string') {
      errors[name] = `${name} must be a single value`;
      return undefined;
    }
    return value.trim();
  }

  const q = read('q') ?? '';
  if (q.length > 100) errors.q = 'q must be at most 100 characters';

  const category = read('category') ?? '';
  if (category !== '' && !CATEGORIES.includes(category)) {
    errors.category = `category must be one of: ${CATEGORIES.join(', ')}`;
  }

  const sort = read('sort') ?? 'name';
  if (!SORT_FIELDS.includes(sort)) {
    errors.sort = `sort must be one of: ${SORT_FIELDS.join(', ')}`;
  }

  const order = read('order') ?? 'asc';
  if (order !== 'asc' && order !== 'desc') {
    errors.order = 'order must be asc or desc';
  }

  const pageText = read('page') ?? '1';
  if (!/^\d+$/.test(pageText) || Number(pageText) < 1) {
    errors.page = 'page must be a whole number, 1 or more';
  }

  const limitText = read('limit') ?? String(DEFAULT_LIMIT);
  if (!/^\d+$/.test(limitText) || Number(limitText) < 1 || Number(limitText) > MAX_LIMIT) {
    errors.limit = `limit must be a whole number between 1 and ${MAX_LIMIT}`;
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('validation', Object.values(errors).join('; '), errors);
  }

  return { q, category, sort, order, page: Number(pageText), limit: Number(limitText) };
}

function compare(a, b) {
  if (typeof a === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

async function search(options) {
  let habits = await repository.findAll();

  if (options.q) {
    const text = options.q.toLowerCase();
    habits = habits.filter((habit) => habit.name.toLowerCase().includes(text));
  }
  if (options.category) {
    habits = habits.filter((habit) => habit.category === options.category);
  }

  const direction = options.order === 'desc' ? -1 : 1;
  habits.sort((a, b) => compare(a[options.sort], b[options.sort]) * direction);

  return habits;
}

function paginate(habits, { page, limit }) {
  const total = habits.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const items = habits.slice((page - 1) * limit, page * limit);
  return { items, total, page, limit, totalPages };
}

async function getById(id) {
  const habit = await repository.findById(id);
  if (!habit) {
    throw new AppError('not_found', `Habit with id "${id}" was not found`);
  }
  return habit;
}

async function assertNameIsFree(name, ignoreId) {
  const habits = await repository.findAll();
  const taken = habits.some(
    (habit) => habit.id !== ignoreId && habit.name.toLowerCase() === name.toLowerCase()
  );
  if (taken) {
    throw new AppError('conflict', `A habit named "${name}" already exists`);
  }
}

async function create(data) {
  await assertNameIsFree(data.name);
  const now = new Date().toISOString();
  const habit = {
    id: crypto.randomUUID(),
    name: data.name,
    frequency: data.frequency,
    targetPerWeek: data.targetPerWeek,
    category: data.category,
    startDate: data.startDate,
    archived: data.archived,
    createdAt: now,
    updatedAt: now,
  };
  return repository.insert(habit);
}

async function update(id, data) {
  const existing = await getById(id);
  await assertNameIsFree(data.name, id);
  const habit = {
    ...existing,
    name: data.name,
    frequency: data.frequency,
    targetPerWeek: data.targetPerWeek,
    category: data.category,
    startDate: data.startDate,
    archived: data.archived,
    updatedAt: new Date().toISOString(),
  };
  return repository.replace(id, habit);
}

async function remove(id) {
  await getById(id);
  await repository.remove(id);
}

module.exports = { parseQuery, search, paginate, getById, create, update, remove };
