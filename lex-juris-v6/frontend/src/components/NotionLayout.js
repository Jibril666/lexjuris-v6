import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

// Notion-style sidebar layout for authenticated pages

const NAV_ADMIN = [
  { group: 'Utama', items: [
    { href: '/admin', icon: '◈', label: 'Dashboard' },
    { href: '/admin/users', icon: '◉', label: 'Kelola Pengguna' },
    { href: '/admin/perkara', icon: '◎', label: 'Kelola Perkara' },
    { href: '/admin/billing', icon: '◫', label: 'Billing & Invoice' },
  ]},
  { group: 'Platform', items: [
    { href: '/lawyers', icon: '◐', label: 'Direktori Pengacara' },
    { href: '/ai-assistant', icon: '◇', label: 'AI Assistant' },
    { href: '/admin/settings', icon: '⊞', label: 'Pengaturan' },
  ]},
];

const NAV_CLIENT = [
  { group: 'Utama', items: [
    { href: '/dashboard/client', icon: '◈', label: 'Dashboard' },
    { href: '/dashboard/client#perkara', icon: '◎', label: 'Perkara Saya' },
    { href: '/billing', icon: '◫', label: 'Invoice & Pembayaran' },
  ]},
  { group: 'Layanan', items: [
    { href: '/lawyers', icon: '◐', label: 'Cari Pengacara' },
    { href: '/ai-assistant', icon: '◇', label: 'AI Legal Assistant' },
  ]},
];

export default function NotionLayout({ children, role }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const u = sessionStorage.getItem('lj_user');
      if (!u) { router.push('/login'); return; }
      setUser(JSON.parse(u));
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') sessionStorage.removeItem('lj_user');
    router.push('/login');
  };

  const nav = role === 'admin' ? NAV_ADMIN : NAV_CLIENT;
  const isActive = (href) => router.pathname === href;

  const sidebarW = collapsed ? '56px' : '240px';

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#191919', fontFamily:"'DM Sans', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarW, flexShrink:0, background:'#1f1f1f',
        borderRight:'1px solid #2a2a2a', display:'flex', flexDirection:'column',
        position:'fixed', top:0, left:0, bottom:0, transition:'width 0.2s ease', overflow:'hidden', zIndex:100
      }}>
        {/* Logo */}
        <div style={{ padding:'16px 12px', borderBottom:'1px solid #2a2a2a', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          {!collapsed && (
            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <div style={{ width:'28px', height:'28px', background:'#252525', border:'1px solid #303030', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', flexShrink:0 }}>⚖️</div>
              <div>
                <div style={{ color:'#e8e8e5', fontSize:'14px', fontWeight:700, lineHeight:1 }}>Lex Juris</div>
                <div style={{ color:'#5c5c55', fontSize:'10px', textTransform:'uppercase', letterSpacing:'0.05em' }}>{role === 'admin' ? 'Admin Panel' : 'Client Portal'}</div>
              </div>
            </div>
          )}
          {collapsed && <div style={{ width:'28px', height:'28px', background:'#252525', border:'1px solid #303030', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', margin:'0 auto' }}>⚖️</div>}
          {!collapsed && (
            <button onClick={()=>setCollapsed(true)} style={{ background:'none', border:'none', color:'#5c5c55', cursor:'pointer', padding:'4px', fontSize:'14px' }} title="Sembunyikan sidebar">‹</button>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, overflowY:'auto', padding:'8px 0' }}>
          {collapsed ? (
            <button onClick={()=>setCollapsed(false)} style={{ display:'block', margin:'8px auto', background:'none', border:'none', color:'#5c5c55', cursor:'pointer', fontSize:'18px', padding:'8px' }}>›</button>
          ) : (
            nav.map(section => (
              <div key={section.group} style={{ marginBottom:'4px' }}>
                <div style={{ padding:'6px 12px 4px', color:'#5c5c55', fontSize:'10px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em' }}>{section.group}</div>
                {section.items.map(item => (
                  <Link key={item.href} href={item.href} style={{
                    display:'flex', alignItems:'center', gap:'8px',
                    padding:'7px 12px', margin:'1px 6px',
                    borderRadius:'6px', textDecoration:'none',
                    background: isActive(item.href) ? '#2c2c2c' : 'transparent',
                    color: isActive(item.href) ? '#e8e8e5' : '#9b9b94',
                    fontSize:'14px', transition:'all 0.1s',
                  }}
                  onMouseEnter={e=>{if(!isActive(item.href)){e.currentTarget.style.background='#252525';e.currentTarget.style.color='#e8e8e5';}}}
                  onMouseLeave={e=>{if(!isActive(item.href)){e.currentTarget.style.background='transparent';e.currentTarget.style.color='#9b9b94';}}}>
                    <span style={{ fontSize:'12px', opacity:0.7, width:'16px', textAlign:'center' }}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            ))
          )}
        </nav>

        {/* User */}
        {user && !collapsed && (
          <div style={{ padding:'12px', borderTop:'1px solid #2a2a2a' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'8px', padding:'8px', borderRadius:'8px', background:'#252525', marginBottom:'8px' }}>
              <div style={{ width:'28px', height:'28px', background:'#3a3a3a', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', color:'#c9a227', fontWeight:700, flexShrink:0 }}>
                {user.name?.charAt(0)}
              </div>
              <div style={{ overflow:'hidden' }}>
                <div style={{ color:'#e8e8e5', fontSize:'12px', fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user.name}</div>
                <div style={{ color:'#5c5c55', fontSize:'10px', textTransform:'uppercase', letterSpacing:'0.05em' }}>{user.role}</div>
              </div>
            </div>
            <button onClick={handleLogout} style={{ width:'100%', padding:'7px', background:'transparent', border:'1px solid #303030', borderRadius:'6px', color:'#5c5c55', fontSize:'12px', cursor:'pointer', transition:'all 0.15s' }}
              onMouseEnter={e=>{e.target.style.color='#ef4444';e.target.style.borderColor='#5c1d1d';}}
              onMouseLeave={e=>{e.target.style.color='#5c5c55';e.target.style.borderColor='#303030';}}>
              Keluar
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <main style={{ marginLeft: sidebarW, flex:1, transition:'margin-left 0.2s ease', minWidth:0 }}>
        {children}
      </main>
    </div>
  );
}
