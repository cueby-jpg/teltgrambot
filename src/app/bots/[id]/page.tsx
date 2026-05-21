'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function BotOverviewPage() {
  const params = useParams()
  const botId = params.id as string
  const [bot, setBot] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchBot = async () => {
      const { data } = await supabase.from('bots').select('*').eq('id', botId).single()
      if (data) setBot(data)
      setLoading(false)
    }
    if (botId) fetchBot()

    // Realtime subscription
    const channel = supabase
      .channel(`bot_overview_${botId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bots', filter: `id=eq.${botId}` }, (payload) => {
        if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
          setBot(payload.new)
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [botId])

  const copyToken = () => {
    if (!bot?.token) return
    navigator.clipboard.writeText(bot.token)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-gray-200 rounded-xl"></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 bg-gray-200 rounded-xl"></div>
          <div className="h-24 bg-gray-200 rounded-xl"></div>
          <div className="h-24 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    )
  }
  
  if (!bot) return <div>ไม่พบบอท</div>

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Bot Identity Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-green-500 to-emerald-600"></div>
        <div className="px-6 pb-6 relative">
          <div className="absolute -top-12 left-6 w-24 h-24 bg-white p-1 rounded-2xl shadow-md border border-gray-100">
            <div className="w-full h-full bg-green-50 rounded-xl flex items-center justify-center">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          
          <div className="pt-14 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{bot.name}</h1>
              <p className="text-sm text-gray-500 mt-1">{bot.description || 'ไม่มีคำอธิบาย'}</p>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${bot.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                {bot.status === 'active' ? '● กำลังทำงาน' : 'หยุดการทำงาน'}
              </span>
              <span className="px-3 py-1 text-xs font-semibold rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                {bot.type === 'telegram' ? 'Telegram Bot' : bot.type}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">จำนวนลูกค้า/สมาชิก</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">-</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">ข้อความที่ส่งแล้ว</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">-</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">คำสั่งที่ถูกเรียกใช้</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">-</p>
          </div>
        </div>
      </div>

      {/* Bot Details & Token */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            ข้อมูลระบบ
          </h2>
          <dl className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2 border-b border-gray-50 pb-3">
              <dt className="text-gray-500">รหัสอ้างอิงบอท</dt>
              <dd className="col-span-2 text-gray-900 font-mono text-xs">{bot.id}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2 border-b border-gray-50 pb-3">
              <dt className="text-gray-500">วันที่สร้าง</dt>
              <dd className="col-span-2 text-gray-900">
                {new Date(bot.created_at).toLocaleDateString('th-TH', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-2 border-b border-gray-50 pb-3">
              <dt className="text-gray-500">ผู้สร้าง</dt>
              <dd className="col-span-2 text-gray-900">{bot.user_id}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            API Token
          </h2>
          <p className="text-xs text-gray-500 mb-3">Token นี้ใช้สำหรับเชื่อมต่อกับ Telegram API ห้ามเปิดเผยให้ผู้อื่นทราบ</p>
          
          <div className="relative group">
            <input 
              type="password"
              readOnly
              value={bot.token || ''}
              className="w-full pl-3 pr-20 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none"
            />
            <div className="absolute inset-y-0 right-1 flex items-center">
              <button 
                onClick={copyToken}
                className="px-3 py-1 bg-white border border-gray-200 text-gray-700 text-xs font-medium rounded-md shadow-sm hover:bg-gray-50 transition"
              >
                {copied ? 'คัดลอกแล้ว' : 'คัดลอก'}
              </button>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100 flex gap-2">
            <svg className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-[11px] text-amber-800">
              หากคุณต้องการเปลี่ยน Token สามารถทำได้ที่เมนู <strong>"ตั้งค่าบอท"</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
