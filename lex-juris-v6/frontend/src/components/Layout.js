import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';

export default function Layout({ children }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const u = sessionStorage.getItem('lj_user');
      if (u) setUser(JSON.parse(u));
    }
  }, [router.pathname]);

  const logout = () => {
    if (typeof window !== 'undefined') sessionStorage.removeItem('lj_user');
    setUser(null);
    router.push('/login');
  };

  const isActive = (href) => router.pathname === href;

  const navItems = [
    { href:'/', label:'Beranda' },
    { href:'/ai-assistant', label:'AI Assistant' },
    { href:'/lawyers', label:'Direktori Pengacara' },
  ];

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'#fafaf7', fontFamily:"'DM Sans', sans-serif" }}>
      <header style={{ background:'white', borderBottom:'1px solid #e5e7eb', position:'sticky', top:0, zIndex:50 }}>
        <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'0 24px', height:'64px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <Link href="/" style={{ display:'flex', alignItems:'center', gap:'10px', textDecoration:'none' }}>
            <div style={{ width:'36px', height:'36px', background:'#0f172a', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ color:'#c9a227', fontWeight:700, fontSize:'18px', fontFamily:"'Lora', serif" }}>L</span>
            </div>
            <div>
              <div style={{ color:'#0f172a', fontWeight:700, fontSize:'17px', fontFamily:"'Lora', serif", lineHeight:1 }}>Lex Juris</div>
              <div style={{ color:'#9ca3af', fontSize:'10px', textTransform:'uppercase', letterSpacing:'0.05em' }}>Smart Legal Platform</div>
            </div>
          </Link>

          <nav style={{ display:'flex', alignItems:'center', gap:'4px' }}>
            {navItems.map(item => (
              <Link key={item.href} href={item.href} style={{
                padding:'7px 14px', borderRadius:'6px', fontSize:'14px', fontWeight:500, textDecoration:'none',
                color: isActive(item.href) ? '#0f172a' : '#6b7280',
                background: isActive(item.href) ? '#f3f4f6' : 'transparent',
              }}>{item.label}</Link>
            ))}

            <div style={{ width:'1px', height:'20px', background:'#e5e7eb', margin:'0 8px' }}/>

            {user ? (
              <>
                <Link href={user.role==='admin'?'/admin':'/dashboard/client'} style={{ padding:'7px 14px', borderRadius:'6px', fontSize:'14px', fontWeight:500, textDecoration:'none', color:'#6b7280' }}>
                  Dashboard
                </Link>
                <button onClick={logout} style={{ padding:'7px 14px', borderRadius:'6px', fontSize:'14px', fontWeight:500, border:'none', background:'transparent', color:'#6b7280', cursor:'pointer' }}>
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link href="/login" style={{ padding:'7px 16px', borderRadius:'6px', fontSize:'14px', fontWeight:500, textDecoration:'none', color:'#0f172a', background:'#f3f4f6' }}>
                  Masuk
                </Link>
                <Link href="/register" style={{ padding:'7px 16px', borderRadius:'6px', fontSize:'14px', fontWeight:600, textDecoration:'none', color:'#0f172a', background:'#c9a227' }}>
                  Daftar
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main style={{ flex:1 }}>{children}</main>
      <footer style={{ background:'#0f172a', color:'rgba(255,255,255,0.5)', padding:'24px', textAlign:'center', fontSize:'13px' }}>
        © 2025 Lex Juris. Platform Hukum Cerdas Indonesia.
      </footer>
    </div>
  );
}
