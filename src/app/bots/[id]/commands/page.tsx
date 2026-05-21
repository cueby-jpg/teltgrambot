'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Swal from 'sweetalert2'

interface BotCommandResponse {
  type: 'text' | 'photo' | 'video'
  text: string
  media_url?: string
}

interface BotCommand {
  id: string
  bot_id: string
  keyword: string
  keywords: string[]
  responses: any[] 
}

export default function BotCommandsPage() {
  const params = useParams()
  const botIdParam = params.id as string
  const supabase = createClient()

  const [commands, setCommands] = useState<BotCommand[]>([])
  const [loading, setLoading] = useState(true)

  const [isEditing, setIsEditing] = useState(false)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [keywordInput, setKeywordInput] = useState('')
  const [responses, setResponses] = useState<BotCommandResponse[]>([{ type: 'text', text: '' }])
  const [uploadingMedia, setUploadingMedia] = useState(false)

  useEffect(() => {
    fetchCommands()

    // Realtime subscription
    const channel = supabase
      .channel(`commands_${botIdParam}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bot_commands', filter: `bot_id=eq.${botIdParam}` }, (payload) => {
        setCommands((prev) => [...prev, payload.new as BotCommand])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bot_commands', filter: `bot_id=eq.${botIdParam}` }, (payload) => {
        setCommands((prev) => prev.map(c => c.id === (payload.new as BotCommand).id ? payload.new as BotCommand : c))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'bot_commands', filter: `bot_id=eq.${botIdParam}` }, (payload) => {
        setCommands((prev) => prev.filter(c => c.id !== (payload.old as any).id))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [botIdParam])

  const fetchCommands = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('bot_commands')
      .select('*')
      .eq('bot_id', botIdParam)
      .order('created_at', { ascending: true })
    if (data) setCommands(data)
    setLoading(false)
  }

  const handleFileUpload = async (file: File, index: number) => {
    setUploadingMedia(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${botIdParam}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('telegram_media')
      .upload(filePath, file)

    if (uploadError) {
      Swal.fire('ข้อผิดพลาด', 'Upload failed: ' + uploadError.message, 'error')
      setUploadingMedia(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('telegram_media')
      .getPublicUrl(filePath)

    const newResponses = [...responses]
    newResponses[index].media_url = publicUrl
    setResponses(newResponses)
    setUploadingMedia(false)
  }

  const addKeyword = (val: string) => {
    const trimmed = val.trim()
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed])
    }
    setKeywordInput('')
  }

  const handleKeywordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addKeyword(keywordInput)
    } else if (e.key === 'Backspace' && keywordInput === '' && keywords.length > 0) {
      setKeywords(keywords.slice(0, -1))
    }
  }

  const removeKeyword = (idx: number) => {
    setKeywords(keywords.filter((_, i) => i !== idx))
  }

  const handleSave = async () => {
    // Add any remaining input as keyword
    const allKeywords = [...keywords]
    if (keywordInput.trim() && !allKeywords.includes(keywordInput.trim())) {
      allKeywords.push(keywordInput.trim())
    }
    const validResponses = responses.filter(r => r.text.trim() || r.media_url)
    if (allKeywords.length === 0 || validResponses.length === 0) return

    const primaryKeyword = allKeywords[0]

    if (isEditing && currentId) {
      const { error } = await supabase
        .from('bot_commands')
        .update({ keyword: primaryKeyword, keywords: allKeywords, responses: validResponses })
        .eq('id', currentId)
      if (!error) {
        setCommands(commands.map(c => c.id === currentId ? { ...c, keyword: primaryKeyword, keywords: allKeywords, responses: validResponses } : c))
      } else Swal.fire('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการแก้ไขคำสั่ง', 'error')
    } else {
      const { data, error } = await supabase
        .from('bot_commands')
        .insert([{ bot_id: botIdParam, keyword: primaryKeyword, keywords: allKeywords, responses: validResponses }])
        .select().single()
      if (!error && data) setCommands([...commands, data])
      else Swal.fire('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการเพิ่มคำสั่ง', 'error')
    }
    resetForm()
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'ลบคำสั่ง?',
      text: 'คุณแน่ใจหรือไม่ที่จะลบคำสั่งนี้?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก'
    })
    if (!result.isConfirmed) return
    const { error } = await supabase.from('bot_commands').delete().eq('id', id)
    if (!error) setCommands(commands.filter(c => c.id !== id))
    else Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบคำสั่งได้', 'error')
  }

  const handleEdit = (cmd: BotCommand) => {
    setIsEditing(true)
    setCurrentId(cmd.id)
    setKeyword(cmd.keyword)
    // Restore keywords array
    if (cmd.keywords && Array.isArray(cmd.keywords) && cmd.keywords.length > 0) {
      setKeywords(cmd.keywords)
    } else {
      setKeywords(cmd.keyword ? [cmd.keyword] : [])
    }
    setKeywordInput('')
    let parsedResponses: BotCommandResponse[] = []
    if (cmd.responses && Array.isArray(cmd.responses)) {
      parsedResponses = cmd.responses.map(r => typeof r === 'string' ? { type: 'text', text: r } : r)
    }
    if (parsedResponses.length === 0) parsedResponses = [{ type: 'text', text: '' }]
    setResponses(parsedResponses)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setIsEditing(false)
    setCurrentId(null)
    setKeyword('')
    setKeywords([])
    setKeywordInput('')
    setResponses([{ type: 'text', text: '' }])
  }

  const insertHtmlTemplate = (index: number, template: string) => {
    const newResponses = [...responses]
    newResponses[index].text += template
    setResponses(newResponses)
  }

  if (loading) return (
    <div className="flex justify-center items-center py-20 animate-pulse text-green-600 font-medium text-lg">
      กำลังโหลดคำสั่ง... ✨
    </div>
  )

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-500">
        <h2 className="text-2xl font-bold text-gray-900 drop-shadow-sm flex items-center gap-2">
          <span className="text-3xl hover:rotate-12 transition-transform">🤖</span> 
          จัดการคำสั่งตอบกลับอัตโนมัติ
        </h2>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8 space-y-6 transition-all duration-300 hover:shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="flex justify-between items-center border-b pb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            {isEditing ? <><span className="text-blue-500 animate-bounce">✏️</span> แก้ไขคำสั่ง</> : <><span className="text-green-500 animate-bounce">✨</span> สร้างคำสั่งใหม่</>}
          </h3>
          {isEditing && (
            <button onClick={resetForm} className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-200 transition-colors">
              ยกเลิกการแก้ไข
            </button>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">คำสั่ง (Keywords) — <span className="font-normal text-gray-400">กด Enter หรือ , เพื่อเพิ่ม</span></label>
            <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-xl bg-gray-50/50 hover:bg-white focus-within:ring-4 focus-within:ring-green-100 focus-within:border-green-500 transition-all min-h-[48px] items-center cursor-text" onClick={() => document.getElementById('keyword-input')?.focus()}>
              {keywords.map((kw, ki) => (
                <span key={ki} className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold border border-green-200" style={{ animation: 'fadeIn 0.2s ease-out' }}>
                  {kw}
                  <button type="button" onClick={(e) => { e.stopPropagation(); removeKeyword(ki) }} className="hover:text-red-500 transition-colors ml-0.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </span>
              ))}
              <input
                id="keyword-input"
                type="text"
                placeholder={keywords.length === 0 ? 'พิมพ์คำสั่ง เช่น /start, สวัสดี, สนใจ' : 'เพิ่มคำสั่งอื่น...'}
                value={keywordInput}
                onChange={(e) => {
                  const v = e.target.value
                  if (v.includes(',')) { addKeyword(v.replace(',', '')); return }
                  setKeywordInput(v)
                }}
                onKeyDown={handleKeywordKeyDown}
                onBlur={() => { if (keywordInput.trim()) addKeyword(keywordInput) }}
                className="flex-1 min-w-[120px] outline-none bg-transparent text-sm py-1"
              />
            </div>
            {keywords.length > 0 && <p className="text-xs text-gray-400 mt-1">ลูกค้าพิมพ์คำใดคำหนึ่งก็จะได้รับการตอบกลับ</p>}
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-semibold text-gray-700">ลำดับข้อความที่จะส่งตอบกลับ (ส่งเรียงจากบนลงล่าง)</label>
            
            {responses.map((res, index) => (
              <div key={index} className="bg-gray-50 border border-gray-200 rounded-2xl p-4 sm:p-5 relative animate-in fade-in zoom-in-95 duration-300 shadow-sm hover:shadow-md transition-shadow">
                <div className="absolute -left-3 -top-3 bg-green-500 text-white w-8 h-8 flex items-center justify-center rounded-full font-bold shadow-md shadow-green-200 border-2 border-white">
                  {index + 1}
                </div>

                {responses.length > 1 && (
                  <button 
                    onClick={() => setResponses(responses.filter((_, i) => i !== index))}
                    className="absolute right-4 top-4 text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-colors"
                    title="ลบกล่องข้อความนี้"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}

                <div className="flex gap-2 mb-4 pr-10">
                  <button 
                    onClick={() => { const r = [...responses]; r[index].type = 'text'; setResponses(r); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${res.type === 'text' ? 'bg-green-100 text-green-700 border-green-200 shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}
                  >
                    📝 ข้อความ
                  </button>
                  <button 
                    onClick={() => { const r = [...responses]; r[index].type = 'photo'; setResponses(r); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${res.type === 'photo' ? 'bg-blue-100 text-blue-700 border-blue-200 shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}
                  >
                    🖼️ รูปภาพ
                  </button>
                  <button 
                    onClick={() => { const r = [...responses]; r[index].type = 'video'; setResponses(r); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${res.type === 'video' ? 'bg-purple-100 text-purple-700 border-purple-200 shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}
                  >
                    🎥 วิดีโอ
                  </button>
                </div>

                <div className="space-y-4">
                  {(res.type === 'photo' || res.type === 'video') && (
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl bg-white text-center hover:border-green-400 transition-colors relative flex items-center justify-center min-h-[100px]">
                      {res.media_url ? (
                        <div className="flex flex-col items-center gap-2 animate-in zoom-in duration-300">
                          <p className="text-sm text-green-600 font-medium">✅ อัปโหลดไฟล์พร้อมใช้งาน</p>
                          {res.type === 'photo' && <img src={res.media_url} alt="preview" className="h-24 object-cover rounded-lg shadow-sm" />}
                          <button onClick={() => { const r = [...responses]; r[index].media_url = ''; setResponses(r); }} className="text-xs text-red-500 hover:text-red-700 underline font-medium">ลบและอัปโหลดใหม่</button>
                        </div>
                      ) : (
                        <div className="w-full flex flex-col items-center justify-center">
                          <input 
                            type="file" 
                            accept={res.type === 'photo' ? "image/*" : "video/*"}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) handleFileUpload(e.target.files[0], index)
                            }}
                          />
                          <p className="text-sm font-medium text-gray-500">
                            {uploadingMedia ? 'กำลังอัปโหลด... ⏳' : `👆 คลิกเพื่อเลือก${res.type === 'photo' ? 'รูปภาพ' : 'วิดีโอ'} หรือลากไฟล์มาวาง`}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="relative">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <button onClick={() => insertHtmlTemplate(index, '<b>ตัวหนา</b>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors font-medium"><b>B</b> ตัวหนา</button>
                      <button onClick={() => insertHtmlTemplate(index, '<i>ตัวเอียง</i>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors font-medium"><i>I</i> ตัวเอียง</button>
                      <button onClick={() => insertHtmlTemplate(index, '<a href="https://example.com">ลิงก์คลิกได้</a>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors font-medium">🔗 ลิงก์</button>
                      <button onClick={() => insertHtmlTemplate(index, '<code>คัดลอกง่าย</code>')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors font-mono">Code</button>
                    </div>
                    <textarea 
                      placeholder={res.type === 'text' ? "ข้อความตอบกลับ (รองรับ HTML)" : "คำอธิบายใต้รูป/วิดีโอ (Caption)"} 
                      value={res.text}
                      onChange={(e) => {
                        const newResponses = [...responses]
                        newResponses[index].text = e.target.value
                        setResponses(newResponses)
                      }}
                      rows={res.type === 'text' ? 4 : 2}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all outline-none bg-white shadow-inner" 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <button 
            onClick={() => setResponses([...responses, { type: 'text', text: '' }])}
            className="w-full py-4 border-2 border-dashed border-green-300 text-green-600 rounded-xl font-bold hover:bg-green-50 hover:border-green-400 transition-all flex justify-center items-center gap-2 group"
          >
            <span className="text-2xl group-hover:rotate-90 group-hover:scale-125 transition-transform duration-300">+</span> เพิ่มกล่องข้อความ / รูปภาพถัดไป
          </button>

          <div className="pt-4">
            <button 
              onClick={handleSave}
              disabled={!keyword.trim() || uploadingMedia || responses.filter(r => r.text.trim() || r.media_url).length === 0}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-lg font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-green-500/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2"
            >
              {isEditing ? '💾 บันทึกการอัปเดตคำสั่ง' : '🚀 สร้างคำสั่งตอบกลับ'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 px-1">
          <span>📚</span> คำสั่งทั้งหมดของคุณ
        </h3>
        {commands.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="text-6xl mb-6 animate-bounce">👻</div>
            <p className="text-xl font-bold text-gray-800">ยังไม่มีคำสั่งตอบกลับเลย</p>
            <p className="text-md text-gray-500 mt-2">เพิ่มคำสั่งใหม่ด้านบนเพื่อสอนให้บอทของคุณฉลาดขึ้น!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {commands.map((cmd, cmdIdx) => (
              <div key={cmd.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1.5 group animate-in fade-in slide-in-from-bottom-8" style={{ animationDelay: `${cmdIdx * 50}ms`, animationFillMode: 'both' }}>
                <div className="flex justify-between items-start mb-5">
                  <div className="flex flex-wrap gap-1.5">
                    {(cmd.keywords && cmd.keywords.length > 0 ? cmd.keywords : [cmd.keyword]).map((kw: string, kwi: number) => (
                      <code key={kwi} className="text-green-700 font-bold bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg text-xs shadow-sm group-hover:bg-green-100 transition-colors">
                        {kw}
                      </code>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(cmd)} className="text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition p-2 rounded-full" title="แก้ไข">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(cmd.id)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition p-2 rounded-full" title="ลบ">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                  {cmd.responses?.map((res, idx) => {
                    const r = typeof res === 'string' ? { type: 'text', text: res, media_url: null } : res;
                    return (
                      <div key={idx} className="bg-gray-50/80 rounded-xl p-3 border border-gray-100 flex gap-3 text-sm items-start hover:bg-gray-100 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          {r.type === 'photo' && <div className="text-xs font-bold text-blue-600 mb-1 flex items-center gap-1">🖼️ รูปภาพ <span className="font-normal text-gray-400">({r.media_url ? 'มีไฟล์แนบ' : 'ไม่มีไฟล์'})</span></div>}
                          {r.type === 'video' && <div className="text-xs font-bold text-purple-600 mb-1 flex items-center gap-1">🎥 วิดีโอ <span className="font-normal text-gray-400">({r.media_url ? 'มีไฟล์แนบ' : 'ไม่มีไฟล์'})</span></div>}
                          <p className="text-gray-700 whitespace-pre-wrap line-clamp-3">{r.text || <span className="text-gray-400 italic">(ไม่มีข้อความประกอบ)</span>}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
