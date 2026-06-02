const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 5000;

// ============ MIDDLEWARE ============
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ============ PATH FILE DATA ============
const LAWYERS_FILE = path.join(__dirname, 'data', 'lawyers.json');
const USERS_FILE   = path.join(__dirname, 'data', 'users.json');
const LAWS_FILE    = path.join(__dirname, 'data', 'laws_kuhp.json');
const PERKARA_FILE = path.join(__dirname, 'data', 'perkara.json');
const KONSULTASI_FILE = path.join(__dirname, 'data', 'konsultasi_ai.json');
const BILLING_FILE = path.join(__dirname, 'data', 'billing_invoice.json');

// Helper baca/tulis JSON
const readJSON = (filePath) => {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Gagal membaca ${filePath}:`, err.message);
    return [];
  }
};
const writeJSON = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

// ============ KONFIGURASI MULTER ============
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public/uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'lawyer-' + uniqueSuffix + ext);
  }
});
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) cb(null, true);
  else cb(new Error('Hanya file gambar (jpg, jpeg, png, webp) yang diperbolehkan'));
};
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter });

// ============ ADMIN AUTH MIDDLEWARE ============
const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || 'lexjuris2024',
  email: 'admin@lexjuris.id'
};

const activeSessions = new Set();

const adminAuth = (req, res, next) => {
  const token = req.headers['x-admin-token'];
  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Token admin tidak valid' });
  }
  next();
};

// POST Login Admin
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ success: false, message: 'Username dan password wajib diisi' });

  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    const token = `admin-${Date.now()}-${Math.random().toString(36).substr(2, 12)}`;
    activeSessions.add(token);
    setTimeout(() => activeSessions.delete(token), 8 * 60 * 60 * 1000);
    return res.json({ success: true, token, message: 'Login berhasil' });
  }
  return res.status(401).json({ success: false, message: 'Username atau password salah' });
});

// POST Logout Admin
app.post('/api/admin/logout', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token) activeSessions.delete(token);
  res.json({ success: true, message: 'Logout berhasil' });
});

// GET Verifikasi token admin
app.get('/api/admin/verify', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token && activeSessions.has(token)) {
    return res.json({ success: true, valid: true });
  }
  return res.status(401).json({ success: false, valid: false });
});

// ============ AUTH ROUTES (CLIENT & LAWYER) ============

// POST Register - client atau lawyer
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, phone, role, specialization } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi' });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });

    const validRoles = ['client', 'lawyer'];
    const userRole = validRoles.includes(role) ? role : 'client';

    const users = readJSON(USERS_FILE);
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists)
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar' });

    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone || '',
      role: userRole,
      specialization: userRole === 'lawyer' ? (specialization || '') : undefined,
      status: 'Aktif',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeJSON(USERS_FILE, users);

    const { password: _, ...safeUser } = newUser;
    return res.status(201).json({ success: true, message: 'Registrasi berhasil', data: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Login - client atau lawyer
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });

    const users = readJSON(USERS_FILE);
    const user = users.find(u =>
      u.email.toLowerCase() === email.trim().toLowerCase() &&
      u.password === password &&
      (!role || u.role === role)
    );

    if (!user)
      return res.status(401).json({ success: false, message: 'Email atau password salah' });

    if (user.status !== 'Aktif')
      return res.status(403).json({ success: false, message: 'Akun Anda tidak aktif. Hubungi admin.' });

    const { password: _, ...safeUser } = user;
    return res.json({ success: true, message: 'Login berhasil', data: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all users (admin only)
app.get('/api/users', adminAuth, (req, res) => {
  const users = readJSON(USERS_FILE);
  const safe = users.map(({ password: _, ...u }) => u);
  res.json({ success: true, data: safe });
});

// PATCH user status (admin only)
app.patch('/api/users/:id/status', adminAuth, (req, res) => {
  const users = readJSON(USERS_FILE);
  const idx = users.findIndex(u => u.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan' });
  const { status } = req.body;
  if (!['Aktif','Nonaktif','Menunggu'].includes(status))
    return res.status(400).json({ success: false, message: 'Status tidak valid' });
  users[idx].status = status;
  users[idx].updatedAt = new Date().toISOString();
  writeJSON(USERS_FILE, users);
  const { password: _, ...safe } = users[idx];
  res.json({ success: true, data: safe });
});

// DELETE user (admin only)
app.delete('/api/users/:id', adminAuth, (req, res) => {
  let users = readJSON(USERS_FILE);
  const idx = users.findIndex(u => u.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan' });
  users.splice(idx, 1);
  writeJSON(USERS_FILE, users);
  res.json({ success: true, message: 'Pengguna berhasil dihapus' });
});

// ============ ROUTES PENGACARA ============
app.get('/api/lawyers', (req, res) => {
  const lawyers = readJSON(LAWYERS_FILE);
  res.json({ success: true, data: lawyers });
});

app.get('/api/lawyers/:id', (req, res) => {
  const lawyers = readJSON(LAWYERS_FILE);
  const lawyer = lawyers.find(l => l.id === parseInt(req.params.id));
  if (!lawyer) return res.status(404).json({ success: false, message: 'Pengacara tidak ditemukan' });
  res.json({ success: true, data: lawyer });
});

// POST tambah pengacara (admin only)
app.post('/api/lawyers', adminAuth, upload.single('photo'), (req, res) => {
  try {
    const { name, specialization, rate, rating, experience, description } = req.body;
    if (!name || !specialization || !rate)
      return res.status(400).json({ success: false, message: 'Nama, spesialisasi, dan tarif wajib diisi' });
    const lawyers = readJSON(LAWYERS_FILE);
    const newId = lawyers.length > 0 ? Math.max(...lawyers.map(l => l.id)) + 1 : 1;
    const newLawyer = {
      id: newId, name, specialization,
      rate: parseInt(rate),
      rating: parseFloat(rating) || 0,
      experience: experience || '0 tahun',
      description: description || '',
      photo: req.file ? `/uploads/${req.file.filename}` : '/uploads/default-avatar.svg',
      createdAt: new Date().toISOString()
    };
    lawyers.push(newLawyer);
    writeJSON(LAWYERS_FILE, lawyers);
    res.status(201).json({ success: true, message: 'Pengacara berhasil ditambahkan', data: newLawyer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update pengacara (admin only)
app.put('/api/lawyers/:id', adminAuth, upload.single('photo'), (req, res) => {
  try {
    const lawyers = readJSON(LAWYERS_FILE);
    const idx = lawyers.findIndex(l => l.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Pengacara tidak ditemukan' });
    const { name, specialization, rate, rating, experience, description } = req.body;
    lawyers[idx] = {
      ...lawyers[idx],
      name: name || lawyers[idx].name,
      specialization: specialization || lawyers[idx].specialization,
      rate: rate ? parseInt(rate) : lawyers[idx].rate,
      rating: rating ? parseFloat(rating) : lawyers[idx].rating,
      experience: experience || lawyers[idx].experience,
      description: description || lawyers[idx].description,
      photo: req.file ? `/uploads/${req.file.filename}` : lawyers[idx].photo,
      updatedAt: new Date().toISOString()
    };
    writeJSON(LAWYERS_FILE, lawyers);
    res.json({ success: true, message: 'Data pengacara berhasil diperbarui', data: lawyers[idx] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE hapus pengacara (admin only)
app.delete('/api/lawyers/:id', adminAuth, (req, res) => {
  const lawyers = readJSON(LAWYERS_FILE);
  const idx = lawyers.findIndex(l => l.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Pengacara tidak ditemukan' });
  lawyers.splice(idx, 1);
  writeJSON(LAWYERS_FILE, lawyers);
  res.json({ success: true, message: 'Pengacara berhasil dihapus' });
});

// ============ ROUTE AI LEGAL ASSISTANT (RAG-style) ============
const STOPWORDS = new Set([
  'apa', 'itu', 'yang', 'adalah', 'dan', 'atau', 'di', 'ke', 'dari', 'saya', 'kami',
  'kita', 'ini', 'oleh', 'pada', 'untuk', 'dengan', 'jika', 'apakah', 'bagaimana',
  'kenapa', 'mengapa', 'siapa', 'kapan', 'dimana', 'berapa', 'bisa', 'tidak', 'boleh',
  'juga', 'sudah', 'akan', 'ada', 'lebih', 'harus', 'dapat', 'dalam', 'tentang',
  'atas', 'sebuah', 'setelah', 'sebelum', 'karena', 'maka', 'tetapi', 'namun', 'agar'
]);

const tokenize = (text) => {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 2 && !STOPWORDS.has(t));
};

const scoreEntry = (law, queryTokens, rawQuery) => {
  let score = 0;
  const q = rawQuery.toLowerCase();
  if (q.includes(law.topic.toLowerCase())) score += 5;
  law.keywords.forEach(kw => {
    const kwLower = kw.toLowerCase();
    if (q.includes(kwLower)) score += kwLower.includes(' ') ? 3 : 2;
  });
  const contentTokens = tokenize(law.content + ' ' + law.explanation + ' ' + law.topic);
  const overlap = queryTokens.filter(t => contentTokens.includes(t));
  score += overlap.length * 0.5;
  if (q.includes('kuhp') && law.source.toLowerCase().includes('kuhp')) score += 3;
  if (q.includes('ite') && law.source.toLowerCase().includes('ite')) score += 3;
  if (q.includes('perdata') && law.source.toLowerCase().includes('perdata')) score += 3;
  return score;
};

const generateNextActions = (topLaw, allMatches) => {
  const topic = topLaw.topic.toLowerCase();
  const actions = [];
  if (topic.includes('phk') || topic.includes('pemutusan') || topic.includes('pesangon')) {
    actions.push('📋 **Kumpulkan dokumen:** Kontrak kerja, slip gaji 3 bulan terakhir, surat PHK resmi');
    actions.push('⏰ **Ajukan keberatan** dalam 14 hari kerja sejak menerima surat PHK');
    actions.push('🏛️ **Laporkan ke Disnaker** setempat untuk mediasi hubungan industrial');
    actions.push('⚖️ **Jika mediasi gagal,** ajukan gugatan ke Pengadilan Hubungan Industrial (PHI)');
  } else if (topic.includes('penipuan')) {
    actions.push('📸 **Amankan bukti:** Screenshot percakapan, bukti transfer, identitas pelaku');
    actions.push('🚔 **Lapor ke Kepolisian** terdekat dengan membawa bukti lengkap');
    actions.push('📝 **Buat laporan tertulis** kronologi kejadian secara detail');
    actions.push('💰 **Gugatan perdata** dapat diajukan bersamaan untuk menuntut ganti rugi');
  } else if (topic.includes('wanprestasi') || topic.includes('perjanjian') || topic.includes('kontrak')) {
    actions.push('📄 **Kirim Somasi I** — teguran tertulis resmi kepada pihak yang wanprestasi');
    actions.push('📄 **Somasi II & III** — jika tidak direspons dalam 14 hari');
    actions.push('🤝 **Upayakan mediasi** atau negosiasi untuk penyelesaian di luar pengadilan');
    actions.push('⚖️ **Gugatan Perdata** ke Pengadilan Negeri jika somasi tidak ditanggapi');
  } else if (topic.includes('cerai') || topic.includes('perceraian') || topic.includes('perkawinan')) {
    actions.push('📋 **Siapkan dokumen:** Akta nikah, KTP, KK, Akta kelahiran anak');
    actions.push('🕌 **Pengadilan Agama** untuk pernikahan muslim, Pengadilan Negeri untuk non-muslim');
    actions.push('🤝 **Pertimbangkan mediasi** untuk menyelesaikan pembagian aset dan hak asuh');
    actions.push('⚖️ **Konsultasi pengacara** untuk melindungi hak anak dan pembagian harta gono-gini');
  } else if (topic.includes('pencemaran') || topic.includes('ite') || topic.includes('nama baik')) {
    actions.push('📱 **Screenshot & simpan** semua konten yang mencemarkan nama baik Anda');
    actions.push('🏛️ **Delik aduan:** Laporan harus dilakukan oleh korban langsung ke Polres');
    actions.push('📋 **Siapkan kronologi** lengkap beserta identitas terduga pelaku');
    actions.push('⚖️ **Pilihan alternatif:** Klarifikasi publik atau permintaan maaf sebelum pidanakan');
  } else if (topic.includes('pencurian')) {
    actions.push('🚔 **Lapor polisi** sesegera mungkin — jangan ganggu TKP');
    actions.push('📸 **Dokumentasi kerugian** — daftar barang hilang beserta nilainya');
    actions.push('👀 **Sediakan saksi** jika ada yang melihat kejadian');
    actions.push('📋 **SKTLK (Surat Keterangan Tanda Lapor Kehilangan)** untuk keperluan asuransi');
  } else {
    actions.push('📋 **Kumpulkan semua bukti** dan dokumen yang relevan dengan kasus Anda');
    actions.push('🤝 **Coba penyelesaian non-litigasi** terlebih dahulu (negosiasi/mediasi)');
    actions.push('⚖️ **Konsultasi dengan pengacara** spesialis di bidang hukum yang relevan');
    actions.push('🏛️ **Jika perlu,** ajukan gugatan ke lembaga/pengadilan yang berwenang');
  }
  return actions;
};

const findLegalAnswer = (question) => {
  const laws = readJSON(LAWS_FILE);
  const queryTokens = tokenize(question);
  const scored = laws
    .map(law => ({ law, score: scoreEntry(law, queryTokens, question) }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      answer: `Maaf, saya belum menemukan referensi hukum spesifik untuk pertanyaan ini di database KUHP & UU Indonesia.\n\n💡 **Coba gunakan kata kunci seperti:**\n- PHK, pesangon, pemutusan kerja\n- Penipuan, wanprestasi, perjanjian\n- Perceraian, hak asuh, nafkah\n- Pencemaran nama baik, UU ITE\n- Pencurian, pidana\n\nUntuk kasus kompleks, saya sarankan berkonsultasi langsung dengan pengacara spesialis melalui Direktori Pengacara kami.`,
      references: [], confidence: 0, nextActions: []
    };
  }

  const top = scored.slice(0, 3);
  const best = top[0].law;
  let answer = `Berdasarkan analisis basis data hukum Indonesia, pertanyaan Anda berkaitan dengan **${best.topic}**:\n\n`;
  answer += `---\n\n📖 **${best.article}**\n*${best.source}*\n\n${best.content}\n\n💡 **Penjelasan Praktis:**\n${best.explanation}\n`;
  if (top.length > 1) {
    answer += `\n---\n\n📚 **Referensi Hukum Terkait:**\n`;
    top.slice(1).forEach(t => {
      answer += `\n**${t.law.article}** — ${t.law.topic}\n*${t.law.source}*\n${t.law.explanation.substring(0, 150)}...\n`;
    });
  }
  const actions = generateNextActions(best, top);
  if (actions.length > 0) {
    answer += `\n---\n\n🔰 **Rekomendasi Tindakan Hukum:**\n`;
    actions.forEach(a => { answer += `\n${a}`; });
  }
  answer += `\n\n---\n⚠️ *Informasi ini bersifat edukatif dan bukan nasihat hukum profesional. Untuk penanganan kasus spesifik, konsultasikan dengan pengacara kami.*`;

  const maxScore = best.keywords.length * 2 + 5 + queryTokens.length * 0.5;
  const rawConf = Math.min(97, Math.round((top[0].score / Math.max(maxScore, 1)) * 100));
  const confidence = Math.max(35, rawConf + (top[0].score >= 5 ? 20 : top[0].score >= 3 ? 12 : 5));
  const references = top.map(t => `${t.law.article} — ${t.law.source}`);
  return { answer, references, confidence: Math.min(confidence, 97), nextActions: actions };
};

app.post('/api/ai/chat', (req, res) => {
  const { question } = req.body;
  if (!question || question.trim() === '')
    return res.status(400).json({ success: false, message: 'Pertanyaan tidak boleh kosong' });
  const result = findLegalAnswer(question);
  res.json({ success: true, ...result });
});

app.get('/api/laws', (req, res) => {
  const laws = readJSON(LAWS_FILE);
  res.json({ success: true, data: laws });
});

// ============ ROUTES DATA PERKARA ============
app.get('/api/perkara', (req, res) => {
  let data = readJSON(PERKARA_FILE);
  const { status, pengacara, jenis } = req.query;
  if (status) data = data.filter(d => d.Status_Perkara.toLowerCase() === status.toLowerCase());
  if (pengacara) data = data.filter(d => d.Nama_Pengacara.toLowerCase().includes(pengacara.toLowerCase()));
  if (jenis) data = data.filter(d => d.Jenis_Perkara.toLowerCase().includes(jenis.toLowerCase()));
  res.json({ success: true, total: data.length, data });
});

app.get('/api/perkara/:id', (req, res) => {
  const data = readJSON(PERKARA_FILE);
  const item = data.find(d => d.ID_Perkara === req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Perkara tidak ditemukan' });
  res.json({ success: true, data: item });
});

app.get('/api/perkara-stats', (req, res) => {
  const data = readJSON(PERKARA_FILE);
  const stats = { total: data.length, per_status: {}, per_jenis: {}, per_pembayaran: {}, total_estimasi_biaya: 0, rata_durasi_hari: 0 };
  data.forEach(d => {
    stats.per_status[d.Status_Perkara] = (stats.per_status[d.Status_Perkara] || 0) + 1;
    stats.per_jenis[d.Jenis_Perkara] = (stats.per_jenis[d.Jenis_Perkara] || 0) + 1;
    stats.per_pembayaran[d.Status_Pembayaran] = (stats.per_pembayaran[d.Status_Pembayaran] || 0) + 1;
    stats.total_estimasi_biaya += d.Estimasi_Biaya;
    stats.rata_durasi_hari += d.Durasi_Hari;
  });
  stats.rata_durasi_hari = Math.round(stats.rata_durasi_hari / data.length);
  res.json({ success: true, data: stats });
});

app.patch('/api/perkara/:id', (req, res) => {
  const data = readJSON(PERKARA_FILE);
  const idx = data.findIndex(d => d.ID_Perkara === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Perkara tidak ditemukan' });
  const { Status_Perkara, catatan } = req.body;
  if (Status_Perkara) data[idx].Status_Perkara = Status_Perkara;
  if (catatan) data[idx].catatan = catatan;
  data[idx].updatedAt = new Date().toISOString();
  writeJSON(PERKARA_FILE, data);
  res.json({ success: true, data: data[idx] });
});

// ============ ROUTES DATA KONSULTASI AI ============
app.get('/api/konsultasi', (req, res) => {
  let data = readJSON(KONSULTASI_FILE);
  const { topik } = req.query;
  if (topik) data = data.filter(d => d.Topik_Hukum.toLowerCase().includes(topik.toLowerCase()));
  res.json({ success: true, total: data.length, data });
});

app.get('/api/konsultasi-stats', (req, res) => {
  const data = readJSON(KONSULTASI_FILE);
  const stats = { total: data.length, rata_akurasi_ai: 0, rata_kepuasan: 0, rata_durasi_menit: 0, per_topik: {} };
  data.forEach(d => {
    stats.rata_akurasi_ai += d.Tingkat_Akurasi_AI;
    stats.rata_kepuasan += d.Kepuasan_User;
    stats.rata_durasi_menit += d.Durasi_Chat_Menit;
    stats.per_topik[d.Topik_Hukum] = (stats.per_topik[d.Topik_Hukum] || 0) + 1;
  });
  stats.rata_akurasi_ai = parseFloat((stats.rata_akurasi_ai / data.length).toFixed(1));
  stats.rata_kepuasan = parseFloat((stats.rata_kepuasan / data.length).toFixed(1));
  stats.rata_durasi_menit = Math.round(stats.rata_durasi_menit / data.length);
  res.json({ success: true, data: stats });
});

// ============ ROUTES DATA BILLING & INVOICE ============
app.get('/api/billing', (req, res) => {
  let data = readJSON(BILLING_FILE);
  const { status, id_perkara } = req.query;
  if (status) data = data.filter(d => d.Status_Invoice.toLowerCase() === status.toLowerCase());
  if (id_perkara) data = data.filter(d => d.ID_Perkara === id_perkara);
  res.json({ success: true, total: data.length, data });
});

app.get('/api/billing/:id', (req, res) => {
  const data = readJSON(BILLING_FILE);
  const item = data.find(d => d.ID_Invoice === req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
  res.json({ success: true, data: item });
});

app.get('/api/billing-stats', (req, res) => {
  const data = readJSON(BILLING_FILE);
  const stats = { total_invoice: data.length, total_nominal: 0, per_status: {}, per_metode: {} };
  data.forEach(d => {
    stats.total_nominal += d.Nominal_Tagihan;
    stats.per_status[d.Status_Invoice] = (stats.per_status[d.Status_Invoice] || 0) + 1;
    stats.per_metode[d.Metode_Pembayaran] = (stats.per_metode[d.Metode_Pembayaran] || 0) + 1;
  });
  res.json({ success: true, data: stats });
});

app.post('/api/billing', (req, res) => {
  const data = readJSON(BILLING_FILE);
  const { ID_Perkara, Nominal_Tagihan, Metode_Pembayaran, catatan } = req.body;
  if (!ID_Perkara || !Nominal_Tagihan) return res.status(400).json({ success: false, message: 'ID_Perkara dan Nominal_Tagihan wajib diisi' });
  const newId = `INV-${String(data.length + 1).padStart(4, '0')}`;
  const newInvoice = {
    ID_Invoice: newId, ID_Perkara,
    Nominal_Tagihan: parseInt(Nominal_Tagihan),
    Tanggal_Invoice: new Date().toISOString().split('T')[0],
    Metode_Pembayaran: Metode_Pembayaran || 'Transfer Bank',
    Status_Invoice: 'Belum Bayar',
    catatan: catatan || '',
    createdAt: new Date().toISOString()
  };
  data.unshift(newInvoice);
  writeJSON(BILLING_FILE, data);
  res.status(201).json({ success: true, data: newInvoice });
});

app.patch('/api/billing/:id', (req, res) => {
  const data = readJSON(BILLING_FILE);
  const idx = data.findIndex(d => d.ID_Invoice === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Invoice tidak ditemukan' });
  const { Status_Invoice, Metode_Pembayaran } = req.body;
  if (Status_Invoice) data[idx].Status_Invoice = Status_Invoice;
  if (Metode_Pembayaran) data[idx].Metode_Pembayaran = Metode_Pembayaran;
  data[idx].updatedAt = new Date().toISOString();
  writeJSON(BILLING_FILE, data);
  res.json({ success: true, data: data[idx] });
});

// ============ HEALTH CHECK ============
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'Lex Juris Backend v6', time: new Date().toISOString() });
});

// ============ ERROR HANDLER ============
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError)
    return res.status(400).json({ success: false, message: `Error upload: ${err.message}` });
  res.status(500).json({ success: false, message: err.message || 'Terjadi kesalahan server' });
});

app.listen(PORT, () => {
  console.log(`✅ Lex Juris Backend v6 berjalan di http://localhost:${PORT}`);
  console.log(`🔐 Admin: POST /api/admin/login | username: admin | password: lexjuris2024`);
  console.log(`👤 Client login: POST /api/auth/login`);
  console.log(`📝 Register: POST /api/auth/register`);
});
