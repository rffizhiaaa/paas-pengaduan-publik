const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static('public'));

const MONGO_URL = process.env.MONGO_URL || 'mongodb://admin:Mongo2026Aman!@pengaduan-mongo:27017/pengaduan?authSource=admin';

const pengaduanSchema = new mongoose.Schema({
  kategori: { type: String, required: true },
  lokasi: { type: String, required: true },
  deskripsi: { type: String, required: true },
  fotoUrl: { type: String, default: '' },
  status: { type: String, default: 'baru' },
  dibuatPada: { type: Date, default: Date.now }
});

const Pengaduan = mongoose.model('Pengaduan', pengaduanSchema);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'terhubung' : 'belum terhubung' });
});

app.get('/api/pengaduan', async (req, res) => {
  const data = await Pengaduan.find().sort({ dibuatPada: -1 });
  res.json(data);
});

app.post('/api/pengaduan', async (req, res) => {
  try {
    const baru = await Pengaduan.create(req.body);
    res.status(201).json(baru);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/pengaduan/:id', async (req, res) => {
  try {
    const updated = await Pengaduan.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/pengaduan/:id', async (req, res) => {
  try {
    await Pengaduan.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;

mongoose.connect(MONGO_URL).then(() => {
  console.log('MongoDB terhubung');
  app.listen(PORT, () => console.log('API berjalan di port ' + PORT));
}).catch(err => {
  console.error('Gagal terhubung ke MongoDB:', err.message);
  process.exit(1);
});
