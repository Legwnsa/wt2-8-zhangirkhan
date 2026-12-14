const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'history.json');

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
  let list;
  try {
    list = JSON.parse(text);
  } catch {
    throw new Error('history.json is corrupted');
  }
  if (!Array.isArray(list)) throw new Error('history.json is corrupted');
  return list;
}

async function writeAll(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2));
}

async function init(seedEntry) {
  try {
    await fs.access(FILE);
  } catch {
    await writeAll([seedEntry]);
  }
}

function append(entry) {
  return enqueue(async () => {
    const list = await readAll();
    list.push(entry);
    await writeAll(list);
  });
}

function getLatest(limit) {
  return enqueue(async () => {
    const list = await readAll();
    return list.reverse().slice(0, limit);
  });
}

function clear() {
  return enqueue(() => writeAll([]));
}

module.exports = { init, append, getLatest, clear };
