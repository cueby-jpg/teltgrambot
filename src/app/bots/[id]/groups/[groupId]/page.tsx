'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getGroupById, chatTypeLabels, chatTypeColors, formatDuration, type ChatGroup } from '@/lib/groups-data'

type SectionKey = 'overview' | 'topics' | 'welcome' | 'permissions' | 'marketing' | 'miniapps'

const sections: { key: SectionKey; label: string; icon: string }[] = [
  { key: 'overview', label: 'ภาพรวม', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { key: 'topics', label: 'กระทู้ (Topics)', icon: 'M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z' },
  { key: 'welcome', label: 'ต้อนรับสมาชิก', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' },
  { key: 'permissions', label: 'สิทธิ์ & ความปลอดภัย', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
  { key: 'marketing', label: 'การตลาด', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
  { key: 'miniapps', label: 'Mini Apps', icon: 'M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z' },
]

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition flex-shrink-0 ${
        checked ? 'bg-green-600' : 'bg-gray-300'
      }`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${checked ? 'translate-x-5' : 'translate-x-1'}`} />
    </button>
  )
}

export default function GroupDetailPage() {
  const params = useParams()
  const router = useRouter()
  const botId = params.id as string
  const groupId = Number(params.groupId)
  const [group, setGroup] = useState<ChatGroup | null>(null)
  const [activeSection, setActiveSection] = useState<SectionKey>('overview')

  useEffect(() => {
    const g = getGroupById(groupId)
    if (!g) {
      router.push(`/bots/${botId}/groups`)
      return
    }
    setGroup(g)
  }, [groupId, botId, router])

  if (!group) return null

  const updateFeature = <K extends keyof ChatGroup['features']>(key: K, value: ChatGroup['features'][K]) => {
    setGroup({ ...group, features: { ...group.features, [key]: value } })
  }

  return (
    <div className="space-y-4">
      {/* Back */}
      <Link href={`/bots/${botId}/groups`} className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-green-600 transition">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        กลับไปยังรายการกลุ่ม
      </Link>

      {/* Group Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${chatTypeColors[group.type]}`}>
            <span className="text-xl sm:text-2xl font-bold">{group.title.charAt(0)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{group.title}</h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${chatTypeColors[group.type]}`}>
                {chatTypeLabels[group.type]}
              </span>
            </div>
            {group.username && <p className="text-xs text-gray-500 mt-0.5">@{group.username}</p>}
            <p className="text-xs text-gray-400 font-mono mt-0.5">{group.chatId}</p>
            {group.description && <p className="text-sm text-gray-600 mt-2">{group.description}</p>}
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div>
                <p className="text-[10px] text-gray-500 uppercase">สมาชิก</p>
                <p className="text-sm font-semibold text-gray-900">{group.memberCount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase">ข้อความ/วัน</p>
                <p className="text-sm font-semibold text-gray-900">{group.stats.messagesPerDay}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase">สมาชิกใหม่</p>
                <p className="text-sm font-semibold text-green-600">+{group.stats.newMembersThisWeek}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1 overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {sections.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                activeSection === s.key ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.icon} />
              </svg>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section Content */}
      {activeSection === 'overview' && <OverviewSection group={group} botId={botId} />}
      {activeSection === 'topics' && <TopicsSection group={group} />}
      {activeSection === 'welcome' && <WelcomeSection group={group} setGroup={setGroup} botId={botId} />}
      {activeSection === 'permissions' && <PermissionsSection group={group} updateFeature={updateFeature} />}
      {activeSection === 'marketing' && <MarketingSection group={group} />}
      {activeSection === 'miniapps' && <MiniAppsSection group={group} />}
    </div>
  )
}

function OverviewSection({ group, botId }: { group: ChatGroup; botId: string }) {
  return (
    <div className="space-y-3">
      {/* Invite Link */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">ลิงก์เชิญ</h3>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={group.inviteLink}
            readOnly
            className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono"
          />
          <button className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition" title="แสดง QR Code">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Linked Channel */}
      {group.linkedChannelId && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <div className="min-w-0">
              <p className="text-sm font-medium text-purple-900">เชื่อมต่อกับแชนเนล</p>
              <p className="text-xs text-purple-700 mt-0.5">โพสต์จากแชนเนลจะแสดงในกลุ่มนี้ ลูกเพจสามารถคอมเมนต์ได้</p>
              <Link href={`/bots/${botId}/groups/${group.linkedChannelId}`} className="text-xs text-purple-700 font-medium underline mt-1 inline-block">
                ดูแชนเนลที่เชื่อมต่อ →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <p className="text-xs text-gray-500">สมาชิกที่ใช้งาน</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{group.stats.activeMembers}</p>
          <p className="text-[10px] text-gray-400 mt-1">จากทั้งหมด {group.memberCount.toLocaleString()} คน</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <p className="text-xs text-gray-500">วิดีโอแชท</p>
          <p className="text-sm font-semibold text-gray-900 mt-1">ยังไม่เริ่ม</p>
          <button className="text-xs text-green-600 font-medium mt-1 hover:underline">+ ตั้งเวลานัดหมาย</button>
        </div>
      </div>
    </div>
  )
}

function TopicsSection({ group }: { group: ChatGroup }) {
  if (group.type !== 'forum') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
        <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
        <p className="text-sm text-gray-500 mb-2">กลุ่มนี้ยังไม่ได้เปิดโหมด Forum</p>
        <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition">
          เปิดโหมด Forum
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-600">{group.topics?.length || 0} กระทู้</p>
        <button className="text-sm text-green-600 font-medium hover:underline">+ สร้างกระทู้ใหม่</button>
      </div>
      {group.topics?.map((topic) => (
        <div key={topic.id} className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-xl">{topic.icon}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">{topic.name}</p>
            <p className="text-xs text-gray-500">{topic.messageCount} ข้อความ</p>
          </div>
          <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  )
}

function WelcomeSection({ group, setGroup, botId }: { group: ChatGroup; setGroup: (g: ChatGroup) => void; botId: string }) {
  const welcome = group.welcomeMessage || { enabled: false, text: '' }

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">ข้อความต้อนรับสมาชิกใหม่</h3>
            <p className="text-xs text-gray-500 mt-0.5">บอทจะส่งข้อความเมื่อมีคนเข้ากลุ่ม (event: new_chat_members)</p>
          </div>
          <Toggle
            checked={welcome.enabled}
            onChange={(v) => setGroup({ ...group, welcomeMessage: { ...welcome, enabled: v } })}
          />
        </div>
        {welcome.enabled && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-700">ข้อความ</label>
              <textarea
                value={welcome.text}
                onChange={(e) => setGroup({ ...group, welcomeMessage: { ...welcome, text: e.target.value } })}
                rows={3}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="ยินดีต้อนรับ {first_name} เข้าสู่กลุ่มของเรา!"
              />
              <p className="text-[10px] text-gray-500 mt-1">ใช้ {'{first_name}'}, {'{username}'} แทนชื่อสมาชิก</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-700">ข้อความบนปุ่ม</label>
                <input
                  type="text"
                  value={welcome.buttonText || ''}
                  onChange={(e) => setGroup({ ...group, welcomeMessage: { ...welcome, buttonText: e.target.value } })}
                  className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  placeholder="แชทกับบอท"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Deep Link (ทักบอทใน DM)</label>
                <input
                  type="text"
                  value={welcome.buttonUrl || ''}
                  onChange={(e) => setGroup({ ...group, welcomeMessage: { ...welcome, buttonUrl: e.target.value } })}
                  className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono text-[11px]"
                  placeholder={`https://t.me/bot?start=group_${group.id}`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function PermissionsSection({ group, updateFeature }: { group: ChatGroup; updateFeature: <K extends keyof ChatGroup['features']>(key: K, value: ChatGroup['features'][K]) => void }) {
  const f = group.features

  return (
    <div className="space-y-3">
      {/* Slow Mode */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">โหมดหน่วงเวลา (Slow Mode)</h3>
            <p className="text-xs text-gray-500 mt-0.5">จำกัดความถี่ในการส่งข้อความของแต่ละสมาชิก</p>
          </div>
          <span className="text-xs font-medium text-green-600">{formatDuration(f.slowMode)}</span>
        </div>
        <div className="flex gap-1.5 mt-3 overflow-x-auto">
          {[0, 10, 30, 60, 300, 900, 3600].map((s) => (
            <button
              key={s}
              onClick={() => updateFeature('slowMode', s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                f.slowMode === s ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 0 ? 'ปิด' : formatDuration(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Auto-delete */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">ลบข้อความอัตโนมัติ</h3>
            <p className="text-xs text-gray-500 mt-0.5">ข้อความจะหายไปหลังจากเวลาที่กำหนด</p>
          </div>
          <span className="text-xs font-medium text-green-600">{formatDuration(f.autoDelete)}</span>
        </div>
        <div className="flex gap-1.5 mt-3 overflow-x-auto">
          {[0, 86400, 604800, 2592000].map((s) => (
            <button
              key={s}
              onClick={() => updateFeature('autoDelete', s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                f.autoDelete === s ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 0 ? 'ปิด' : formatDuration(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {[
          { key: 'protectedContent' as const, title: 'ป้องกันการดูดข้อมูล', desc: 'ห้ามฟอร์เวิร์ดหรือบันทึกข้อความ/สื่อ', value: f.protectedContent },
          { key: 'hiddenMembers' as const, title: 'ซ่อนรายชื่อสมาชิก', desc: 'ผู้ใช้ทั่วไปจะเห็นแค่แอดมินและบอท', value: f.hiddenMembers },
          { key: 'forumEnabled' as const, title: 'เปิดโหมด Forum', desc: 'จัดการแชทแยกตามกระทู้ (Topics)', value: f.forumEnabled },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between p-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{item.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
            </div>
            <Toggle checked={item.value} onChange={(v) => updateFeature(item.key, v)} />
          </div>
        ))}
      </div>
    </div>
  )
}

function MarketingSection({ group }: { group: ChatGroup }) {
  return (
    <div className="space-y-3">
      {/* Giveaway */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-yellow-900">กิจกรรมแจกรางวัล (Giveaway)</h3>
            <p className="text-xs text-yellow-700 mt-1">สุ่มแจก Telegram Premium หรือ Stars พร้อมเงื่อนไขให้กด Join ก่อน</p>
            <button className="mt-3 px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-xs font-medium hover:bg-yellow-600 transition">
              สร้างแคมเปญใหม่
            </button>
          </div>
        </div>
      </div>

      {/* QR Code */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">QR Code เชิญเข้ากลุ่ม</h3>
        <p className="text-xs text-gray-500 mb-3">แปลงลิงก์เชิญเป็น QR Code แบบ Dynamic (เปลี่ยนลิงก์ปลายทางได้)</p>
        <div className="flex gap-3">
          <div className="w-24 h-24 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <div className="flex-1 space-y-2">
            <button className="w-full px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition">
              สร้าง QR Code
            </button>
            <button className="w-full px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-50 transition">
              ดาวน์โหลด PNG
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Posts (Channel only) */}
      {group.type === 'channel' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-900">โพสต์แนะนำ (Suggested Posts)</h3>
              <p className="text-xs text-gray-500 mt-0.5">ให้ผู้ใช้เสนอโพสต์ แอดมินอนุมัติ รองรับ Stars / TON</p>
              <div className="flex gap-2 mt-2">
                <span className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded text-[10px]">12 รออนุมัติ</span>
                <button className="text-xs text-purple-600 font-medium hover:underline">จัดการ →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dice Game */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">มินิเกมสุ่ม (Dice)</h3>
        <p className="text-xs text-gray-500 mb-3">บอทจะส่งแอนิเมชันสุ่มในกลุ่ม ใช้สร้างกิจกรรมแจกรางวัล</p>
        <div className="grid grid-cols-5 gap-2">
          {[
            { emoji: '🎲', label: 'ลูกเต๋า' },
            { emoji: '🎯', label: 'ปาลูกดอก' },
            { emoji: '🏀', label: 'บาส' },
            { emoji: '⚽', label: 'ฟุตบอล' },
            { emoji: '🎰', label: 'สล็อต' },
          ].map((d) => (
            <button key={d.emoji} className="flex flex-col items-center gap-1 p-2 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition">
              <span className="text-xl">{d.emoji}</span>
              <span className="text-[10px] text-gray-600">{d.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function MiniAppsSection({ group }: { group: ChatGroup }) {
  const apps = [
    { name: 'ไวท์บอร์ดร่วมกัน', desc: 'เขียนโน้ตพร้อมกันในกลุ่ม', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', active: true },
    { name: 'สั่งอาหารร่วม', desc: 'ระบบสั่งอาหารแบบ Group Order', icon: 'M5 13l4 4L7 21l-4-4 1-4 4 4-1 4z M19 13l-4 4 2 4 4-4-1-4-4 4 1 4z', active: false },
    { name: 'มินิเกมหลายผู้เล่น', desc: 'เกมตอบคำถาม, สุ่มรางวัล', icon: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 12l2 2 4-4', active: false },
  ]

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-500 mb-2">Mini Apps สามารถเปิดในกลุ่มผ่าน Direct Link โดยรับรู้บริบทแชท</p>
      {apps.map((app, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={app.icon} />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">{app.name}</p>
            <p className="text-xs text-gray-500">{app.desc}</p>
          </div>
          {app.active ? (
            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-medium">เปิดใช้งาน</span>
          ) : (
            <button className="text-xs text-green-600 font-medium hover:underline">เปิดใช้</button>
          )}
        </div>
      ))}
    </div>
  )
}
