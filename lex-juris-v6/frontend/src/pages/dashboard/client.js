import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import NotionLayout from '../../components/NotionLayout';
import StatusBadge from '../../components/StatusBadge';

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

export default function ClientDashboard() {
  const [user, setUser] = useState(null);
  const [perkara, setPerkara] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('perkara');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const u = sessionStorage.getItem('lj_user');
      if (u) setUser(JSON.parse(u));
    }
    Promise.all([
      fetch(`${API}/api/perkara`).then(r=>r.json()).catch(()=>({data:[]})),
      fetch(`${API}/api/billing`).then(r=>r.json()).catch(()=>({data:[]})),
    ]).then(([p,b]) => {
      setPerkara((p.data||[]).filter(x=>x.Nama_Klien==='Windi Rahayu'));
      setInvoices(b.data||[]);
    }).finally(()=>setLoading(false));
  }, []);

  const stats = {
    perkara: perkara.length,
    aktif: perkara.filter(p=>p.Status_Perkara==='Aktif').length,
    belum: invoices.filter(i=>i.Status_Invoice==='Belum Bayar').length,
    total: perkara.reduce((s,p)=>s+(p.Estimasi_Biaya||0),0),
  };

  const tabS = (id) => ({
    padding:'7px 16px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'13px', fontWeight:500,
    background: tab===id ? '#2c2c2c' : 'transparent',
    color: tab===id ? '#e8e8e5' : '#5c5c55', transition:'all 0.15s',
  });

  return (
    <NotionLayout role="client">
      <Head><title>Dashboard — Lex Juris</title></Head>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{ padding:'32px', maxWidth:'960px', animation:'fadeIn 0.4s ease' }}>
        <div style={{ marginBottom:'28px' }}>
          <div style={{ color:'#5c5c55', fontSize:'12px', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>Client Portal</div>
          <h1 style={{ color:'#e8e8e5', fontSize:'26px', fontWeight:700, marginBottom:'4px', fontFamily:"'Lora', serif" }}>
            Selamat Datang{user?.name ? `, ${user.name}` : ''}
          </h1>
          <p style={{ color:'#5c5c55', fontSize:'14px' }}>Pantau perkembangan kasus dan tagihan Anda</p>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'28px' }}>
          {[
            { label:'Total Perkara', value: loading?'—':stats.perkara, color:'#e8e8e5' },
            { label:'Perkara Aktif', value: loading?'—':stats.aktif, color:'#22c55e' },
            { label:'Invoice Belum Bayar', value: loading?'—':stats.belum, color:'#ef4444' },
            { label:'Total Biaya', value: loading?'—':`Rp ${(stats.total/1e6).toFixed(1)}jt`, color:'#c9a227' },
          ].map((s,i) => (
            <div key={i} style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', padding:'18px 20px' }}>
              <div style={{ color:'#5c5c55', fontSize:'11px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'8px' }}>{s.label}</div>
              <div style={{ color:s.color, fontSize:'26px', fontWeight:700, lineHeight:1 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:'4px', marginBottom:'20px', padding:'4px', background:'#1f1f1f', borderRadius:'8px', width:'fit-content', border:'1px solid #2a2a2a' }}>
          <button style={tabS('perkara')} onClick={()=>setTab('perkara')}>Perkara Saya</button>
          <button style={tabS('invoice')} onClick={()=>setTab('invoice')}>Riwayat Invoice</button>
        </div>

        {loading ? (
          <div style={{ padding:'48px', textAlign:'center', color:'#5c5c55', fontSize:'14px' }}>Memuat data...</div>
        ) : tab === 'perkara' ? (
          <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
            {perkara.length === 0 ? (
              <div style={{ padding:'48px', textAlign:'center', color:'#5c5c55' }}>
                <div style={{ fontSize:'32px', marginBottom:'12px' }}>📂</div>
                <div>Belum ada perkara terdaftar.</div>
              </div>
            ) : perkara.map((item, i) => {
              const sc = {Aktif:'#22c55e',Selesai:'#3b82f6',Ditangguhkan:'#eab308'}[item.Status_Perkara]||'#9b9b94';
              return (
                <div key={i} style={{ padding:'16px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'14px', transition:'background 0.1s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#222'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div style={{ width:'36px', height:'36px', background:'#252525', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>⚖️</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ color:'#e8e8e5', fontSize:'14px', fontWeight:600 }}>{item.Jenis_Perkara}</div>
                    <div style={{ color:'#5c5c55', fontSize:'12px', marginTop:'2px' }}>{item.ID_Perkara} · Pengacara: {item.Nama_Pengacara}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                    <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:sc }}/>
                    <span style={{ color:sc, fontSize:'12px', fontWeight:500 }}>{item.Status_Perkara}</span>
                  </div>
                  <div style={{ color:'#c9a227', fontSize:'13px', fontWeight:600 }}>Rp {(item.Estimasi_Biaya||0).toLocaleString('id-ID')}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', borderRadius:'10px', overflow:'hidden' }}>
            {invoices.slice(0,8).map((inv,i) => {
              const sc = {Lunas:'#22c55e','Belum Bayar':'#ef4444',Cicilan:'#eab308'}[inv.Status_Invoice]||'#9b9b94';
              return (
                <div key={i} style={{ padding:'14px 20px', borderBottom:'1px solid #252525', display:'flex', alignItems:'center', gap:'12px', transition:'background 0.1s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#222'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div style={{ flex:1 }}>
                    <div style={{ color:'#e8e8e5', fontSize:'13px', fontWeight:500 }}>{inv.ID_Invoice}</div>
                    <div style={{ color:'#5c5c55', fontSize:'12px', marginTop:'2px' }}>{inv.ID_Perkara} · {inv.Tanggal_Invoice} · {inv.Metode_Pembayaran}</div>
                  </div>
                  <div style={{ color:'#c9a227', fontSize:'13px', fontWeight:600 }}>Rp {(inv.Nominal_Tagihan||0).toLocaleString('id-ID')}</div>
                  <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                    <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:sc, flexShrink:0 }}/>
                    <span style={{ color:sc, fontSize:'12px' }}>{inv.Status_Invoice}</span>
                  </div>
                  {inv.Status_Invoice !== 'Lunas' && (
                    <Link href="/billing" style={{ padding:'6px 12px', background:'rgba(201,162,39,0.15)', border:'1px solid rgba(201,162,39,0.3)', borderRadius:'6px', color:'#c9a227', fontSize:'12px', fontWeight:600, textDecoration:'none' }}>Bayar</Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </NotionLayout>
  );
}
