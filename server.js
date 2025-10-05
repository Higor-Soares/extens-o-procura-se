import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import bodyParser from 'body-parser';

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();
const DB_PATH = path.join(__dirname, 'dados-desaparecidos.json');

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    return { desaparecidos: [] };
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/desaparecidos', (req, res) => {
  const db = loadDb();
  res.json(db.desaparecidos || []);
});

app.post('/api/desaparecidos', (req, res) => {
  const db = loadDb();
  const item = req.body || {};
  if (!item.id) item.id = Date.now();
  if (!item.dataCadastro) item.dataCadastro = new Date().toISOString();
  db.desaparecidos = db.desaparecidos || [];
  db.desaparecidos.push(item);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/desaparecidos/:id', (req, res) => {
  const db = loadDb();
  const id = req.params.id;
  const idx = (db.desaparecidos || []).findIndex(x => String(x.id) === String(id));
  if (idx === -1) return res.status(404).json({ error: 'Não encontrado' });
  db.desaparecidos[idx] = req.body;
  saveDb(db);
  res.json(db.desaparecidos[idx]);
});

app.delete('/api/desaparecidos/:id', (req, res) => {
  const db = loadDb();
  const id = req.params.id;
  const before = (db.desaparecidos || []).length;
  db.desaparecidos = (db.desaparecidos || []).filter(x => String(x.id) !== String(id));
  saveDb(db);
  const after = (db.desaparecidos || []).length;
  res.json({ removed: before - after });
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});


