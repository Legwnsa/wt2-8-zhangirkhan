const fs = require('node:fs/promises');
const path = require('node:path');

const FILE = process.env.HABITS_FILE || path.join(__dirname, '..', 'data', 'habits.json');
let queue = Promise.resolve();

function enqueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function readAll() {
  let text;
  try {
    text = await fs.readFile(FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
  const list = JSON.parse(text);
  if (!Array.isArray(list)) throw new Error('habits.json must contain an array');
  return list;
}

async function writeAll(list) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2));
}

async function findAll() {
  return enqueue(readAll);
}

async function findById(id) {
  const list = await findAll();
  return list.find((habit) => habit.id === id) || null;
}

function insert(habit) {
  return enqueue(async () => {
    const list = await readAll();
    list.push(habit);
    await writeAll(list);
    return habit;
  });
}

function replace(id, habit) {
  return enqueue(async () => {
    const list = await readAll();
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return null;
    list[index] = habit;
    await writeAll(list);
    return habit;
  });
}

function remove(id) {
  return enqueue(async () => {
    const list = await readAll();
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return false;
    list.splice(index, 1);
    await writeAll(list);
    return true;
  });
}

module.exports = { findAll, findById, insert, replace, remove };
