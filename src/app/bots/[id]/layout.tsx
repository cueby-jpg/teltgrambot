'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, usePathname, useParams } from 'next/navigation'
import Link from 'next/link'
import SlideMenu from '@/components/SlideMenu'
import { type Bot } from '@/lib/bots-data'

const tabs = [
  { key: '', label: 'ภาพรวม', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { key: 'chat', label: 'แชท', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
  { key: 'customers', label: 'ลูกค้า', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { key: 'commands', label: 'คำสั่ง', icon: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { key: 'broadcast', label: 'บอร์ดแคส', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
  { key: 'webhook', label: 'Webhook', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
  { key: 'settings', label: 'ตั้งค่าบอท', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
  { key: 'logs', label: 'บันทึก', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
]

const bottomTabs = tabs.slice(0, 4)
const menuTabs = tabs.slice(4)

export default function BotDetailLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [bot, setBot] = useState<Bot | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const supabase = createClient()
  const botId = params.id as string

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
      setLoading(false)
    }
    checkAuth()
  }, [])

  useEffect(() => {
    const fetchBot = async () => {
      const { data, error } = await supabase.from('bots').select('*').eq('id', botId).single()
      if (data) setBot(data)
    }
    if (botId) fetchBot()
  }, [botId])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const getActiveTab = () => {
    const segments = pathname.split('/')
    const last = segments[segments.length - 1]
    if (last === botId) return ''
    return last
  }

  const activeTab = getActiveTab()

  const buildHref = (key: string) => {
    return key === '' ? '/bots/' + botId : '/bots/' + botId + '/' + key
  }

  if (loading || !bot) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">กำลังโหลด...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsMenuOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:text-green-600 hover:bg-green-50"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-3">
                <Link href="/bots" className="p-1 rounded-md hover:bg-gray-100">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </Link>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{bot.name}</h1>
                <span className={`px-2 text-xs font-semibold rounded-full ${bot.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {bot.status === 'active' ? 'ใช้งานอยู่' : 'ไม่ใช้งาน'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 hidden sm:block">{user?.email}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Layout */}
      <div className="flex">
        {/* Main Sidebar (hamburger on mobile) */}
        <SlideMenu
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          onLogout={handleLogout}
          hiddenOnDesktop
          hideMainNav
          extraItems={menuTabs.map(t => ({
            key: t.key,
            label: t.label,
            icon: t.icon,
            active: activeTab === t.key,
            onClick: () => router.push(buildHref(t.key)),
          }))}
        />

        {/* Bot Detail Sidebar - Desktop */}
        <aside className={`hidden lg:block ${activeTab === 'chat' ? 'w-16' : 'w-56'} bg-white border-r min-h-[calc(100vh-65px)] flex-shrink-0 transition-all duration-300`}>
          <div className="p-4">
            <div className={`flex items-center gap-2 mb-6 ${activeTab === 'chat' ? 'justify-center' : ''}`}>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              {activeTab !== 'chat' && (
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{bot.name}</p>
                  <p className="text-xs text-gray-500">{bot.type}</p>
                </div>
              )}
            </div>
            <nav className="space-y-1">
              {tabs.map((item) => (
                <Link
                  key={item.key}
                  href={buildHref(item.key)}
                  title={item.label}
                  className={`w-full flex items-center ${activeTab === 'chat' ? 'justify-center p-2' : 'gap-3 px-3 py-2'} text-sm rounded-lg transition ${
                    activeTab === item.key
                      ? 'bg-green-50 text-green-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  {activeTab !== 'chat' && <span className="truncate">{item.label}</span>}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <main className={`flex-1 min-w-0 ${
          activeTab === 'chat'
            ? 'p-0 h-[calc(100dvh-65px)] lg:h-[calc(100vh-65px)] overflow-hidden'
            : 'px-4 sm:px-6 lg:px-8 py-6'
        }`}>
          {children}
          {/* Bottom spacer for mobile menu bar */}
          {activeTab !== 'chat' && <div className="pb-20 lg:hidden"></div>}
        </main>
      </div>

      {/* Fixed Bottom Menu Bar - Mobile */}
      {activeTab !== 'chat' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-[0_-2px_10px_rgba(0,0,0,0.08)] z-40 lg:hidden">
        <div className="flex justify-around">
          {bottomTabs.map((item) => (
            <Link
              key={item.key}
              href={buildHref(item.key)}
              className={`flex flex-col items-center gap-0.5 py-2 px-3 flex-1 transition ${
                activeTab === item.key ? 'text-green-600' : 'text-gray-400'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              <span className="text-[11px] font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
      )}
    </div>
  )
}
