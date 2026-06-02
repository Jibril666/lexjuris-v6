import Link from 'next/link';
import Head from 'next/head';

export default function Home() {
  return (
    <>
      <Head><title>Lex Juris — Solusi Hukum Cerdas</title></Head>

      {/* HERO */}
      <section style={{ background:'linear-gradient(135deg,#0f172a 0%,#1a1a2e 100%)', color:'white', padding:'80px 24px', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ maxWidth:'720px', margin:'0 auto', position:'relative', zIndex:1 }}>
          <div style={{ display:'inline-block', padding:'5px 16px', borderRadius:'999px', border:'1px solid rgba(201,162,39,0.3)', background:'rgba(201,162,39,0.1)', color:'#c9a227', fontSize:'12px', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'24px' }}>
            Smart Legal Platform Indonesia
          </div>
          <h1 style={{ fontSize:'clamp(32px,5vw,56px)', fontWeight:700, fontFamily:"'Lora', serif", lineHeight:1.15, marginBottom:'20px' }}>
            Solusi Hukum <span style={{color:'#c9a227'}}>Cerdas</span>,<br/>Untuk Semua.
          </h1>
          <p style={{ fontSize:'16px', color:'rgba(255,255,255,0.7)', maxWidth:'520px', margin:'0 auto 36px', lineHeight:1.7 }}>
            Platform hukum Indonesia yang menghubungkan Anda dengan pengacara terpercaya dan AI Legal Assistant berbasis hukum Indonesia.
          </p>
          <div style={{ display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap' }}>
            <Link href="/login" style={{ padding:'13px 28px', background:'#c9a227', color:'#0f172a', borderRadius:'8px', fontWeight:700, fontSize:'15px', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'8px' }}>
              Masuk ke Platform →
            </Link>
            <Link href="/register" style={{ padding:'13px 28px', background:'transparent', border:'1px solid rgba(255,255,255,0.2)', color:'white', borderRadius:'8px', fontWeight:600, fontSize:'15px', textDecoration:'none' }}>
              Daftar Gratis
            </Link>
          </div>
          <div style={{ display:'flex', gap:'36px', justifyContent:'center', marginTop:'48px' }}>
            {[['500+','Pengacara Mitra'],['10K+','Kasus Tertangani'],['24/7','AI Assistant']].map(([v,l]) => (
              <div key={l}>
                <div style={{ color:'#c9a227', fontSize:'28px', fontWeight:700, fontFamily:"'Lora', serif" }}>{v}</div>
                <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'12px', marginTop:'2px' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ background:'#fafaf7', padding:'72px 24px' }}>
        <div style={{ maxWidth:'960px', margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:'48px' }}>
            <h2 style={{ fontSize:'32px', fontWeight:700, color:'#0f172a', fontFamily:"'Lora', serif", marginBottom:'12px' }}>Empat Pilar Layanan</h2>
            <p style={{ color:'#6b7280', maxWidth:'480px', margin:'0 auto' }}>Solusi hukum lengkap untuk individu dan bisnis Anda.</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'20px' }}>
            {[
              {icon:'📚',title:'Edukasi Hukum',desc:'Pelajari hukum Indonesia melalui artikel & panduan lengkap.'},
              {icon:'🤖',title:'AI Legal Assistant',desc:'Jawaban instan untuk pertanyaan hukum dengan rujukan pasal akurat.'},
              {icon:'💬',title:'Konsultasi',desc:'Konsultasi langsung dengan pengacara berpengalaman.'},
              {icon:'⚖️',title:'Layanan Hukum',desc:'Pendampingan litigasi, kontrak, mediasi, dan lebih banyak lagi.'},
            ].map((f,i) => (
              <div key={i} style={{ background:'white', border:'1px solid #e5e7eb', borderRadius:'12px', padding:'24px', transition:'all 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.08)'}
                onMouseLeave={e=>e.currentTarget.style.boxShadow='none'}>
                <div style={{ fontSize:'28px', marginBottom:'14px' }}>{f.icon}</div>
                <div style={{ fontSize:'16px', fontWeight:700, color:'#0f172a', marginBottom:'8px', fontFamily:"'Lora', serif" }}>{f.title}</div>
                <div style={{ fontSize:'13px', color:'#6b7280', lineHeight:1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background:'linear-gradient(135deg,#0f172a,#1a1a2e)', padding:'72px 24px', textAlign:'center', color:'white' }}>
        <h2 style={{ fontSize:'32px', fontWeight:700, fontFamily:"'Lora', serif", marginBottom:'12px' }}>Mulai Sekarang</h2>
        <p style={{ color:'rgba(255,255,255,0.6)', marginBottom:'28px' }}>Buat akun gratis dan konsultasikan masalah hukum Anda.</p>
        <Link href="/register" style={{ padding:'13px 32px', background:'#c9a227', color:'#0f172a', borderRadius:'8px', fontWeight:700, fontSize:'15px', textDecoration:'none' }}>
          Daftar Sekarang
        </Link>
      </section>
    </>
  );
}
