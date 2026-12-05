const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongo:27017/pengaduan';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static('public'));

mongoose.connect(MONGO_URL)
  .then(() => console.log('Terhubung ke MongoDB'))
  .catch(err => console.error('Gagal koneksi MongoDB:', err));

const pengaduanSchema = new mongoose.Schema({
  nama: { type: String, required: true },
  kategori: { type: String, required: true },
  wilayah: { type: String, default: 'Cimahi Tengah' },
  lokasi: { type: String, required: true },
  deskripsi: { type: String, required: true },
  foto: { type: String, default: '' },
  status: { type: String, default: 'Menunggu' },
  createdAt: { type: Date, default: Date.now }
});

const Pengaduan = mongoose.model('Pengaduan', pengaduanSchema);

function cekAdmin(req, res, next) {
  const pass = req.headers['x-admin-pass'];
  if (pass !== ADMIN_PASS) {
    return res.status(401).json({ error: 'Akses ditolak: Password admin salah' });
  }
  next();
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASS) {
    return res.json({ success: true });
  }
  res.status(401).json({ success: false, error: 'Password admin salah' });
});

app.get('/api/pengaduan', async (req, res) => {
  try {
    const data = await Pengaduan.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
});

app.post('/api/pengaduan', async (req, res) => {
  try {
    const item = new Pengaduan(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: 'Data tidak valid' });
  }
});

app.patch('/api/pengaduan/:id', cekAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Pengaduan.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Laporan tidak ditemukan' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Gagal memperbarui status' });
  }
});

app.delete('/api/pengaduan/:id', cekAdmin, async (req, res) => {
  try {
    const deleted = await Pengaduan.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Laporan tidak ditemukan' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Gagal menghapus laporan' });
  }
});

app.listen(PORT, () => console.log(`API berjalan di port ${PORT}`));
