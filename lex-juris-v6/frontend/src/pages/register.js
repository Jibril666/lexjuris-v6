import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

const s = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#191919', padding:'24px', fontFamily:"'DM Sans', sans-serif" },
  card: { width:'100%', maxWidth:'420px', animation:'fadeIn 0.4s ease' },
  logo: { textAlign:'center', marginBottom:'32px' },
  logoBox: { width:'48px', height:'48px', background:'#1f1f1f', border:'1px solid #303030', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px', margin:'0 auto 14px' },
  title: { color:'#e8e8e5', fontSize:'22px', fontWeight:700, marginBottom:'4px' },
  subtitle: { color:'#5c5c55', fontSize:'13px' },
  box: { background:'#1f1f1f', border:'1px solid #303030', borderRadius:'12px', padding:'28px' },
  label: { display:'block', color:'#9b9b94', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'6px' },
  input: { width:'100%', padding:'10px 12px', background:'#252525', border:'1px solid #303030', borderRadius:'8px', color:'#e8e8e5', fontSize:'14px', outline:'none', transition:'border 0.15s', boxSizing:'border-box' },
  group: { marginBottom:'14px' },
  row: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'14px' },
  btn: (loading) => ({ width:'100%', padding:'11px', background:loading?'#2c2c2c':'#c9a227', color:loading?'#5c5c55':'#0f172a', borderRadius:'8px', border:'none', fontSize:'14px', fontWeight:700, cursor:loading?'not-allowed':'pointer', transition:'all 0.15s', marginTop:'4px' }),
  err: { background:'#2d1515', border:'1px solid #5c1d1d', borderRadius:'8px', padding:'10px 14px', color:'#f87171', fontSize:'13px', marginBottom:'16px' },
  suc: { background:'#0f2d1a', border:'1px solid #1d5c2d', borderRadius:'8px', padding:'10px 14px', color:'#4ade80', fontSize:'13px', marginBottom:'16px' },
  footer: { textAlign:'center', marginTop:'20px', color:'#5c5c55', fontSize:'13px' },
  link: { color:'#c9a227', textDecoration:'none', fontWeight:600 },
  typeRow: { display:'flex', gap:'8px', marginBottom:'20px' },
  typeBtn: (a) => ({ flex:1, padding:'10px', borderRadius:'8px', border:`1px solid ${a?'#c9a227':'#303030'}`, background:a?'rgba(201,162,39,0.1)':'transparent', color:a?'#c9a227':'#9b9b94', fontSize:'13px', fontWeight:600, cursor:'pointer', transition:'all 0.15s' }),
};

export default function RegisterPage() {
  const router = useRouter();
  const [type, setType] = useState('client');
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'', specialization:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k) => (e) => setForm(p=>({...p,[k]:e.target.value}));

  const handleRegister = async (ev) => {
    ev.preventDefault();
    if (!form.name||!form.email||!form.password) { setError('Semua field wajib diisi.'); return; }
    if (form.password !== form.confirm) { setError('Password tidak cocok.'); return; }
    if (form.password.length < 6) { setError('Password minimal 6 karakter.'); return; }
    setLoading(true); setError('');

    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone,
          role: type,
          specialization: form.specialization,
        })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`Akun ${type === 'client' ? 'Client' : 'Pengacara'} berhasil dibuat! Mengarahkan ke halaman login...`);
        setTimeout(() => router.push('/login'), 1800);
      } else {
        setError(data.message || 'Registrasi gagal. Coba lagi.');
        setLoading(false);
      }
    } catch (err) {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.');
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>Daftar — Lex Juris</title></Head>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}} input:focus,select:focus{border-color:#c9a227!important;box-shadow:0 0 0 2px rgba(201,162,39,0.1)}`}</style>
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.logo}>
            <div style={s.logoBox}>⚖️</div>
            <div style={s.title}>Buat Akun Baru</div>
            <div style={s.subtitle}>Bergabung dengan Lex Juris</div>
          </div>

          <div style={s.box}>
            <div style={s.typeRow}>
              {[['client','👤 Client'],['lawyer','⚖️ Pengacara']].map(([t,label]) => (
                <button key={t} style={s.typeBtn(type===t)} onClick={()=>{ setType(t); setError(''); }}>{label}</button>
              ))}
            </div>

            {error && <div style={s.err}>⚠️ {error}</div>}
            {success && <div style={s.suc}>✓ {success}</div>}

            <form onSubmit={handleRegister}>
              <div style={s.group}>
                <label style={s.label}>Nama Lengkap</label>
                <input style={s.input} type="text" value={form.name} onChange={set('name')} placeholder="Nama lengkap Anda" />
              </div>
              <div style={s.group}>
                <label style={s.label}>Email</label>
                <input style={s.input} type="email" value={form.email} onChange={set('email')} placeholder="email@example.com" />
              </div>
              <div style={s.group}>
                <label style={s.label}>Nomor Telepon</label>
                <input style={s.input} type="tel" value={form.phone} onChange={set('phone')} placeholder="+62 812 xxxx xxxx" />
              </div>
              {type === 'lawyer' && (
                <div style={s.group}>
                  <label style={s.label}>Spesialisasi</label>
                  <select style={{...s.input, cursor:'pointer'}} value={form.specialization} onChange={set('specialization')}>
                    <option value="">Pilih spesialisasi</option>
                    {['Hukum Perdata','Hukum Pidana','Hukum Ketenagakerjaan','Hukum Keluarga','Hukum Bisnis','Hukum Properti'].map(sp => <option key={sp}>{sp}</option>)}
                  </select>
                </div>
              )}
              <div style={s.row}>
                <div>
                  <label style={s.label}>Password</label>
                  <input style={s.input} type="password" value={form.password} onChange={set('password')} placeholder="Min. 6 karakter" />
                </div>
                <div>
                  <label style={s.label}>Konfirmasi</label>
                  <input style={s.input} type="password" value={form.confirm} onChange={set('confirm')} placeholder="Ulangi password" />
                </div>
              </div>
              <button type="submit" style={s.btn(loading)} disabled={loading}>
                {loading ? 'Mendaftarkan...' : `Daftar sebagai ${type === 'client' ? 'Client' : 'Pengacara'}`}
              </button>
            </form>
          </div>

          <div style={s.footer}>
            Sudah punya akun? <Link href="/login" style={s.link}>Masuk</Link>
          </div>
        </div>
      </div>
    </>
  );
}
