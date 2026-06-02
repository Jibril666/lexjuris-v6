import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

const LAWYER_NAME = 'Sri Wahyuni, S.H., LL.M.';

export default function LawyerDashboard() {
  const [perkara, setPerkara] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Semua');
  const [selectedCase, setSelectedCase] = useState(null);
  const [noteModal, setNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [statusEdit, setStatusEdit] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [perkaraRes, statsRes] = await Promise.all([
        fetch(`${API}/api/perkara?pengacara=${encodeURIComponent(LAWYER_NAME)}`),
        fetch(`${API}/api/perkara-stats`),
      ]);
      const perkaraData = await perkaraRes.json();
      const statsData = await statsRes.json();
      setPerkara(perkaraData.data || []);
      setStats(statsData.data || null);
    } catch {
      showToast('Gagal memuat data. Pastikan backend berjalan.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openNoteModal = (item) => {
    setSelectedCase(item);
    setStatusEdit(item.Status_Perkara);
    setNoteText('');
    setNoteModal(true);
  };

  const saveUpdate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setPerkara(prev => prev.map(p =>
      p.ID_Perkara === selectedCase.ID_Perkara
        ? { ...p, Status_Perkara: statusEdit, catatan: noteText }
        : p
    ));
    setSaving(false);
    setNoteModal(false);
    showToast(`Kasus ${selectedCase.ID_Perkara} berhasil diperbarui.`);
  };

  const filtered = filter === 'Semua' ? perkara : perkara.filter(p => p.Status_Perkara === filter);
  const statusList = ['Semua', 'Aktif', 'Ditangguhkan', 'Selesai'];

  const myStats = {
    total: perkara.length,
    aktif: perkara.filter(p => p.Status_Perkara === 'Aktif').length,
    selesai: perkara.filter(p => p.Status_Perkara === 'Selesai').length,
    revenue: perkara.reduce((sum, p) => sum + (p.Estimasi_Biaya || 0), 0),
  };

  return (
    <>
      <Head><title>Dashboard Pengacara — Lex Juris</title></Head>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium transition-all ${
          toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`}>
          {toast.type !== 'error' ? '✅ ' : '⚠️ '}{toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="text-gold text-sm font-medium uppercase tracking-wider mb-1">Dashboard Pengacara</div>
            <h1 className="text-3xl font-serif font-bold text-navy">{LAWYER_NAME}</h1>
            <p className="text-gray-500 text-sm mt-1">Hukum Ketenagakerjaan · Spesialis Perdata</p>
          </div>
          <div className="flex gap-3">
            <Link href="/billing" className="px-4 py-2 border border-navy text-navy text-sm font-medium rounded-lg hover:bg-navy hover:text-white transition-colors">
              💳 Kelola Invoice
            </Link>
            <button onClick={fetchData} className="px-4 py-2 bg-navy text-white text-sm font-medium rounded-lg hover:bg-navy-dark transition-colors">
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="📁" label="Total Perkara" value={myStats.total} color="navy" />
          <StatCard icon="⚡" label="Perkara Aktif" value={myStats.aktif} color="green" trend={12} />
          <StatCard icon="✅" label="Selesai" value={myStats.selesai} color="blue" />
          <StatCard icon="💰" label="Total Estimasi" value={`Rp ${(myStats.revenue / 1e6).toFixed(0)}jt`} color="gold" />
        </div>

        {/* Kasus Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-serif font-bold text-navy">Daftar Perkara Saya</h2>
            <div className="flex gap-2 flex-wrap">
              {statusList.map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    filter === s ? 'bg-navy text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400">
              <div className="w-10 h-10 border-2 border-navy border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              Memuat data...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Tidak ada perkara dengan filter ini.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 text-left">ID</th>
                    <th className="px-6 py-3 text-left">Klien</th>
                    <th className="px-6 py-3 text-left">Jenis Perkara</th>
                    <th className="px-6 py-3 text-left">Tanggal Masuk</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Estimasi Biaya</th>
                    <th className="px-6 py-3 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(item => (
                    <tr key={item.ID_Perkara} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono text-gray-500">{item.ID_Perkara}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-navy rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {item.Nama_Klien?.charAt(0)}
                          </div>
                          <span className="text-sm font-medium text-navy">{item.Nama_Klien}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{item.Jenis_Perkara}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{item.Tanggal_Masuk}</td>
                      <td className="px-6 py-4"><StatusBadge status={item.Status_Perkara} /></td>
                      <td className="px-6 py-4 text-sm font-medium text-navy">
                        Rp {item.Estimasi_Biaya?.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => openNoteModal(item)}
                          className="px-3 py-1.5 bg-gold/10 text-gold-dark border border-gold/30 rounded-lg text-xs font-semibold hover:bg-gold hover:text-navy transition-colors">
                          ✏️ Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Note / Update Modal */}
      {noteModal && selectedCase && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="bg-navy text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold">Update Perkara</h3>
                <p className="text-xs text-gray-300">{selectedCase.ID_Perkara} · {selectedCase.Nama_Klien}</p>
              </div>
              <button onClick={() => setNoteModal(false)} className="text-white/70 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Update Status Perkara</label>
                <select value={statusEdit} onChange={e => setStatusEdit(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30">
                  {['Aktif', 'On-Progress', 'Ditangguhkan', 'Selesai', 'Closed'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Catatan Konsultasi</label>
                <textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={4}
                  placeholder="Tambahkan catatan perkembangan kasus, hasil konsultasi, atau dokumen yang dibutuhkan..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setNoteModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
                  Batal
                </button>
                <button onClick={saveUpdate} disabled={saving}
                  className="flex-1 py-2.5 bg-navy text-white rounded-xl text-sm font-semibold hover:bg-navy-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Menyimpan...</>
                  ) : '💾 Simpan Perubahan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
