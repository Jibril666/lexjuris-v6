import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Halo! Saya **AI Legal Assistant Lex Juris**, didukung basis data hukum Indonesia termasuk KUHP, UU Ketenagakerjaan, UU ITE, dan KUHPerdata.\n\nSilakan ajukan pertanyaan hukum Anda — saya akan memberikan jawaban disertai rujukan pasal yang relevan serta rekomendasi tindakan hukum selanjutnya.',
      confidence: null,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  const suggestions = [
    { icon: '💼', text: 'Apa hak saya jika mengalami PHK sepihak?' },
    { icon: '⚠️', text: 'Saya ditipu oleh penjual online, apa yang harus saya lakukan?' },
    { icon: '📱', text: 'Hukuman pencemaran nama baik di media sosial?' },
    { icon: '📄', text: 'Apa itu wanprestasi dan bagaimana cara menuntutnya?' },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px';
    }
  };

  const sendMessage = async (text) => {
    const question = (text || input).trim();
    if (!question || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer || 'Maaf, terjadi kesalahan.',
          references: data.references || [],
          confidence: data.confidence || null,
          nextActions: data.nextActions || [],
        },
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: '⚠️ Gagal terhubung ke server. Pastikan backend berjalan di port 5000.',
          confidence: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderContent = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e2e8f0">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color:#94a3b8">$1</em>')
      .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #2d2d2d;margin:10px 0"/>')
      .replace(/\n/g, '<br/>');
  };

  const getConfidence = (score) => {
    if (!score) return null;
    if (score >= 75) return { color: '#22c55e', label: 'Tinggi', bg: '#14532d22' };
    if (score >= 45) return { color: '#eab308', label: 'Sedang', bg: '#71350022' };
    return { color: '#ef4444', label: 'Rendah', bg: '#7f1d1d22' };
  };

  return (
    <>
      <Head><title>AI Legal Assistant — Lex Juris</title></Head>
      <style>{`
        body { background: #191919 !important; }
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: #2d2d2d; border-radius: 2px; }
        .chat-scroll::-webkit-scrollbar-thumb:hover { background: #404040; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .msg-enter { animation: fadeUp 0.25s ease forwards; }
        @keyframes blink { 0%,80%,100%{opacity:.2} 40%{opacity:1} }
        .dot { animation: blink 1.2s infinite; }
        .dot:nth-child(2) { animation-delay: .2s; }
        .dot:nth-child(3) { animation-delay: .4s; }
      `}</style>

      <div style={{
        maxWidth: '800px', margin: '0 auto', padding: '24px 16px',
        height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column',
        fontFamily: "'Inter', -apple-system, sans-serif"
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px', flexShrink: 0 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '5px 14px', borderRadius: '20px',
            background: '#1a2e1a', border: '1px solid #1f3d1f',
            color: '#4ade80', fontSize: '12px', fontWeight: 500, marginBottom: '12px'
          }}>
            <span style={{ width: '6px', height: '6px', background: '#22c55e', borderRadius: '50%', display: 'inline-block' }}></span>
            AI Online · Berbasis KUHP & UU Indonesia
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#e2e8f0', margin: '0 0 6px' }}>
            AI Legal Assistant
          </h1>
          <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
            Tanyakan apa saja tentang hukum Indonesia — dengan rujukan pasal dan rekomendasi tindakan.
          </p>
        </div>

        {/* Chat Container */}
        <div style={{
          flex: 1, background: '#1c1c1c', borderRadius: '12px',
          border: '1px solid #2a2a2a', overflow: 'hidden',
          display: 'flex', flexDirection: 'column', minHeight: 0
        }}>

          {/* Chat Header Bar */}
          <div style={{
            padding: '12px 18px', borderBottom: '1px solid #2a2a2a',
            display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0
          }}>
            <div style={{
              width: '32px', height: '32px', background: '#2a2a2a',
              borderRadius: '8px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '16px', flexShrink: 0
            }}>⚖️</div>
            <div>
              <div style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 600 }}>Lex Juris AI</div>
              <div style={{ color: '#475569', fontSize: '11px' }}>KUHP · Ketenagakerjaan · UU ITE · KUHPerdata</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', background: '#22c55e', borderRadius: '50%', display: 'inline-block' }}></span>
              <span style={{ color: '#475569', fontSize: '11px' }}>Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => sendMessage(s.text)} style={{
                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                    padding: '12px 14px', background: '#222222',
                    border: '1px solid #2d2d2d', borderRadius: '8px',
                    cursor: 'pointer', textAlign: 'left', color: '#94a3b8',
                    fontSize: '13px', lineHeight: 1.4, transition: 'all 0.15s'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#262626'; e.currentTarget.style.borderColor = '#3d3d3d'; e.currentTarget.style.color = '#cbd5e1'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#222222'; e.currentTarget.style.borderColor = '#2d2d2d'; e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{s.icon}</span>
                    <span>{s.text}</span>
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, i) => {
              const conf = getConfidence(msg.confidence);
              return (
                <div key={i} className="msg-enter" style={{
                  display: 'flex', gap: '10px',
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                }}>
                  {msg.role === 'assistant' && (
                    <div style={{
                      width: '28px', height: '28px', background: '#2a2a2a',
                      borderRadius: '6px', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '13px', flexShrink: 0, marginTop: '2px'
                    }}>⚖️</div>
                  )}
                  <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      padding: '12px 16px', borderRadius: msg.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
                      background: msg.role === 'user' ? '#2563eb' : '#242424',
                      border: msg.role === 'user' ? 'none' : '1px solid #2d2d2d',
                      color: msg.role === 'user' ? '#f0f6ff' : '#b0bec5',
                      fontSize: '13.5px', lineHeight: 1.65
                    }}>
                      <div dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }} />
                    </div>

                    {/* References */}
                    {msg.references && msg.references.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', paddingLeft: '4px' }}>
                        {msg.references.map((ref, ri) => (
                          <span key={ri} style={{
                            padding: '3px 10px', background: '#1a2035', border: '1px solid #1e3a5f',
                            borderRadius: '20px', color: '#60a5fa', fontSize: '11px', fontWeight: 500
                          }}>📖 {ref}</span>
                        ))}
                      </div>
                    )}

                    {/* Confidence Score */}
                    {msg.role === 'assistant' && conf && msg.confidence != null && (
                      <div style={{ paddingLeft: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ color: '#475569', fontSize: '11px' }}>Confidence</span>
                          <span style={{ color: conf.color, fontSize: '11px', fontWeight: 600 }}>
                            {msg.confidence}% · {conf.label}
                          </span>
                        </div>
                        <div style={{ height: '3px', background: '#2a2a2a', borderRadius: '2px', width: '120px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${msg.confidence}%`, background: conf.color, borderRadius: '2px', transition: 'width 0.8s ease' }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading */}
            {loading && (
              <div className="msg-enter" style={{ display: 'flex', gap: '10px' }}>
                <div style={{
                  width: '28px', height: '28px', background: '#2a2a2a',
                  borderRadius: '6px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '13px', flexShrink: 0
                }}>⚖️</div>
                <div style={{
                  padding: '14px 18px', background: '#242424', border: '1px solid #2d2d2d',
                  borderRadius: '4px 12px 12px 12px', display: 'flex', gap: '5px', alignItems: 'center'
                }}>
                  {[0, 1, 2].map(j => (
                    <span key={j} className="dot" style={{
                      width: '6px', height: '6px', background: '#475569', borderRadius: '50%', display: 'inline-block'
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '16px', borderTop: '1px solid #2a2a2a', flexShrink: 0 }}>
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'flex-end',
              background: '#222222', borderRadius: '10px',
              border: '1px solid #2d2d2d', padding: '10px 12px',
              transition: 'border-color 0.15s'
            }}
              onFocus={e => e.currentTarget.style.borderColor = '#3d3d3d'}
              onBlur={e => e.currentTarget.style.borderColor = '#2d2d2d'}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => { setInput(e.target.value); autoResize(); }}
                onKeyDown={handleKey}
                placeholder="Tulis pertanyaan hukum Anda... (Enter untuk kirim)"
                rows={1}
                disabled={loading}
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: '#e2e8f0', fontSize: '13.5px', resize: 'none',
                  lineHeight: 1.6, maxHeight: '160px', fontFamily: 'inherit',
                  caretColor: '#60a5fa'
                }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                style={{
                  width: '32px', height: '32px', background: input.trim() && !loading ? '#2563eb' : '#2a2a2a',
                  border: 'none', borderRadius: '7px', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'background 0.15s', opacity: !input.trim() || loading ? 0.5 : 1
                }}
              >
                <svg width="14" height="14" fill="none" stroke="#e2e8f0" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <p style={{ color: '#374151', fontSize: '11px', textAlign: 'center', marginTop: '8px' }}>
              Informasi yang diberikan bersifat edukatif, bukan nasihat hukum profesional.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
