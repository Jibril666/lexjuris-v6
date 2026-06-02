import { useState, useEffect } from 'react';
import Head from 'next/head';
import NotionLayout from '../../components/NotionLayout';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

function getAdminToken() {
  if (typeof window !== 'undefined') return sessionStorage.getItem('lj_admin_token') || '';
  return '';
}

function NCard({ label, value, sub, color='#c9a227' }) {
  return (
    <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', padding:'20px 22px' }}>
      <div style={{ color:'#5c5c55', fontSize:'12px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'8px' }}>{label}</div>
      <div style={{ color, fontSize:'28px', fontWeight:700, lineHeight:1, marginBottom:'4px' }}>{value}</div>
      {sub && <div style={{ color:'#5c5c55', fontSize:'12px' }}>{sub}</div>}
    </div>
  );
}

// ============ MODAL TAMBAH PENGACARA ============
function AddLawyerModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ name:'', specialization:'', rate:'', rating:'', experience:'', description:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm(p=>({...p,[k]:e.target.value}));
  const inputStyle = { width:'100%', padding:'9px 12px', background:'#252525', border:'1px solid #303030', borderRadius:'7px', color:'#e8e8e5', fontSize:'13px', outline:'none', boxSizing:'border-box' };
  const labelStyle = { display:'block', color:'#9b9b94', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'5px' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.specialization || !form.rate) { setError('Nama, spesialisasi, dan tarif wajib diisi.'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/api/lawyers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': getAdminToken() },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) { onAdded(data.data); onClose(); }
      else { setError(data.message || 'Gagal menambahkan pengacara.'); setLoading(false); }
    } catch { setError('Tidak dapat terhubung ke server.'); setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:500, padding:'16px' }}>
      <div style={{ background:'#1f1f1f', border:'1px solid #303030', borderRadius:'12px', width:'100%', maxWidth:'480px', padding:'28px', animation:'fadeIn 0.2s ease' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
          <h2 style={{ color:'#e8e8e5', fontSize:'17px', fontWeight:700, margin:0 }}>Tambah Pengacara</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'#5c5c55', cursor:'pointer', fontSize:'18px', lineHeight:1 }}>✕</button>
        </div>
        {error && <div style={{ background:'#2d1515', border:'1px solid #5c1d1d', borderRadius:'7px', padding:'9px 13px', color:'#f87171', fontSize:'13px', marginBottom:'14px' }}>⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:'12px' }}>
            <label style={labelStyle}>Nama Lengkap *</label>
            <input style={inputStyle} value={form.name} onChange={set('name')} placeholder="Dr. Nama Pengacara, S.H." />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
            <div>
              <label style={labelStyle}>Spesialisasi *</label>
              <select style={{...inputStyle, cursor:'pointer'}} value={form.specialization} onChange={set('specialization')}>
                <option value="">Pilih</option>
                {['Hukum Pidana','Hukum Perdata','Hukum Ketenagakerjaan','Hukum Keluarga','Hukum Bisnis','Hukum Properti','Hukum Pajak'].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Pengalaman</label>
              <input style={inputStyle} value={form.experience} onChange={set('experience')} placeholder="10 tahun" />
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
            <div>
              <label style={labelStyle}>Tarif/Jam (Rp) *</label>
              <input style={inputStyle} type="number" value={form.rate} onChange={set('rate')} placeholder="1500000" />
            </div>
            <div>
              <label style={labelStyle}>Rating (0-5)</label>
              <input style={inputStyle} type="number" step="0.1" min="0" max="5" value={form.rating} onChange={set('rating')} placeholder="4.5" />
            </div>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={labelStyle}>Deskripsi</label>
            <textarea style={{...inputStyle, resize:'vertical', minHeight:'72px'}} value={form.description} onChange={set('description')} placeholder="Keahlian dan pengalaman singkat..." />
          </div>
          <div style={{ display:'flex', gap:'10px' }}>
            <button type="button" onClick={onClose} style={{ flex:1, padding:'10px', background:'transparent', border:'1px solid #303030', borderRadius:'8px', color:'#9b9b94', fontSize:'13px', cursor:'pointer' }}>Batal</button>
            <button type="submit" disabled={loading} style={{ flex:2, padding:'10px', background:loading?'#2c2c2c':'#c9a227', color:loading?'#5c5c55':'#0f172a', borderRadius:'8px', border:'none', fontSize:'13px', fontWeight:700, cursor:loading?'not-allowed':'pointer' }}>
              {loading ? 'Menyimpan...' : 'Tambah Pengacara'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ LAWYER ROW ============
function LawyerRow({ lawyer, onDelete }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`${API}/api/lawyers/${lawyer.id}`, {
        method: 'DELETE',
        headers: { 'x-admin-token': getAdminToken() }
      });
      const data = await res.json();
      if (data.success) onDelete(lawyer.id);
    } catch { }
    setDeleting(false);
    setConfirmDel(false);
  };

  return (
    <div style={{ padding:'14px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'12px', transition:'background 0.1s' }}
      onMouseEnter={e=>e.currentTarget.style.background='#222'}
      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
      <div style={{ width:'34px', height:'34px', background:'#2c2c2c', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'#c9a227', fontWeight:700, fontSize:'14px', flexShrink:0 }}>
        {lawyer.name.charAt(0)}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ color:'#e8e8e5', fontSize:'13px', fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{lawyer.name}</div>
        <div style={{ color:'#5c5c55', fontSize:'12px' }}>{lawyer.specialization}</div>
      </div>
      <div style={{ color:'#9b9b94', fontSize:'12px', width:'80px' }}>{lawyer.experience}</div>
      <div style={{ color:'#c9a227', fontSize:'12px', fontWeight:600, width:'120px' }}>Rp {(lawyer.rate||0).toLocaleString('id-ID')}/jam</div>
      <div style={{ display:'flex', alignItems:'center', gap:'5px', width:'60px' }}>
        <span style={{ color:'#eab308', fontSize:'12px' }}>★ {lawyer.rating || '-'}</span>
      </div>
      <div>
        {!confirmDel ? (
          <button onClick={()=>setConfirmDel(true)} style={{ padding:'5px 12px', background:'transparent', border:'1px solid #5c1d1d', borderRadius:'6px', color:'#f87171', fontSize:'12px', cursor:'pointer', transition:'all 0.15s' }}
            onMouseEnter={e=>{e.target.style.background='#2d1515';}}
            onMouseLeave={e=>{e.target.style.background='transparent';}}>
            Hapus
          </button>
        ) : (
          <div style={{ display:'flex', gap:'6px' }}>
            <button onClick={handleDelete} disabled={deleting} style={{ padding:'5px 10px', background:'#ef4444', border:'none', borderRadius:'6px', color:'white', fontSize:'12px', cursor:'pointer', fontWeight:600 }}>
              {deleting ? '...' : 'Ya'}
            </button>
            <button onClick={()=>setConfirmDel(false)} style={{ padding:'5px 10px', background:'transparent', border:'1px solid #303030', borderRadius:'6px', color:'#9b9b94', fontSize:'12px', cursor:'pointer' }}>Tidak</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ USER ROW ============
function UserRow({ user, onStatusChange }) {
  const [open, setOpen] = useState(false);
  const statusColor = { Aktif:'#22c55e', Nonaktif:'#ef4444', Menunggu:'#eab308' };
  const sc = statusColor[user.status] || '#9b9b94';
  return (
    <div style={{ padding:'14px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'12px', transition:'background 0.1s' }}
      onMouseEnter={e=>e.currentTarget.style.background='#222'}
      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
      <div style={{ width:'32px', height:'32px', background:'#2c2c2c', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'#c9a227', fontWeight:700, fontSize:'13px', flexShrink:0 }}>{user.name.charAt(0)}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ color:'#e8e8e5', fontSize:'13px', fontWeight:600 }}>{user.name}</div>
        <div style={{ color:'#5c5c55', fontSize:'12px' }}>{user.email}</div>
      </div>
      <div style={{ color:'#9b9b94', fontSize:'12px', width:'90px', textTransform:'capitalize' }}>{user.role}</div>
      <div style={{ display:'flex', alignItems:'center', gap:'6px', width:'100px' }}>
        <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:sc, flexShrink:0 }}/>
        <span style={{ color:sc, fontSize:'12px', fontWeight:500 }}>{user.status}</span>
      </div>
      <div style={{ color:'#5c5c55', fontSize:'11px', width:'100px' }}>{user.createdAt?.split('T')[0]}</div>
      <div style={{ position:'relative' }}>
        <button onClick={()=>setOpen(o=>!o)} style={{ background:'none', border:'none', color:'#5c5c55', cursor:'pointer', padding:'4px 8px', borderRadius:'4px', fontSize:'16px' }}>···</button>
        {open && (
          <div style={{ position:'absolute', right:0, top:'100%', background:'#252525', border:'1px solid #303030', borderRadius:'8px', padding:'4px', zIndex:20, minWidth:'140px', boxShadow:'0 8px 24px rgba(0,0,0,0.4)' }}>
            {['Aktif','Nonaktif','Menunggu'].map(s2 => (
              <button key={s2} onClick={()=>{onStatusChange(user.id,s2);setOpen(false);}}
                style={{ display:'block', width:'100%', textAlign:'left', padding:'8px 12px', background:'none', border:'none', color:'#e8e8e5', fontSize:'13px', cursor:'pointer', borderRadius:'4px' }}
                onMouseEnter={e=>e.target.style.background='#303030'}
                onMouseLeave={e=>e.target.style.background='none'}>
                Set: {s2}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ MAIN ADMIN PAGE ============
export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [perkara, setPerkara] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lawyersLoading, setLawyersLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [lawyerSearch, setLawyerSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [showAddLawyer, setShowAddLawyer] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    Promise.all([
      fetch(`${API}/api/perkara`).then(r=>r.json()).catch(()=>({data:[]})),
      fetch(`${API}/api/billing`).then(r=>r.json()).catch(()=>({data:[]})),
      fetch(`${API}/api/users`, { headers: { 'x-admin-token': token } }).then(r=>r.json()).catch(()=>({data:[]})),
    ]).then(([p,b,u]) => {
      setPerkara(p.data || []);
      setInvoices(b.data || []);
      setUsers(u.data || []);
    }).finally(() => setLoading(false));

    fetch(`${API}/api/lawyers`)
      .then(r=>r.json())
      .then(d => setLawyers(d.data || []))
      .finally(() => setLawyersLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null), 2500); };

  const changeStatus = async (id, status) => {
    try {
      const res = await fetch(`${API}/api/users/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': getAdminToken() },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        setUsers(u => u.map(u2 => u2.id===id ? {...u2, status} : u2));
        showToast(`Status pengguna diperbarui menjadi "${status}"`);
      }
    } catch {
      // fallback: update local state
      setUsers(u => u.map(u2 => u2.id===id ? {...u2, status} : u2));
      showToast(`Status diperbarui menjadi "${status}"`);
    }
  };

  const handleLawyerAdded = (newLawyer) => {
    setLawyers(l => [...l, newLawyer]);
    showToast(`Pengacara "${newLawyer.name}" berhasil ditambahkan`);
  };

  const handleLawyerDelete = (id) => {
    setLawyers(l => l.filter(x => x.id !== id));
    showToast('Pengacara berhasil dihapus');
  };

  const stats = {
    totalUsers: users.length,
    active: users.filter(u=>u.status==='Aktif').length,
    lawyers: users.filter(u=>u.role==='lawyer').length + lawyers.length,
    pending: users.filter(u=>u.status==='Menunggu').length,
    perkara: perkara.length,
    aktifPerkara: perkara.filter(p=>p.Status_Perkara==='Aktif').length,
    invoiceBelum: invoices.filter(i=>i.Status_Invoice==='Belum Bayar').length,
    revenue: invoices.filter(i=>i.Status_Invoice==='Lunas').reduce((s,i)=>s+(i.Nominal_Tagihan||0),0),
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLawyers = lawyers.filter(l =>
    l.name.toLowerCase().includes(lawyerSearch.toLowerCase()) ||
    l.specialization.toLowerCase().includes(lawyerSearch.toLowerCase())
  );

  const tabs = [
    { id:'overview', label:'Overview' },
    { id:'users', label:'Pengguna' },
    { id:'lawyers', label:'Pengacara' },
    { id:'perkara', label:'Perkara' },
    { id:'billing', label:'Billing' },
  ];

  const tabStyle = (id) => ({
    padding:'7px 16px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'13px', fontWeight:500,
    background: tab===id ? '#2c2c2c' : 'transparent',
    color: tab===id ? '#e8e8e5' : '#5c5c55',
    transition:'all 0.15s',
  });

  return (
    <NotionLayout role="admin">
      <Head><title>Admin Dashboard — Lex Juris</title></Head>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes toastIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} textarea:focus,input:focus,select:focus{border-color:#c9a227!important;}`}</style>

      {showAddLawyer && <AddLawyerModal onClose={()=>setShowAddLawyer(false)} onAdded={handleLawyerAdded} />}

      {toast && (
        <div style={{ position:'fixed', bottom:'24px', right:'24px', background:'#252525', border:'1px solid #303030', borderRadius:'10px', padding:'12px 18px', color:'#e8e8e5', fontSize:'13px', zIndex:400, boxShadow:'0 8px 24px rgba(0,0,0,0.4)', animation:'toastIn 0.3s ease' }}>
          ✓ {toast}
        </div>
      )}

      <div style={{ padding:'32px', maxWidth:'1200px', animation:'fadeIn 0.4s ease' }}>
        <div style={{ marginBottom:'28px' }}>
          <div style={{ color:'#5c5c55', fontSize:'12px', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>Lex Juris</div>
          <h1 style={{ color:'#e8e8e5', fontSize:'26px', fontWeight:700, marginBottom:'4px', fontFamily:"'Lora', serif" }}>Admin Dashboard</h1>
          <p style={{ color:'#5c5c55', fontSize:'14px' }}>Kelola seluruh operasional platform</p>
        </div>

        <div style={{ display:'flex', gap:'4px', marginBottom:'28px', padding:'4px', background:'#1f1f1f', borderRadius:'8px', width:'fit-content', border:'1px solid #2a2a2a' }}>
          {tabs.map(t => <button key={t.id} style={tabStyle(t.id)} onClick={()=>setTab(t.id)}>{t.label}</button>)}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'28px' }}>
              <NCard label="Total Pengguna" value={loading?'—':stats.totalUsers} sub={`${stats.active} aktif`} />
              <NCard label="Pengacara Terdaftar" value={lawyersLoading?'—':lawyers.length} sub={`${stats.pending} menunggu verifikasi`} color="#3b82f6" />
              <NCard label="Total Perkara" value={loading?'—':stats.perkara} sub={`${stats.aktifPerkara} aktif`} color="#e8e8e5" />
              <NCard label="Revenue (Lunas)" value={loading?'—':`Rp ${(stats.revenue/1e6).toFixed(0)}jt`} sub={`${stats.invoiceBelum} invoice belum bayar`} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
              <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
                <div style={{ padding:'16px 20px', borderBottom:'1px solid #2a2a2a', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ color:'#e8e8e5', fontSize:'14px', fontWeight:600 }}>Pengguna Terbaru</span>
                  <button onClick={()=>setTab('users')} style={{ color:'#c9a227', fontSize:'12px', background:'none', border:'none', cursor:'pointer' }}>Lihat Semua →</button>
                </div>
                {loading ? <div style={{ padding:'32px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Memuat...</div>
                  : users.slice(-4).reverse().map(u => {
                    const sc = {Aktif:'#22c55e',Nonaktif:'#ef4444',Menunggu:'#eab308'}[u.status]||'#9b9b94';
                    return (
                      <div key={u.id} style={{ padding:'12px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'10px' }}>
                        <div style={{ width:'28px', height:'28px', background:'#2c2c2c', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'#c9a227', fontWeight:700, fontSize:'12px', flexShrink:0 }}>{u.name.charAt(0)}</div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ color:'#e8e8e5', fontSize:'12px', fontWeight:500 }}>{u.name}</div>
                          <div style={{ color:'#5c5c55', fontSize:'11px', textTransform:'capitalize' }}>{u.role} · {u.createdAt?.split('T')[0]}</div>
                        </div>
                        <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:sc }}/>
                      </div>
                    );
                  })
                }
                {!loading && users.length === 0 && <div style={{ padding:'24px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Belum ada pengguna terdaftar.</div>}
              </div>
              <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
                <div style={{ padding:'16px 20px', borderBottom:'1px solid #2a2a2a', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ color:'#e8e8e5', fontSize:'14px', fontWeight:600 }}>Perkara Terbaru</span>
                  <button onClick={()=>setTab('perkara')} style={{ color:'#c9a227', fontSize:'12px', background:'none', border:'none', cursor:'pointer' }}>Lihat Semua →</button>
                </div>
                {loading ? <div style={{ padding:'32px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Memuat...</div>
                  : perkara.slice(0,4).map((p,i) => {
                    const sc = {Aktif:'#22c55e',Selesai:'#3b82f6',Ditangguhkan:'#eab308'}[p.Status_Perkara]||'#9b9b94';
                    return (
                      <div key={i} style={{ padding:'12px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'10px' }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ color:'#e8e8e5', fontSize:'12px', fontWeight:500 }}>{p.Jenis_Perkara}</div>
                          <div style={{ color:'#5c5c55', fontSize:'11px' }}>{p.ID_Perkara} · {p.Nama_Klien}</div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                          <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:sc }}/>
                          <span style={{ color:sc, fontSize:'11px' }}>{p.Status_Perkara}</span>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {tab === 'users' && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
              <span style={{ color:'#9b9b94', fontSize:'13px' }}>{users.length} pengguna terdaftar</span>
              <input placeholder="Cari nama atau email..." value={search} onChange={e=>setSearch(e.target.value)}
                style={{ padding:'8px 14px', background:'#252525', border:'1px solid #303030', borderRadius:'8px', color:'#e8e8e5', fontSize:'13px', outline:'none', width:'220px' }} />
            </div>
            <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
              <div style={{ padding:'10px 20px', borderBottom:'1px solid #2a2a2a', display:'flex', alignItems:'center', gap:'12px', background:'#191919' }}>
                <div style={{ width:'32px' }}/>
                <div style={{ flex:1, color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Nama</div>
                <div style={{ width:'90px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Role</div>
                <div style={{ width:'100px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Status</div>
                <div style={{ width:'100px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Bergabung</div>
                <div style={{ width:'32px' }}/>
              </div>
              {loading ? <div style={{ padding:'32px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Memuat...</div>
                : filteredUsers.map(u => <UserRow key={u.id} user={u} onStatusChange={changeStatus} />)
              }
              {!loading && filteredUsers.length === 0 && <div style={{ padding:'32px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Tidak ada pengguna ditemukan.</div>}
            </div>
          </div>
        )}

        {/* PENGACARA TAB */}
        {tab === 'lawyers' && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
              <span style={{ color:'#9b9b94', fontSize:'13px' }}>{lawyers.length} pengacara terdaftar</span>
              <div style={{ display:'flex', gap:'10px' }}>
                <input placeholder="Cari nama atau spesialisasi..." value={lawyerSearch} onChange={e=>setLawyerSearch(e.target.value)}
                  style={{ padding:'8px 14px', background:'#252525', border:'1px solid #303030', borderRadius:'8px', color:'#e8e8e5', fontSize:'13px', outline:'none', width:'240px' }} />
                <button onClick={()=>setShowAddLawyer(true)}
                  style={{ padding:'8px 16px', background:'#c9a227', color:'#0f172a', borderRadius:'8px', border:'none', fontSize:'13px', fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
                  + Tambah Pengacara
                </button>
              </div>
            </div>
            <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
              <div style={{ padding:'10px 20px', borderBottom:'1px solid #2a2a2a', display:'flex', alignItems:'center', gap:'12px', background:'#191919' }}>
                <div style={{ width:'34px' }}/>
                <div style={{ flex:1, color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Nama</div>
                <div style={{ width:'80px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Pengalaman</div>
                <div style={{ width:'120px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Tarif</div>
                <div style={{ width:'60px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Rating</div>
                <div style={{ width:'80px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Aksi</div>
              </div>
              {lawyersLoading ? <div style={{ padding:'32px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>Memuat data pengacara...</div>
                : filteredLawyers.map(l => <LawyerRow key={l.id} lawyer={l} onDelete={handleLawyerDelete} />)
              }
              {!lawyersLoading && filteredLawyers.length === 0 && (
                <div style={{ padding:'40px', textAlign:'center', color:'#5c5c55', fontSize:'13px' }}>
                  <div style={{ fontSize:'28px', marginBottom:'10px' }}>⚖️</div>
                  <div>Belum ada pengacara. Klik <strong style={{color:'#c9a227'}}>Tambah Pengacara</strong> untuk menambahkan.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PERKARA TAB */}
        {tab === 'perkara' && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            {loading ? <div style={{ padding:'48px', textAlign:'center', color:'#5c5c55' }}>Memuat data perkara...</div> : (
              <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
                <div style={{ padding:'12px 20px', borderBottom:'1px solid #2a2a2a', background:'#191919', display:'flex', gap:'12px', alignItems:'center' }}>
                  <div style={{ flex:1, color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Jenis Perkara</div>
                  <div style={{ width:'130px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Klien</div>
                  <div style={{ width:'160px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Pengacara</div>
                  <div style={{ width:'90px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Status</div>
                  <div style={{ width:'120px', color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>Biaya</div>
                </div>
                {perkara.map((p, i) => {
                  const sc = {Aktif:'#22c55e',Selesai:'#3b82f6',Ditangguhkan:'#eab308'}[p.Status_Perkara]||'#9b9b94';
                  return (
                    <div key={i} style={{ padding:'13px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'12px', transition:'background 0.1s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='#222'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <div style={{ flex:1 }}>
                        <div style={{ color:'#e8e8e5', fontSize:'13px', fontWeight:500 }}>{p.Jenis_Perkara}</div>
                        <div style={{ color:'#5c5c55', fontSize:'11px', marginTop:'2px' }}>{p.ID_Perkara} · {p.Tanggal_Masuk}</div>
                      </div>
                      <div style={{ width:'130px', color:'#9b9b94', fontSize:'12px' }}>{p.Nama_Klien}</div>
                      <div style={{ width:'160px', color:'#9b9b94', fontSize:'12px' }}>{p.Nama_Pengacara}</div>
                      <div style={{ width:'90px', display:'flex', alignItems:'center', gap:'5px' }}>
                        <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:sc }}/>
                        <span style={{ color:sc, fontSize:'12px' }}>{p.Status_Perkara}</span>
                      </div>
                      <div style={{ width:'120px', color:'#c9a227', fontSize:'12px', fontWeight:600 }}>Rp {(p.Estimasi_Biaya||0).toLocaleString('id-ID')}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* BILLING TAB */}
        {tab === 'billing' && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginBottom:'20px' }}>
              <NCard label="Total Invoice" value={loading?'—':invoices.length} />
              <NCard label="Sudah Lunas" value={loading?'—':invoices.filter(i=>i.Status_Invoice==='Lunas').length} color="#22c55e" />
              <NCard label="Belum Bayar" value={loading?'—':invoices.filter(i=>i.Status_Invoice==='Belum Bayar').length} color="#ef4444" />
            </div>
            {loading ? <div style={{ padding:'48px', textAlign:'center', color:'#5c5c55' }}>Memuat data billing...</div> : (
              <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
                <div style={{ padding:'12px 20px', borderBottom:'1px solid #2a2a2a', background:'#191919', display:'flex', gap:'12px' }}>
                  {['ID Invoice','Perkara','Tanggal','Nominal','Metode','Status'].map((h,i) => (
                    <div key={i} style={{ flex:i<3?1:undefined, width:i>=3?[120,100,90][i-3]+'px':undefined, color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</div>
                  ))}
                </div>
                {invoices.map((inv,i) => {
                  const sc = {Lunas:'#22c55e','Belum Bayar':'#ef4444',Cicilan:'#eab308'}[inv.Status_Invoice]||'#9b9b94';
                  return (
                    <div key={i} style={{ padding:'12px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'12px', transition:'background 0.1s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='#222'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <div style={{ flex:1, color:'#e8e8e5', fontSize:'12px', fontWeight:500 }}>{inv.ID_Invoice}</div>
                      <div style={{ flex:1, color:'#9b9b94', fontSize:'12px' }}>{inv.ID_Perkara}</div>
                      <div style={{ flex:1, color:'#9b9b94', fontSize:'12px' }}>{inv.Tanggal_Invoice}</div>
                      <div style={{ width:'120px', color:'#c9a227', fontSize:'12px', fontWeight:600 }}>Rp {(inv.Nominal_Tagihan||0).toLocaleString('id-ID')}</div>
                      <div style={{ width:'100px', color:'#9b9b94', fontSize:'12px' }}>{inv.Metode_Pembayaran}</div>
                      <div style={{ width:'90px', display:'flex', alignItems:'center', gap:'5px' }}>
                        <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:sc, flexShrink:0 }}/>
                        <span style={{ color:sc, fontSize:'12px' }}>{inv.Status_Invoice}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </NotionLayout>
  );
}
