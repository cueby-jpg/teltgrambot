'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface TestResult {
  status: 'idle' | 'success' | 'error'
  message: string
  bot?: { username: string; first_name: string; can_join_groups?: boolean; can_read_all_group_messages?: boolean; supports_inline_queries?: boolean }
}

export default function BotSettingsPage() {
  const params = useParams()
  const botIdParam = params.id as string
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Form states
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [token, setToken] = useState('')
  const [tokenVerified, setTokenVerified] = useState(false)
  const [testing, setTestingToken] = useState(false)
  const [testResult, setTestResult] = useState<TestResult>({ status: 'idle', message: '' })

  const [adminChatId, setAdminChatId] = useState('')
  const [adminNotifyErrors, setAdminNotifyErrors] = useState(true)
  const [showHelp, setShowHelp] = useState(false)
  const [testingAdmin, setTestingAdmin] = useState(false)

  useEffect(() => {
    const fetchBot = async () => {
      const { data } = await supabase.from('bots').select('*').eq('id', botIdParam).single()
      if (data) {
        setName(data.name || '')
        setDescription(data.description || '')
        setToken(data.token || '')
        if (data.token) setTokenVerified(true) // assume verified if it's already in DB
        
        // If your database has an admin_chat_id column
        // setAdminChatId(data.admin_chat_id || '')
      }
      setLoading(false)
    }
    fetchBot()
  }, [botIdParam])

  if (loading) return <div>กำลังโหลด...</div>

  const isGroupId = adminChatId.startsWith('-')
  const isValidChatId = /^-?\d+$/.test(adminChatId.trim())

  const testTokenConnection = async () => {
    if (!token.trim()) {
      setTestResult({ status: 'error', message: 'กรุณากรอก Bot Token ก่อนทดสอบ' })
      return
    }
    setTestingToken(true)
    setTestResult({ status: 'idle', message: '' })
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim(), method: 'getMe' })
      })
      const data = await res.json()
      if (data.ok) {
        setTestResult({
          status: 'success',
          message: `เชื่อมต่อสำเร็จ`,
          bot: data.result,
        })
        setTokenVerified(true)
      } else {
        setTestResult({ status: 'error', message: `${data.description || 'Token ไม่ถูกต้อง'}` })
        setTokenVerified(false)
      }
    } catch {
      setTestResult({ status: 'error', message: 'เครือข่ายผิดพลาด ไม่สามารถเชื่อมต่อ Telegram API' })
      setTokenVerified(false)
    } finally {
      setTestingToken(false)
    }
  }
  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('bots')
        .update({
          name: name,
          description: description,
          token: token,
          // admin_chat_id: adminChatId, // เปิดใช้งานถ้าเพิ่ม column นี้ในฐานข้อมูลแล้ว
        })
        .eq('id', botIdParam)
        
      if (error) throw error
      alert('บันทึกการตั้งค่าสำเร็จ')
    } catch (err: any) {
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-lg font-semibold text-gray-900">ตั้งค่าบอท</h2>

      {/* Basic Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-900">ข้อมูลพื้นฐาน</h3>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">ชื่อบอท</label>
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" 
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">คำอธิบาย</label>
          <textarea 
            value={description} 
            onChange={e => setDescription(e.target.value)} 
            rows={3} 
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" 
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-gray-700">Bot Token</label>
            {tokenVerified && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-medium">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                ยืนยันแล้ว
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              value={token}
              onChange={(e) => { setToken(e.target.value); setTokenVerified(false); setTestResult({ status: 'idle', message: '' }) }}
              placeholder="123456789:ABCdef..."
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              onClick={testTokenConnection}
              disabled={testing || !token.trim()}
              className="px-3 py-2 border border-blue-600 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-50 disabled:opacity-50 transition whitespace-nowrap flex items-center gap-1.5"
            >
              {testing ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  กำลังทดสอบ
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Test Connection
                </>
              )}
            </button>
          </div>

          {/* Test Result */}
          {testResult.status === 'success' && testResult.bot && (
            <div className="mt-2 bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-green-900">เชื่อมต่อสำเร็จ</p>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{testResult.bot.first_name}</p>
                  <p className="text-xs text-green-700 font-mono">@{testResult.bot.username}</p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {testResult.bot.can_join_groups && (
                      <span className="px-1.5 py-0.5 bg-white border border-green-200 text-green-700 rounded text-[9px]">เข้ากลุ่มได้</span>
                    )}
                    {testResult.bot.can_read_all_group_messages && (
                      <span className="px-1.5 py-0.5 bg-white border border-green-200 text-green-700 rounded text-[9px]">อ่านทุกข้อความในกลุ่ม</span>
                    )}
                    {testResult.bot.supports_inline_queries && (
                      <span className="px-1.5 py-0.5 bg-white border border-green-200 text-green-700 rounded text-[9px]">Inline Queries</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          {testResult.status === 'error' && (
            <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start gap-2">
              <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-xs text-red-700">{testResult.message}</p>
            </div>
          )}

          <p className="text-[10px] text-gray-500 mt-1.5">เก็บแบบเข้ารหัสในฐานข้อมูล ห้ามแชร์กับผู้อื่น • คัดลอกจาก @BotFather</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
          {!tokenVerified && token && (
            <p className="text-[11px] text-amber-600 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              กรุณาทดสอบ Token ก่อนบันทึก
            </p>
          )}
          <button
            onClick={handleSaveSettings}
            disabled={(!tokenVerified && token.length > 0) || saving}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลพื้นฐาน'}
          </button>
        </div>
      </div>

      {/* Admin Preferences */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Admin Preferences
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">ตั้งค่าการแจ้งเตือนเมื่อระบบมีปัญหา</p>
          </div>
        </div>

        {/* Admin Chat ID */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-gray-700">
              Default Admin Chat ID
              <span className="ml-1 text-red-500">*</span>
            </label>
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="text-[10px] text-blue-600 font-medium hover:underline flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              วิธีหา Chat ID
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={adminChatId}
              onChange={(e) => setAdminChatId(e.target.value)}
              placeholder="-4741281539 หรือ 123456789"
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              onClick={() => { setTestingAdmin(true); setTimeout(() => setTestingAdmin(false), 1500) }}
              disabled={!isValidChatId || testingAdmin}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition disabled:opacity-50 whitespace-nowrap"
            >
              {testingAdmin ? 'กำลังส่ง...' : 'ทดสอบ'}
            </button>
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            {adminChatId && isValidChatId && (
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                isGroupId ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
              }`}>
                <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="4" />
                </svg>
                {isGroupId ? 'Group/Channel' : 'แชทส่วนตัว'}
              </span>
            )}
            {adminChatId && !isValidChatId && (
              <p className="text-[10px] text-red-600">รูปแบบ Chat ID ไม่ถูกต้อง (ต้องเป็นตัวเลข)</p>
            )}
            {!adminChatId && (
              <p className="text-[10px] text-gray-500">รับการแจ้งเตือน System Error, Webhook ล้มเหลว, Stars ไม่พอ ฯลฯ</p>
            )}
          </div>
        </div>

        {/* How to find Chat ID help */}
        {showHelp && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <h4 className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              วิธีค้นหา Chat ID ของแอดมิน
            </h4>
            <ol className="space-y-1.5 text-[11px] text-blue-800">
              <li className="flex gap-2">
                <span className="font-semibold flex-shrink-0">1.</span>
                <span>ทักแชทไปหาบอท (พิมพ์ <code className="bg-blue-100 px-1 rounded font-mono">/start</code>) หรือดึงบอทเข้ากลุ่มทีมงานแล้วทักทาย</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold flex-shrink-0">2.</span>
                <div className="min-w-0">
                  <p>เปิดเบราว์เซอร์ไปยัง URL (แทน &lt;TOKEN&gt; ด้วย Bot Token):</p>
                  <code className="block mt-1 bg-blue-100 px-2 py-1 rounded text-[10px] font-mono break-all">https://api.telegram.org/bot&lt;TOKEN&gt;/getUpdates</code>
                </div>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold flex-shrink-0">3.</span>
                <span>ค้นหา <code className="bg-blue-100 px-1 rounded font-mono">"chat"</code> ใน JSON และคัดลอกตัวเลขในฟิลด์ <code className="bg-blue-100 px-1 rounded font-mono">"id"</code></span>
              </li>
              <li className="flex gap-2 bg-white/60 rounded p-1.5">
                <svg className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-[10px] text-amber-700">แชทส่วนตัว = ตัวเลขบวก / กลุ่ม = ตัวเลขติดลบ (เช่น <code className="bg-amber-100 px-1 rounded font-mono">-4741281539</code>)</span>
              </li>
            </ol>
          </div>
        )}

        {/* Notify toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div>
            <p className="text-sm font-medium text-gray-900">แจ้งเตือนเมื่อเกิด Error</p>
            <p className="text-[10px] text-gray-500 mt-0.5">ส่ง alert ไปยัง Chat ID ด้านบนเมื่อระบบล่ม, webhook fail, หรือ Stars หมด</p>
          </div>
          <button
            onClick={() => setAdminNotifyErrors(!adminNotifyErrors)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition flex-shrink-0 ${
              adminNotifyErrors ? 'bg-green-600' : 'bg-gray-300'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${adminNotifyErrors ? 'translate-x-5' : 'translate-x-1'}`} />
          </button>
        </div>

        {/* Alert types preview */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-semibold text-gray-600 uppercase mb-2">การแจ้งเตือนที่จะได้รับ</p>
          <div className="grid sm:grid-cols-2 gap-1.5">
            {[
              { icon: '🚨', label: 'System Error / Crash' },
              { icon: '🔌', label: 'Webhook ล้มเหลว' },
              { icon: '⭐', label: 'Telegram Stars ใกล้หมด' },
              { icon: '📊', label: 'Broadcast เสร็จสิ้น' },
            ].map((a) => (
              <div key={a.label} className="flex items-center gap-1.5 text-[11px] text-gray-700">
                <span>{a.icon}</span>
                {a.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50"
        >
          {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5 sm:p-6">
        <h3 className="text-red-600 font-semibold text-sm mb-1">โซนอันตราย</h3>
        <p className="text-xs text-gray-600 mb-4">การลบบอทจะไม่สามารถกู้คืนได้ ข้อมูลลูกค้า กลุ่ม และประวัติทั้งหมดจะถูกลบ</p>
        <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">
          ลบบอท
        </button>
      </div>
    </div>
  )
}
