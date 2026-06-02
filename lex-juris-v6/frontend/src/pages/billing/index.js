import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

export default function Billing() {
  const [invoices, setInvoices] = useState([]);
  const [perkara, setPerkara] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list');
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('Transfer Bank');
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState(null);

  // Generate Invoice form state
  const [form, setForm] = useState({ ID_Perkara: '', Nominal_Tagihan: '', Metode_Pembayaran: 'Transfer Bank', catatan: '' });
  const [generating, setGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Semua');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [inv, per, st] = await Promise.all([
        fetch(`${API}/api/billing`).then(r => r.json()),
        fetch(`${API}/api/perkara`).then(r => r.json()),
        fetch(`${API}/api/billing-stats`).then(r => r.json()),
      ]);
      setInvoices(inv.data || []);
      setPerkara(per.data || []);
      setStats(st.data || null);
    } catch {
      showToast('Gagal memuat data billing.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePay = async () => {
    setPaying(true);
    await new Promise(r => setTimeout(r, 1200));
    setInvoices(prev => prev.map(i => i.ID_Invoice === payModal.ID_Invoice ? { ...i, Status_Invoice: 'Lunas', Metode_Pembayaran: payMethod } : i));
    setPaying(false);
    setPayModal(null);
    showToast(`Pembayaran ${payModal.ID_Invoice} berhasil! Rp ${payModal.Nominal_Tagihan?.toLocaleString('id-ID')} telah diterima.`);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.ID_Perkara || !form.Nominal_Tagihan) return showToast('ID Perkara dan Nominal wajib diisi.', 'error');
    setGenerating(true);
    await new Promise(r => setTimeout(r, 900));
    const newInv = {
      ID_Invoice: `INV-${String(invoices.length + 1).padStart(4, '0')}`,
      ID_Perkara: form.ID_Perkara,
      Nominal_Tagihan: parseInt(form.Nominal_Tagihan),
      Tanggal_Invoice: new Date().toISOString().split('T')[0],
      Metode_Pembayaran: form.Metode_Pembayaran,
      Status_Invoice: 'Belum Bayar',
      catatan: form.catatan,
    };
    setInvoices(prev => [newInv, ...prev]);
    setForm({ ID_Perkara: '', Nominal_Tagihan: '', Metode_Pembayaran: 'Transfer Bank', catatan: '' });
    setGenerating(false);
    setActiveTab('list');
    showToast(`Invoice ${newInv.ID_Invoice} berhasil dibuat!`);
  };

  const filteredInvoices = filterStatus === 'Semua' ? invoices : invoices.filter(i => i.Status_Invoice === filterStatus);
  const totalBelumBayar = invoices.filter(i => i.Status_Invoice === 'Belum Bayar').reduce((s, i) => s + i.Nominal_Tagihan, 0);
  const totalLunas = invoices.filter(i => i.Status_Invoice === 'Lunas').reduce((s, i) => s + i.Nominal_Tagihan, 0);

  return (
    <>
      <Head><title>Billing & Invoice — Lex Juris</title></Head>

      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`}>
          {toast.type !== 'error' ? '✅ ' : '⚠️ '}{toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="text-gold text-sm font-medium uppercase tracking-wider mb-1">Modul Keuangan</div>
            <h1 className="text-3xl font-serif font-bold text-navy">Billing & Invoice</h1>
            <p className="text-gray-500 text-sm mt-1">Kelola tagihan dan pembayaran kasus hukum</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="🧾" label="Total Invoice" value={invoices.length} color="navy" />
          <StatCard icon="✅" label="Total Lunas" value={`Rp ${(totalLunas / 1e6).toFixed(1)}jt`} color="green" />
          <StatCard icon="⏳" label="Belum Dibayar" value={`Rp ${(totalBelumBayar / 1e6).toFixed(1)}jt`} color="red" />
          <StatCard icon="📊" label="Invoice Aktif" value={invoices.filter(i => i.Status_Invoice !== 'Lunas').length} color="gold" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[['list', '📋 Semua Invoice'], ['generate', '➕ Buat Invoice Baru']].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${activeTab === tab ? 'bg-navy text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-navy hover:text-navy'}`}>
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'generate' ? (
          /* GENERATE INVOICE FORM */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden max-w-2xl">
            <div className="bg-navy text-white px-6 py-5">
              <h2 className="text-xl font-serif font-bold">Buat Invoice Baru</h2>
              <p className="text-sm text-gray-300 mt-1">Isi detail tagihan untuk kasus yang sudah terdaftar</p>
            </div>
            <form onSubmit={handleGenerate} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">ID Perkara <span className="text-red-500">*</span></label>
                <select value={form.ID_Perkara} onChange={e => setForm({...form, ID_Perkara: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30">
                  <option value="">-- Pilih Perkara --</option>
                  {perkara.map(p => (
                    <option key={p.ID_Perkara} value={p.ID_Perkara}>
                      {p.ID_Perkara} — {p.Nama_Klien} ({p.Jenis_Perkara})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Nominal Tagihan (Rp) <span className="text-red-500">*</span></label>
                <input type="number" value={form.Nominal_Tagihan} onChange={e => setForm({...form, Nominal_Tagihan: e.target.value})}
                  placeholder="Contoh: 5000000"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30" />
                {form.Nominal_Tagihan && (
                  <p className="text-xs text-gray-400 mt-1">Terbilang: Rp {parseInt(form.Nominal_Tagihan || 0).toLocaleString('id-ID')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Metode Pembayaran</label>
                <select value={form.Metode_Pembayaran} onChange={e => setForm({...form, Metode_Pembayaran: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30">
                  {['Transfer Bank', 'Kartu Kredit', 'QRIS', 'Tunai'].map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Catatan (opsional)</label>
                <textarea value={form.catatan} onChange={e => setForm({...form, catatan: e.target.value})} rows={3}
                  placeholder="Keterangan tambahan untuk klien..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 resize-none" />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setActiveTab('list')}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
                  Batal
                </button>
                <button type="submit" disabled={generating}
                  className="flex-1 py-3 bg-gold text-navy rounded-xl text-sm font-bold hover:bg-gold-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {generating ? <><div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></div>Membuat...</> : '🧾 Generate Invoice'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* INVOICE LIST */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl font-serif font-bold text-navy">Daftar Invoice</h2>
              <div className="flex gap-2 flex-wrap">
                {['Semua', 'Belum Bayar', 'Lunas', 'Jatuh Tempo'].map(s => (
                  <button key={s} onClick={() => setFilterStatus(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filterStatus === s ? 'bg-navy text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {loading ? (
              <div className="p-12 text-center text-gray-400">
                <div className="w-10 h-10 border-2 border-navy border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>Memuat...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3 text-left">Invoice</th>
                      <th className="px-6 py-3 text-left">Perkara</th>
                      <th className="px-6 py-3 text-left">Tanggal</th>
                      <th className="px-6 py-3 text-left">Metode</th>
                      <th className="px-6 py-3 text-right">Nominal</th>
                      <th className="px-6 py-3 text-left">Status</th>
                      <th className="px-6 py-3 text-left">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredInvoices.map(item => (
                      <tr key={item.ID_Invoice} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-mono font-semibold text-navy">{item.ID_Invoice}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.ID_Perkara}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{item.Tanggal_Invoice}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{item.Metode_Pembayaran}</td>
                        <td className="px-6 py-4 text-sm font-bold text-navy text-right">
                          Rp {item.Nominal_Tagihan?.toLocaleString('id-ID')}
                        </td>
                        <td className="px-6 py-4"><StatusBadge status={item.Status_Invoice} /></td>
                        <td className="px-6 py-4">
                          {item.Status_Invoice !== 'Lunas' ? (
                            <button onClick={() => { setPayModal(item); setPayMethod(item.Metode_Pembayaran); }}
                              className="px-3 py-1.5 bg-gold text-navy text-xs font-bold rounded-lg hover:bg-gold-dark transition-colors">
                              💳 Bayar
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-600 font-semibold">✓ Lunas</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {payModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="bg-navy text-white px-6 py-5 rounded-t-2xl">
              <h3 className="font-serif font-bold text-lg">Konfirmasi Pembayaran</h3>
              <p className="text-sm text-gray-300 mt-1">{payModal.ID_Invoice}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Perkara</span><span className="font-medium text-navy">{payModal.ID_Perkara}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Tanggal Invoice</span><span className="font-medium">{payModal.Tanggal_Invoice}</span></div>
                <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                  <span className="text-gray-700 font-semibold">Total Tagihan</span>
                  <span className="font-bold text-navy text-base">Rp {payModal.Nominal_Tagihan?.toLocaleString('id-ID')}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Transfer Bank', 'Kartu Kredit', 'QRIS', 'Tunai'].map(m => (
                    <button key={m} onClick={() => setPayMethod(m)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${payMethod === m ? 'bg-navy text-white border-navy' : 'border-gray-200 text-gray-600 hover:border-navy hover:text-navy'}`}>
                      {m === 'Transfer Bank' ? '🏦' : m === 'Kartu Kredit' ? '💳' : m === 'QRIS' ? '📱' : '💵'} {m}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setPayModal(null)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
                  Batal
                </button>
                <button onClick={handlePay} disabled={paying}
                  className="flex-1 py-2.5 bg-gold text-navy rounded-xl text-sm font-bold hover:bg-gold-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {paying ? <><div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></div>Memproses...</> : '✅ Konfirmasi Bayar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
