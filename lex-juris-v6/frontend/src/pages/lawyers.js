import { useEffect, useState } from 'react';
import Head from 'next/head';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

export default function Lawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');

  useEffect(() => {
    fetchLawyers();
  }, []);

  const fetchLawyers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/lawyers`);
      const data = await res.json();
      setLawyers(data.data || []);
    } catch (err) {
      console.error('Gagal mengambil data pengacara:', err);
    } finally {
      setLoading(false);
    }
  };

  const specializations = ['Semua', ...new Set(lawyers.map(l => l.specialization))];

  const filtered = lawyers.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) ||
                       l.specialization.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'Semua' || l.specialization === filter;
    return matchSearch && matchFilter;
  });

  const formatRupiah = (num) => 'Rp ' + num.toLocaleString('id-ID');

  return (
    <>
      <Head>
        <title>Direktori Pengacara — Lex Juris</title>
      </Head>

      {/* Header section */}
      <section className="bg-gradient-to-br from-navy to-navy-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-medium tracking-wider uppercase mb-4">
              Direktori Profesional
            </div>
            <h1 className="text-4xl lg:text-5xl font-serif font-bold mb-4">
              Temukan Pengacara <span className="text-gold">Terbaik</span> Untuk Anda
            </h1>
            <p className="text-gray-200 mb-8">
              Pilih dari pengacara berpengalaman di berbagai bidang spesialisasi hukum Indonesia.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & search */}
      <section className="bg-white border-b sticky top-20 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau spesialisasi..."
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto w-full md:w-auto">
              {specializations.map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    filter === s
                      ? 'bg-navy text-white'
                      : 'bg-gray-100 text-navy hover:bg-gray-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Lawyers grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-gray-500">Memuat daftar pengacara...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-serif font-bold text-navy mb-2">Tidak ada pengacara ditemukan</h3>
              <p className="text-gray-500">Coba ubah kata kunci pencarian atau filter spesialisasi.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-6">
                Menampilkan <span className="font-semibold text-navy">{filtered.length}</span> pengacara
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((lawyer) => (
                  <LawyerCard key={lawyer.id} lawyer={lawyer} formatRupiah={formatRupiah} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function LawyerCard({ lawyer, formatRupiah }) {
  const [imgError, setImgError] = useState(false);

  const photoSrc = imgError || !lawyer.photo
    ? `${API_BASE}/uploads/default-avatar.svg`
    : `${API_BASE}${lawyer.photo}`;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 group">
      <div className="relative bg-gradient-to-br from-navy/5 to-gold/10 h-48 flex items-center justify-center">
        <img
          src={photoSrc}
          alt={lawyer.name}
          onError={() => setImgError(true)}
          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
        />
        <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-full text-xs font-semibold text-navy flex items-center gap-1 shadow">
          ⭐ {lawyer.rating}
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-serif font-bold text-navy text-lg mb-1 line-clamp-1">{lawyer.name}</h3>
        <div className="inline-block px-2.5 py-1 bg-gold/10 text-gold text-xs font-medium rounded-md mb-3">
          {lawyer.specialization}
        </div>

        {lawyer.description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{lawyer.description}</p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <span>📅 {lawyer.experience}</span>
          <span className="font-semibold text-navy">{formatRupiah(lawyer.rate)}/jam</span>
        </div>

        <div className="flex gap-2">
          <button className="flex-1 py-2 text-xs font-semibold border border-navy text-navy rounded-lg hover:bg-navy hover:text-white transition-colors">
            Lihat Profil
          </button>
          <button className="flex-1 py-2 text-xs font-semibold bg-gold text-navy rounded-lg hover:bg-gold-dark transition-colors">
            Konsultasi
          </button>
        </div>
      </div>
    </div>
  );
}
