'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { chatTypeLabels, chatTypeColors, type ChatType } from '@/lib/groups-data'

interface TelegramGroup {
  id: number
  bot_id: string
  title: string
  type: string
  username: string | null
  member_count: number
  description: string | null
  invite_link: string | null
  is_admin: boolean
  is_forum: boolean
  status: string
  created_at: string
}

const filterTabs: { key: 'all' | ChatType; label: string }[] = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'group', label: 'กลุ่ม' },
  { key: 'supergroup', label: 'Supergroup' },
  { key: 'forum', label: 'Forum' },
  { key: 'channel', label: 'แชนเนล' },
]

export default function BotGroupsPage() {
  const params = useParams()
  const botId = params.id as string
  const [filter, setFilter] = useState<'all' | ChatType>('all')
  const [search, setSearch] = useState('')
  const [groups, setGroups] = useState<TelegramGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [addChatId, setAddChatId] = useState('')
  const [addLoading, setAddLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('telegram_groups')
        .select('*')
        .eq('bot_id', botId)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      if (data) setGroups(data)
      if (error) console.error('Error fetching groups:', error)
      setLoading(false)
    }
    fetchGroups()

    // Realtime subscription for group changes
    const channel = supabase
      .channel(`groups_${botId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'telegram_groups',
        filter: `bot_id=eq.${botId}`
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setGroups(prev => [payload.new as TelegramGroup, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          const updated = payload.new as TelegramGroup
          if (updated.status === 'inactive') {
            setGroups(prev => prev.filter(g => g.id !== updated.id))
          } else {
            setGroups(prev => prev.map(g => g.id === updated.id ? updated : g))
          }
        } else if (payload.eventType === 'DELETE') {
          setGroups(prev => prev.filter(g => g.id !== (payload.old as any).id))
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [botId])

  const filteredGroups = groups.filter(g => {
    const groupType = g.type as ChatType
    if (filter !== 'all' && groupType !== filter) return false
    if (search && !g.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const stats = {
    total: groups.length,
    totalMembers: groups.reduce((sum, g) => sum + (g.member_count || 0), 0),
    channels: groups.filter(g => g.type === 'channel').length,
    groups: groups.filter(g => g.type !== 'channel').length,
  }

  const handleAddGroup = async () => {
    if (!addChatId.trim()) return
    setAddLoading(true)

    try {
      // Fetch bot token
      const { data: botData } = await supabase
        .from('bots')
        .select('token, bot_id')
        .eq('id', botId)
        .single()

      if (!botData?.token) {
        alert('ไม่พบ Token ของบอท')
        setAddLoading(false)
        return
      }

      // Try to get chat info from Telegram API
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botData.token,
          method: 'getChat',
          payload: { chat_id: addChatId.trim() }
        })
      })
      const result = await res.json()

      if (result.ok && result.result) {
        const chat = result.result
        
        // Get member count
        const countRes = await fetch('/api/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: botData.token,
            method: 'getChatMemberCount',
            payload: { chat_id: addChatId.trim() }
          })
        })
        const countResult = await countRes.json()

        await supabase.from('telegram_groups').upsert({
          id: chat.id,
          bot_id: botId,
          title: chat.title || 'Untitled',
          type: chat.type === 'supergroup' && chat.is_forum ? 'forum' : chat.type,
          username: chat.username || null,
          member_count: countResult.ok ? countResult.result : 0,
          description: chat.description || null,
          invite_link: chat.invite_link || null,
          is_forum: chat.is_forum || false,
          is_admin: true,
          status: 'active',
          created_at: new Date().toISOString()
        }, { onConflict: 'id' })

        setAddChatId('')
        setShowAddModal(false)
      } else {
        alert('ไม่พบกลุ่มนี้ หรือบอทยังไม่ได้เป็นสมาชิก\n\nกรุณาเพิ่มบอทเข้ากลุ่มก่อน แล้วลองใหม่อีกครั้ง')
      }
    } catch (err) {
      console.error('Error adding group:', err)
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่')
    }

    setAddLoading(false)
  }

  const removeGroup = async (groupId: number) => {
    if (!confirm('ต้องการลบกลุ่มนี้ออกจากระบบหรือไม่?')) return
    await supabase.from('telegram_groups')
      .update({ status: 'inactive' })
      .eq('id', groupId)
    setGroups(prev => prev.filter(g => g.id !== groupId))
  }

  const refreshGroupInfo = async (group: TelegramGroup) => {
    const { data: botData } = await supabase
      .from('bots')
      .select('token')
      .eq('id', botId)
      .single()

    if (!botData?.token) return

    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botData.token,
          method: 'getChat',
          payload: { chat_id: group.id }
        })
      })
      const result = await res.json()

      const countRes = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botData.token,
          method: 'getChatMemberCount',
          payload: { chat_id: group.id }
        })
      })
      const countResult = await countRes.json()

      if (result.ok) {
        const chat = result.result
        const updated = {
          title: chat.title || group.title,
          type: chat.type === 'supergroup' && chat.is_forum ? 'forum' : chat.type,
          username: chat.username || null,
          member_count: countResult.ok ? countResult.result : group.member_count,
          description: chat.description || null,
          invite_link: chat.invite_link || null,
          is_forum: chat.is_forum || false,
        }
        await supabase.from('telegram_groups').update(updated).eq('id', group.id)
        setGroups(prev => prev.map(g => g.id === group.id ? { ...g, ...updated } : g))
      }
    } catch (err) {
      console.error('Error refreshing group:', err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">กำลังโหลดข้อมูลกลุ่ม...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">กลุ่ม & แชนเนลที่บอทดูแล</h2>
          <p className="text-sm text-gray-500 mt-1">จัดการ Group, Supergroup, Forum และ Channel ทั้งหมด</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          เพิ่มกลุ่ม
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'ทั้งหมด', value: stats.total, icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', color: 'bg-green-50 text-green-600' },
          { label: 'กลุ่ม', value: stats.groups, icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', color: 'bg-indigo-50 text-indigo-600' },
          { label: 'แชนเนล', value: stats.channels, icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z', color: 'bg-purple-50 text-purple-600' },
          { label: 'สมาชิกรวม', value: stats.totalMembers.toLocaleString(), icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', color: 'bg-orange-50 text-orange-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${stat.color}`}>
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{stat.label}</p>
                <p className="text-base sm:text-lg font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 space-y-3">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อกลุ่ม..."
            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                filter === tab.key
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Group List */}
      <div className="grid sm:grid-cols-2 gap-3">
        {filteredGroups.map((group) => {
          const groupType = (group.type || 'group') as ChatType
          return (
            <div
              key={group.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md hover:border-green-200 transition"
            >
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${chatTypeColors[groupType] || 'bg-gray-100 text-gray-700'}`}>
                  <span className="text-lg font-bold">{group.title.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{group.title}</p>
                      {group.username && <p className="text-xs text-gray-500 truncate">@{group.username}</p>}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${chatTypeColors[groupType] || 'bg-gray-100 text-gray-700'}`}>
                      {chatTypeLabels[groupType] || groupType}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {(group.member_count || 0).toLocaleString()} สมาชิก
                    </span>
                    {group.is_admin && (
                      <span className="flex items-center gap-1 text-green-600 font-medium">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        แอดมิน
                      </span>
                    )}
                  </div>
                  {group.description && (
                    <p className="text-xs text-gray-400 mt-1 truncate">{group.description}</p>
                  )}
                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => refreshGroupInfo(group)}
                      className="text-xs px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 transition flex items-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      รีเฟรช
                    </button>
                    <Link
                      href={`/bots/${botId}/groups/${group.id}`}
                      className="text-xs px-2.5 py-1 bg-green-50 border border-green-200 rounded-lg text-green-700 hover:bg-green-100 transition flex items-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      ดูข้อความ
                    </Link>
                    <button
                      onClick={() => removeGroup(group.id)}
                      className="text-xs px-2.5 py-1 bg-red-50 border border-red-200 rounded-lg text-red-600 hover:bg-red-100 transition flex items-center gap-1 ml-auto"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      ลบ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {filteredGroups.length === 0 && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="text-gray-500 font-medium">ยังไม่มีกลุ่มในระบบ</p>
          <p className="text-sm text-gray-400 mt-1">เพิ่มบอทเข้ากลุ่ม Telegram หรือนำเข้าจาก Chat ID</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
          >
            เพิ่มกลุ่มแรก
          </button>
        </div>
      )}

      {/* Add Group Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">เพิ่มกลุ่ม / แชนเนล</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Method 1: Add by invite link / Chat ID */}
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <h4 className="text-sm font-semibold text-green-800 mb-1">📌 วิธีเพิ่มกลุ่ม</h4>
                <ol className="text-xs text-green-700 space-y-1">
                  <li>1. เพิ่มบอทเข้ากลุ่ม Telegram ที่ต้องการ</li>
                  <li>2. ตั้งบอทเป็นแอดมิน (เพื่อให้อ่านข้อความได้)</li>
                  <li>3. กรอก Chat ID ของกลุ่มด้านล่าง</li>
                </ol>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Chat ID ของกลุ่ม</label>
                <input
                  type="text"
                  value={addChatId}
                  onChange={(e) => setAddChatId(e.target.value)}
                  placeholder="เช่น -1001234567890"
                  className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-400 mt-1">Chat ID ของกลุ่มจะเริ่มด้วย -100</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleAddGroup}
                  disabled={addLoading || !addChatId.trim()}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {addLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      กำลังตรวจสอบ...
                    </>
                  ) : 'เพิ่มกลุ่ม'}
                </button>
              </div>

              <div className="pt-3 border-t">
                <p className="text-xs text-gray-500 text-center">
                  💡 เมื่อเพิ่มบอทเข้ากลุ่มใน Telegram กลุ่มจะปรากฏที่นี่โดยอัตโนมัติ
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
