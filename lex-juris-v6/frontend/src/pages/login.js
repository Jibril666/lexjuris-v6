import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

const s = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#191919', padding:'24px', fontFamily:"'DM Sans', sans-serif" },
  card: { width:'100%', maxWidth:'400px', animation:'fadeIn 0.4s ease' },
  logo: { textAlign:'center', marginBottom:'32px' },
  logoBox: { width:'48px', height:'48px', background:'#1f1f1f', border:'1px solid #303030', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px', margin:'0 auto 14px' },
  title: { color:'#e8e8e5', fontSize:'22px', fontWeight:700, marginBottom:'4px' },
  subtitle: { color:'#5c5c55', fontSize:'13px' },
  box: { background:'#1f1f1f', border:'1px solid #303030', borderRadius:'12px', padding:'28px' },
  roleRow: { display:'flex', gap:'8px', marginBottom:'20px' },
  roleBtn: (active) => ({ flex:1, padding:'10px', borderRadius:'8px', border:`1px solid ${active?'#c9a227':'#303030'}`, background:active?'rgba(201,162,39,0.1)':'transparent', color:active?'#c9a227':'#9b9b94', fontSize:'13px', fontWeight:600, cursor:'pointer', transition:'all 0.15s' }),
  label: { display:'block', color:'#9b9b94', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'6px' },
  input: { width:'100%', padding:'10px 12px', background:'#252525', border:'1px solid #303030', borderRadius:'8px', color:'#e8e8e5', fontSize:'14px', outline:'none', transition:'border 0.15s', boxSizing:'border-box' },
  group: { marginBottom:'16px' },
  btn: (loading) => ({ width:'100%', padding:'11px', background:loading?'#2c2c2c':'#c9a227', color:loading?'#5c5c55':'#0f172a', borderRadius:'8px', border:'none', fontSize:'14px', fontWeight:700, cursor:loading?'not-allowed':'pointer', transition:'all 0.15s', marginTop:'4px' }),
  err: { background:'#2d1515', border:'1px solid #5c1d1d', borderRadius:'8px', padding:'10px 14px', color:'#f87171', fontSize:'13px', marginBottom:'16px' },
  footer: { textAlign:'center', marginTop:'20px', color:'#5c5c55', fontSize:'13px' },
  link: { color:'#c9a227', textDecoration:'none', fontWeight:600 },
  divider: { display:'flex', alignItems:'center', gap:'12px', margin:'16px 0', color:'#5c5c55', fontSize:'12px' },
  line: { flex:1, height:'1px', background:'#303030' },
};

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) { setError('Email dan password wajib diisi.'); return; }
    setLoading(true); setError('');

    try {
      if (role === 'admin') {
        // Admin login via dedicated endpoint
        const res = await fetch(`${API}/api/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: email.trim(), password })
        });
        const data = await res.json();
        if (data.success) {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('lj_user', JSON.stringify({ name: 'Administrator', role: 'admin', email: email.trim() }));
            sessionStorage.setItem('lj_admin_token', data.token);
          }
          router.push('/admin');
        } else {
          setError(data.message || 'Username atau password admin salah.');
          setLoading(false);
        }
      } else {
        // Client/Lawyer login via user auth endpoint
        const res = await fetch(`${API}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password, role })
        });
        const data = await res.json();
        if (data.success) {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('lj_user', JSON.stringify(data.data));
          }
          router.push(role === 'lawyer' ? '/dashboard/lawyer' : '/dashboard/client');
        } else {
          setError(data.message || 'Email atau password salah.');
          setLoading(false);
        }
      }
    } catch (err) {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.');
      setLoading(false);
    }
  };

  const roles = [
    ['client', '👤 Client'],
    ['lawyer', '⚖️ Pengacara'],
    ['admin', '🛡️ Admin'],
  ];

  const placeholders = {
    client: 'email@example.com',
    lawyer: 'email@example.com',
    admin: 'admin',
  };

  const hints = {
    client: { label: 'Demo Client', val: 'windi@gmail.com / client123' },
    lawyer: { label: 'Daftar dulu', val: 'Akun dibuat saat register' },
    admin: { label: 'Demo Admin', val: 'admin / lexjuris2024' },
  };

  return (
    <>
      <Head><title>Masuk — Lex Juris</title></Head>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}} input:focus{border-color:#c9a227!important;box-shadow:0 0 0 2px rgba(201,162,39,0.1)}`}</style>
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.logo}>
            <div style={s.logoBox}>⚖️</div>
            <div style={s.title}>Lex Juris</div>
            <div style={s.subtitle}>Platform Hukum Cerdas Indonesia</div>
          </div>

          <div style={s.box}>
            <div style={s.roleRow}>
              {roles.map(([r, label]) => (
                <button key={r} style={s.roleBtn(role===r)} onClick={()=>{ setRole(r); setError(''); }}>{label}</button>
              ))}
            </div>

            {error && <div style={s.err}>⚠️ {error}</div>}

            <form onSubmit={handleLogin}>
              <div style={s.group}>
                <label style={s.label}>{role === 'admin' ? 'Username' : 'Email'}</label>
                <input style={s.input} type={role==='admin'?'text':'email'} value={email} onChange={e=>setEmail(e.target.value)} placeholder={placeholders[role]} autoFocus />
              </div>
              <div style={s.group}>
                <label style={s.label}>Password</label>
                <div style={{position:'relative'}}>
                  <input style={{...s.input, paddingRight:'40px'}} type={showPwd?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
                  <button type="button" onClick={()=>setShowPwd(p=>!p)} style={{position:'absolute',right:'10px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'#5c5c55',cursor:'pointer',fontSize:'13px'}}>
                    {showPwd?'Sembunyikan':'Tampilkan'}
                  </button>
                </div>
              </div>
              <button type="submit" style={s.btn(loading)} disabled={loading}>
                {loading ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>

            {role !== 'admin' && (
              <>
                <div style={s.divider}><div style={s.line}/><span>atau</span><div style={s.line}/></div>
                <Link href="/register" style={{display:'block', textAlign:'center', padding:'10px', background:'transparent', border:'1px solid #303030', borderRadius:'8px', color:'#e8e8e5', fontSize:'14px', textDecoration:'none', fontWeight:600}}>
                  Buat Akun Baru
                </Link>
              </>
            )}
          </div>

          <div style={s.footer}>
            {role !== 'admin' ? <>Belum punya akun? <Link href="/register" style={s.link}>Daftar</Link></> : 'Hubungi admin sistem untuk akses.'}
          </div>

          <div style={{marginTop:'14px', padding:'12px', background:'#1f1f1f', border:'1px solid #303030', borderRadius:'8px', fontSize:'12px', color:'#5c5c55', textAlign:'center'}}>
            {hints[role].label}: <span style={{color:'#9b9b94'}}>{hints[role].val}</span>
          </div>
        </div>
      </div>
    </>
  );
}
