const fs = require('fs');
const path = require('path');
require('dotenv').config();

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '../../data/database.json');

const initialData = {
  usuarios: [],
  profesores: [],
  disponibilidad: [],
  reservas: [],
  resenas: []
};

let inMemoryData = null;

function isTestEnv() {
  return process.env.NODE_ENV === 'test';
}

function initDB() {
  if (isTestEnv()) {
    inMemoryData = JSON.parse(JSON.stringify(initialData));
    return;
  }

  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

function readData() {
  if (isTestEnv()) {
    if (!inMemoryData) {
      initDB();
    }
    return inMemoryData;
  }

  initDB();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return JSON.parse(JSON.stringify(initialData));
  }
}

function writeData(data) {
  if (isTestEnv()) {
    inMemoryData = data;
    return;
  }

  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function resetDB() {
  if (isTestEnv()) {
    inMemoryData = JSON.parse(JSON.stringify(initialData));
  } else {
    writeData(JSON.parse(JSON.stringify(initialData)));
  }
}

module.exports = {
  initDB,
  readData,
  writeData,
  resetDB
};
