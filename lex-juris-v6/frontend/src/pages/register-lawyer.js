import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

export default function RegisterLawyer() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    specialization: '',
    rate: '',
    rating: '',
    experience: '',
    description: '',
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const specOptions = [
    'Hukum Pidana',
    'Hukum Perdata',
    'Hukum Ketenagakerjaan',
    'Hukum Bisnis & Korporasi',
    'Hukum Keluarga',
    'Hukum Pertanahan',
    'Hukum Tata Negara',
    'Hukum Internasional',
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Ukuran file maksimal 5MB.' });
      return;
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    // Gunakan FormData untuk mengirim file + data lain
    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (photo) formData.append('photo', photo);

    try {
      const res = await fetch(`${API_BASE}/api/lawyers`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Pengacara berhasil didaftarkan! Mengarahkan ke direktori...' });
        setTimeout(() => router.push('/lawyers'), 1500);
      } else {
        setMessage({ type: 'error', text: data.message || 'Gagal mendaftarkan pengacara.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Gagal terhubung ke server. Pastikan backend berjalan.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Daftar Pengacara — Lex Juris</title>
      </Head>

      <section className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-medium tracking-wider uppercase mb-3">
              Bergabung dengan Lex Juris
            </div>
            <h1 className="text-4xl font-serif font-bold text-navy mb-2">Pendaftaran Pengacara</h1>
            <p className="text-gray-600">Lengkapi formulir di bawah untuk bergabung sebagai mitra pengacara kami.</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-navy px-8 py-5">
              <h2 className="text-white font-serif text-xl font-semibold">Informasi Pengacara</h2>
            </div>

            <div className="p-8 space-y-6">
              {/* Photo upload */}
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  Foto Profil <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-5">
                  <div className="w-28 h-28 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {preview ? (
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-400 text-4xl">📷</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="inline-block px-4 py-2.5 bg-gold hover:bg-gold-dark text-navy text-sm font-semibold rounded-lg cursor-pointer transition-colors">
                      Pilih Foto
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handlePhoto}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-gray-500 mt-2">JPG, PNG, atau WEBP. Maksimal 5MB.</p>
                  </div>
                </div>
              </div>

              {/* Nama */}
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  Nama Lengkap (dengan gelar) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="cth: Dr. Bambang Santoso, S.H., M.H."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm"
                />
              </div>

              {/* Grid 2 kolom */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Spesialisasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm bg-white"
                  >
                    <option value="">Pilih spesialisasi</option>
                    {specOptions.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Pengalaman
                  </label>
                  <input
                    type="text"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder="cth: 10 tahun"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Tarif per Jam (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="rate"
                    value={form.rate}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="cth: 1000000"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Rating Awal (0-5)
                  </label>
                  <input
                    type="number"
                    name="rating"
                    value={form.rating}
                    onChange={handleChange}
                    min="0"
                    max="5"
                    step="0.1"
                    placeholder="cth: 4.5"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  Deskripsi Profil
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Ceritakan pengalaman, pendidikan, dan keahlian Anda..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold text-sm resize-none"
                />
              </div>

              {/* Message */}
              {message && (
                <div className={`p-4 rounded-lg text-sm ${
                  message.type === 'success'
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {message.text}
                </div>
              )}

              {/* Submit */}
              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="px-6 py-3 border border-gray-300 text-navy font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-gold hover:bg-gold-dark disabled:bg-gray-300 text-navy font-semibold rounded-lg transition-colors shadow-gold flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></span>
                      Mendaftarkan...
                    </>
                  ) : (
                    'Daftarkan Pengacara'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
