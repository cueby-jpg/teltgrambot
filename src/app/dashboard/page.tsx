'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import SlideMenu from '@/components/SlideMenu'

interface BotSummary {
  id: string
  name: string
  type: string
  status: string
  created_at: string
  customerCount: number
  messageCount: number
  commandCount: number
  broadcastCount: number
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [bots, setBots] = useState<BotSummary[]>([])
  const [totals, setTotals] = useState({ bots: 0, customers: 0, messages: 0, commands: 0, broadcasts: 0 })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => { checkAuth() }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    setUser(user)
    await fetchData(user.id)
    setLoading(false)
  }

  const fetchData = async (userId: string) => {
    // Fetch all bots
    const { data: botsData } = await supabase.from('bots').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    if (!botsData || botsData.length === 0) { setBots([]); return }

    const botIds = botsData.map(b => b.id)

    // Parallel count queries
    const [custRes, msgRes, cmdRes, bcRes] = await Promise.all([
      supabase.from('telegram_customers').select('bot_id', { count: 'exact' }).in('bot_id', botIds),
      supabase.from('telegram_messages').select('bot_id', { count: 'exact' }).in('bot_id', botIds),
      supabase.from('bot_commands').select('bot_id', { count: 'exact' }).in('bot_id', botIds),
      supabase.from('broadcasts').select('bot_id', { count: 'exact' }).in('bot_id', botIds),
    ])

    // Per-bot counts
    const perBot = await Promise.all(botsData.map(async (bot) => {
      const [c, m, cmd, bc] = await Promise.all([
        supabase.from('telegram_customers').select('id', { count: 'exact', head: true }).eq('bot_id', bot.id),
        supabase.from('telegram_messages').select('id', { count: 'exact', head: true }).eq('bot_id', bot.id),
        supabase.from('bot_commands').select('id', { count: 'exact', head: true }).eq('bot_id', bot.id),
        supabase.from('broadcasts').select('id', { count: 'exact', head: true }).eq('bot_id', bot.id),
      ])
      return {
        ...bot,
        customerCount: c.count || 0,
        messageCount: m.count || 0,
        commandCount: cmd.count || 0,
        broadcastCount: bc.count || 0,
      } as BotSummary
    }))

    setBots(perBot)
    setTotals({
      bots: botsData.length,
      customers: custRes.count || 0,
      messages: msgRes.count || 0,
      commands: cmdRes.count || 0,
      broadcasts: bcRes.count || 0,
    })
  }

  // Realtime subscription: auto-refresh dashboard on any data change
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('dashboard_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bots' }, () => {
        fetchData(user.id)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'telegram_messages' }, () => {
        fetchData(user.id)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'telegram_customers' }, () => {
        fetchData(user.id)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bot_commands' }, () => {
        fetchData(user.id)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'broadcasts' }, () => {
        fetchData(user.id)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [user])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full" style={{ animation: 'spin 0.8s linear infinite' }} />
          <p className="text-gray-500 font-medium">กำลังโหลดข้อมูล...</p>
        </div>
        <style jsx>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  const statCards = [
    { label: 'บอททั้งหมด', value: totals.bots, icon: '🤖', color: 'green', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    { label: 'ลูกค้า / สมาชิก', value: totals.customers, icon: '👥', color: 'blue', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    { label: 'ข้อความทั้งหมด', value: totals.messages, icon: '💬', color: 'purple', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    { label: 'คำสั่งตอบกลับ', value: totals.commands, icon: '⚡', color: 'amber', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    { label: 'บอร์ดแคส', value: totals.broadcasts, icon: '📢', color: 'rose', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsMenuOpen(true)} className="lg:hidden p-2 rounded-md text-gray-600 hover:text-green-600 hover:bg-green-50">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">แดชบอร์ด</h1>
            </div>
            <span className="text-gray-600 hidden sm:block text-sm">{user?.email}</span>
          </div>
        </div>
      </header>

      <div className="flex">
        <SlideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onLogout={handleLogout} />

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">

          {/* Greeting */}
          <div className="flex items-center gap-3" style={{ animation: 'fadeDown 0.5s ease-out' }}>
            <span className="text-4xl" style={{ animation: 'wave 2s ease-in-out infinite' }}>👋</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">สวัสดี, {user?.email?.split('@')[0]}</h2>
              <p className="text-sm text-gray-500">นี่คือสรุปข้อมูลบอททั้งหมดของคุณ</p>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {statCards.map((s, i) => (
              <div key={s.label}
                className={`${s.bg} border ${s.border} rounded-2xl p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-default`}
                style={{ animation: `fadeUp ${0.3 + i * 0.08}s ease-out both` }}
              >
                <div className="text-2xl mb-1">{s.icon}</div>
                <p className={`text-2xl sm:text-3xl font-bold ${s.text}`}>{s.value.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Bot List */}
          <div style={{ animation: 'fadeUp 0.6s ease-out both' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span>🤖</span> รายการบอทของคุณ
              </h3>
              <Link href="/bots" className="text-sm text-green-600 hover:text-green-700 font-semibold hover:underline">
                ดูทั้งหมด →
              </Link>
            </div>

            {bots.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                <div className="text-5xl mb-4" style={{ animation: 'bounce 2s infinite' }}>🤖</div>
                <p className="text-lg font-bold text-gray-800">ยังไม่มีบอท</p>
                <p className="text-sm text-gray-500 mt-1 mb-4">สร้างบอทตัวแรกเพื่อเริ่มต้น</p>
                <Link href="/bots" className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl font-semibold text-sm hover:bg-green-700 transition-colors shadow-sm">
                  + สร้างบอทใหม่
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {bots.map((bot, idx) => (
                  <Link key={bot.id} href={`/bots/${bot.id}`}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group block"
                    style={{ animation: `fadeUp ${0.4 + idx * 0.08}s ease-out both` }}
                  >
                    {/* Bot header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 group-hover:text-green-700 transition-colors">{bot.name}</p>
                          <p className="text-xs text-gray-400">{bot.type}</p>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-semibold rounded-full ${bot.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {bot.status === 'active' ? '● ใช้งาน' : '○ ปิด'}
                      </span>
                    </div>

                    {/* Bot stats grid */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-blue-50 rounded-xl p-2.5 text-center">
                        <p className="text-lg font-bold text-blue-700">{bot.customerCount}</p>
                        <p className="text-[10px] text-blue-500 font-medium">ลูกค้า</p>
                      </div>
                      <div className="bg-purple-50 rounded-xl p-2.5 text-center">
                        <p className="text-lg font-bold text-purple-700">{bot.messageCount}</p>
                        <p className="text-[10px] text-purple-500 font-medium">ข้อความ</p>
                      </div>
                      <div className="bg-amber-50 rounded-xl p-2.5 text-center">
                        <p className="text-lg font-bold text-amber-700">{bot.commandCount}</p>
                        <p className="text-[10px] text-amber-500 font-medium">คำสั่ง</p>
                      </div>
                      <div className="bg-rose-50 rounded-xl p-2.5 text-center">
                        <p className="text-lg font-bold text-rose-700">{bot.broadcastCount}</p>
                        <p className="text-[10px] text-rose-500 font-medium">บอร์ดแคส</p>
                      </div>
                    </div>

                    {/* Created date */}
                    <p className="text-[11px] text-gray-400 mt-3 text-right">
                      สร้างเมื่อ {new Date(bot.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5" style={{ animation: 'fadeUp 0.8s ease-out both' }}>
            <h3 className="text-sm font-bold text-gray-700 mb-3">⚡ เมนูลัด</h3>
            <div className="flex flex-wrap gap-2">
              <Link href="/bots" className="px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-semibold hover:bg-green-100 transition-colors border border-green-200">🤖 จัดการบอท</Link>
              <Link href="/settings" className="px-4 py-2 bg-gray-50 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors border border-gray-200">⚙️ ตั้งค่า</Link>
            </div>
          </div>

          {/* Bottom spacer for mobile */}
          <div className="pb-8 lg:hidden"></div>
        </main>
      </div>

      <style jsx>{`
        @keyframes fadeDown { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes wave { 0% { transform: rotate(0deg); } 10% { transform: rotate(14deg); } 20% { transform: rotate(-8deg); } 30% { transform: rotate(14deg); } 40% { transform: rotate(-4deg); } 50% { transform: rotate(10deg); } 60% { transform: rotate(0deg); } 100% { transform: rotate(0deg); } }
      `}</style>
    </div>
  )
}
