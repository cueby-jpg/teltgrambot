'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface BroadcastMsg {
  type: 'text' | 'photo' | 'video'
  text: string
  media_url?: string
}

interface BroadcastHistory {
  id: string
  messages: any[]
  target_type: string
  total_recipients: number
  success_count: number
  fail_count: number
  status: string
  created_at: string
}

export default function BroadcastPage() {
  const params = useParams()
  const botId = params.id as string
  const supabase = createClient()

  const [messages, setMessages] = useState<BroadcastMsg[]>([{ type: 'text', text: '' }])
  const [target, setTarget] = useState<'all' | 'active'>('active')
  const [customerCount, setCustomerCount] = useState(0)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [history, setHistory] = useState<BroadcastHistory[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null)
  const [tab, setTab] = useState<'compose' | 'history'>('compose')

  useEffect(() => {
    fetchCustomerCount()
    fetchHistory()

    // Realtime subscription for broadcasts
    const channel = supabase
      .channel(`broadcasts_${botId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'broadcasts', filter: `bot_id=eq.${botId}` }, (payload) => {
        setHistory((prev) => [payload.new as BroadcastHistory, ...prev])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'broadcasts', filter: `bot_id=eq.${botId}` }, (payload) => {
        setHistory((prev) => prev.map(h => h.id === (payload.new as BroadcastHistory).id ? payload.new as BroadcastHistory : h))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [botId])

  const fetchCustomerCount = async () => {
    const q = supabase.from('telegram_customers').select('id', { count: 'exact', head: true }).eq('bot_id', botId)
    // Note: status filter removed because the 'status' column does not exist in the database yet
    const { count } = await q
    setCustomerCount(count || 0)
  }

  useEffect(() => { fetchCustomerCount() }, [target])

  const fetchHistory = async () => {
    setLoadingHistory(true)
    const { data } = await supabase.from('broadcasts').select('*').eq('bot_id', botId).order('created_at', { ascending: false }).limit(20)
    if (data) setHistory(data)
    setLoadingHistory(false)
  }

  const handleFileUpload = async (file: File, index: number) => {
    setUploadingIdx(index)
    const ext = file.name.split('.').pop()
    const name = `${Math.random().toString(36).substring(2)}.${ext}`
    const path = `${botId}/broadcast/${name}`
    const { error } = await supabase.storage.from('telegram_media').upload(path, file)
    if (error) { alert('อัปโหลดล้มเหลว: ' + error.message); setUploadingIdx(null); return }
    const { data: { publicUrl } } = supabase.storage.from('telegram_media').getPublicUrl(path)
    const m = [...messages]; m[index].media_url = publicUrl; setMessages(m)
    setUploadingIdx(null)
  }

  const handleSend = async () => {
    const valid = messages.filter(m => m.text.trim() || m.media_url)
    if (valid.length === 0) return
    if (!confirm(`คุณต้องการส่งข้อความบอร์ดแคสไปยังลูกค้า ${customerCount} คน?`)) return

    setSending(true); setResult(null)
    try {
      const res = await fetch('/api/broadcast/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bot_id: botId, messages: valid, target })
      })
      const data = await res.json()
      setResult(data)
      if (data.ok) { setMessages([{ type: 'text', text: '' }]); fetchHistory() }
    } catch (err: any) {
      setResult({ error: err.message })
    }
    setSending(false)
  }

  const removeMsg = (i: number) => setMessages(messages.filter((_, idx) => idx !== i))
  const updateMsg = (i: number, field: string, value: any) => {
    const m = [...messages]; (m[i] as any)[field] = value; setMessages(m)
  }

  return (
    <div className="space-y-6 pb-10 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3" style={{ animation: 'fadeSlideDown 0.5s ease-out' }}>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <span className="text-3xl" style={{ animation: 'bounce 2s infinite' }}>📢</span> บอร์ดแคส
        </h2>
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          <button onClick={() => setTab('compose')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${tab === 'compose' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>✏️ เขียนข้อความ</button>
          <button onClick={() => setTab('history')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${tab === 'history' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>📋 ประวัติ ({history.length})</button>
        </div>
      </div>

      {tab === 'compose' && (
        <div className="space-y-6" style={{ animation: 'fadeSlideUp 0.4s ease-out' }}>
          {/* Target selector */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5" style={{ animation: 'fadeSlideUp 0.5s ease-out' }}>
            <label className="block text-sm font-semibold text-gray-700 mb-3">🎯 กลุ่มเป้าหมาย</label>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setTarget('active')} className={`px-5 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-300 ${target === 'active' ? 'bg-green-50 border-green-400 text-green-700 shadow-sm shadow-green-100' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                ✅ ลูกค้าที่ใช้งานอยู่
              </button>
              <button onClick={() => setTarget('all')} className={`px-5 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-300 ${target === 'all' ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-sm shadow-blue-100' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                👥 ลูกค้าทั้งหมด
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-3 flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-green-100 text-green-700 rounded-full text-xs font-bold">{customerCount}</span>
              คนจะได้รับข้อความบอร์ดแคสนี้
            </p>
          </div>

          {/* Message composer */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 p-6 space-y-5" style={{ animation: 'fadeSlideUp 0.6s ease-out' }}>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span style={{ animation: 'wiggle 1s ease-in-out infinite' }}>💬</span> ข้อความบอร์ดแคส
            </h3>

            {messages.map((msg, i) => (
              <div key={i} className="bg-gray-50 border border-gray-200 rounded-2xl p-4 relative transition-all duration-300 hover:shadow-md" style={{ animation: `fadeSlideUp ${0.3 + i * 0.1}s ease-out` }}>
                <div className="absolute -left-3 -top-3 bg-green-500 text-white w-8 h-8 flex items-center justify-center rounded-full font-bold shadow-md shadow-green-200 border-2 border-white text-sm">{i + 1}</div>

                {messages.length > 1 && (
                  <button onClick={() => removeMsg(i)} className="absolute right-3 top-3 text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}

                {/* Type tabs */}
                <div className="flex gap-2 mb-3 pr-10">
                  {(['text', 'photo', 'video'] as const).map(t => (
                    <button key={t} onClick={() => updateMsg(i, 'type', t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${msg.type === t ? (t === 'text' ? 'bg-green-100 text-green-700' : t === 'photo' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700') : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}>
                      {t === 'text' ? '📝 ข้อความ' : t === 'photo' ? '🖼️ รูปภาพ' : '🎥 วิดีโอ'}
                    </button>
                  ))}
                </div>

                {/* Media upload */}
                {(msg.type === 'photo' || msg.type === 'video') && (
                  <div className="mb-3 p-4 border-2 border-dashed border-gray-300 rounded-xl bg-white text-center hover:border-green-400 transition-colors relative min-h-[80px] flex items-center justify-center">
                    {msg.media_url ? (
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-sm text-green-600 font-medium">✅ อัปโหลดแล้ว</p>
                        {msg.type === 'photo' && <img src={msg.media_url} alt="" className="h-20 object-cover rounded-lg shadow-sm" />}
                        <button onClick={() => updateMsg(i, 'media_url', '')} className="text-xs text-red-500 hover:text-red-700 underline">ลบและอัปโหลดใหม่</button>
                      </div>
                    ) : (
                      <div className="w-full">
                        <input type="file" accept={msg.type === 'photo' ? 'image/*' : 'video/*'} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0], i) }} />
                        <p className="text-sm text-gray-500">{uploadingIdx === i ? '⏳ กำลังอัปโหลด...' : `👆 คลิกเพื่อเลือก${msg.type === 'photo' ? 'รูปภาพ' : 'วิดีโอ'}`}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* HTML templates */}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <button onClick={() => updateMsg(i, 'text', msg.text + '<b>ตัวหนา</b>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-md transition-colors"><b>B</b></button>
                  <button onClick={() => updateMsg(i, 'text', msg.text + '<i>ตัวเอียง</i>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-md transition-colors"><i>I</i></button>
                  <button onClick={() => updateMsg(i, 'text', msg.text + '<a href="https://example.com">ลิงก์</a>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-md transition-colors">🔗</button>
                  <button onClick={() => updateMsg(i, 'text', msg.text + '\n')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-md transition-colors">↵</button>
                </div>

                <textarea
                  placeholder={msg.type === 'text' ? 'พิมพ์ข้อความบอร์ดแคส (รองรับ HTML)' : 'คำอธิบายใต้รูป/วิดีโอ'}
                  value={msg.text}
                  onChange={e => updateMsg(i, 'text', e.target.value)}
                  rows={msg.type === 'text' ? 4 : 2}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all outline-none bg-white"
                />
              </div>
            ))}

            <button onClick={() => setMessages([...messages, { type: 'text', text: '' }])}
              className="w-full py-3 border-2 border-dashed border-green-300 text-green-600 rounded-xl font-bold hover:bg-green-50 hover:border-green-400 transition-all flex justify-center items-center gap-2 group">
              <span className="text-2xl group-hover:rotate-90 transition-transform duration-300">+</span> เพิ่มกล่องข้อความถัดไป
            </button>

            {/* Result banner */}
            {result && (
              <div className={`p-4 rounded-xl border text-sm font-medium ${result.ok ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`} style={{ animation: 'fadeSlideUp 0.3s ease-out' }}>
                {result.ok ? (
                  <p>✅ ส่งบอร์ดแคสสำเร็จ! ({result.success}/{result.total} คน){result.failed > 0 && ` — ล้มเหลว ${result.failed} คน`}</p>
                ) : (
                  <p>❌ เกิดข้อผิดพลาด: {result.error}</p>
                )}
              </div>
            )}

            {/* Send button */}
            <button onClick={handleSend}
              disabled={sending || customerCount === 0 || messages.filter(m => m.text.trim() || m.media_url).length === 0}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-lg font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-green-500/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2">
              {sending ? (
                <><span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span> กำลังส่ง...</>
              ) : (
                <>🚀 ส่งบอร์ดแคสไปยัง {customerCount} คน</>
              )}
            </button>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-4" style={{ animation: 'fadeSlideUp 0.4s ease-out' }}>
          {loadingHistory ? (
            <div className="text-center py-16 text-gray-400 animate-pulse text-lg">กำลังโหลดประวัติ...</div>
          ) : history.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="text-5xl mb-4" style={{ animation: 'bounce 2s infinite' }}>📭</div>
              <p className="text-lg font-bold text-gray-800">ยังไม่เคยส่งบอร์ดแคส</p>
              <p className="text-sm text-gray-500 mt-1">เริ่มส่งข้อความแรกเพื่อสื่อสารกับลูกค้าของคุณ</p>
            </div>
          ) : (
            history.map((h, idx) => (
              <div key={h.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all duration-300" style={{ animation: `fadeSlideUp ${0.2 + idx * 0.05}s ease-out` }}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${h.status === 'completed' ? 'bg-green-100 text-green-700' : h.status === 'partial' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {h.status === 'completed' ? '✅ สำเร็จ' : h.status === 'partial' ? '⚠️ บางส่วน' : '❌ ล้มเหลว'}
                    </span>
                    <span className="text-xs text-gray-400">{h.target_type === 'active' ? '👤 ลูกค้าที่ใช้งาน' : h.target_type === 'all' ? '👥 ทั้งหมด' : '🎯 เลือกเอง'}</span>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(h.created_at).toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="flex items-center gap-4 text-sm mb-3">
                  <span className="text-gray-600">📨 <span className="font-semibold">{h.total_recipients}</span> คน</span>
                  <span className="text-green-600">✅ <span className="font-semibold">{h.success_count}</span></span>
                  {h.fail_count > 0 && <span className="text-red-500">❌ <span className="font-semibold">{h.fail_count}</span></span>}
                </div>

                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {h.messages?.map((msg: any, mi: number) => (
                    <div key={mi} className="bg-gray-50 rounded-lg p-2.5 text-sm text-gray-700 flex items-start gap-2">
                      <span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">{mi + 1}</span>
                      <div className="flex-1">
                        {msg.type !== 'text' && <span className="text-xs font-semibold text-blue-600 mr-1">{msg.type === 'photo' ? '🖼️' : '🎥'}</span>}
                        <span className="line-clamp-2">{msg.text || <span className="text-gray-400 italic">(ไม่มีข้อความ)</span>}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes fadeSlideDown { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes wiggle { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
