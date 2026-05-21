export type ChatType = 'group' | 'supergroup' | 'channel' | 'forum'

export interface ChatGroup {
  id: number
  chatId: string
  title: string
  type: ChatType
  username?: string
  memberCount: number
  isAdmin: boolean
  linkedChannelId?: number
  description?: string
  inviteLink: string
  features: {
    slowMode: number // seconds, 0 = off
    autoDelete: number // seconds, 0 = off
    protectedContent: boolean
    hiddenMembers: boolean
    forumEnabled: boolean
    paidPosts: boolean
  }
  topics?: { id: number; name: string; icon: string; messageCount: number }[]
  welcomeMessage?: { enabled: boolean; text: string; buttonText?: string; buttonUrl?: string }
  stats: { messagesPerDay: number; activeMembers: number; newMembersThisWeek: number }
}

export const mockGroups: ChatGroup[] = [
  {
    id: 1,
    chatId: '-1001234567890',
    title: 'Tuga Shop ลูกค้า VIP',
    type: 'supergroup',
    username: 'tuga_vip',
    memberCount: 2845,
    isAdmin: true,
    linkedChannelId: 3,
    description: 'กลุ่ม VIP สำหรับลูกค้าประจำ รับข้อมูลโปรโมชันก่อนใคร',
    inviteLink: 'https://t.me/+abc123xyz',
    features: {
      slowMode: 10,
      autoDelete: 0,
      protectedContent: false,
      hiddenMembers: false,
      forumEnabled: false,
      paidPosts: false,
    },
    welcomeMessage: {
      enabled: true,
      text: 'ยินดีต้อนรับสู่กลุ่ม VIP ค่ะ 🎉 ทักบอตเพื่อรับสิทธิพิเศษ',
      buttonText: 'แชทกับบอท',
      buttonUrl: 'https://t.me/tugabot?start=vip',
    },
    stats: { messagesPerDay: 487, activeMembers: 312, newMembersThisWeek: 28 },
  },
  {
    id: 2,
    chatId: '-1002345678901',
    title: 'ฝ่ายซัพพอร์ตลูกค้า',
    type: 'forum',
    memberCount: 156,
    isAdmin: true,
    description: 'กระทู้แยกตามประเภทปัญหา',
    inviteLink: 'https://t.me/+def456uvw',
    features: {
      slowMode: 0,
      autoDelete: 86400,
      protectedContent: true,
      hiddenMembers: true,
      forumEnabled: true,
      paidPosts: false,
    },
    topics: [
      { id: 1, name: 'ปัญหาออเดอร์', icon: '📦', messageCount: 234 },
      { id: 2, name: 'ปัญหาชำระเงิน', icon: '💳', messageCount: 89 },
      { id: 3, name: 'สอบถามสินค้า', icon: '🛍️', messageCount: 412 },
      { id: 4, name: 'รีวิว / Feedback', icon: '⭐', messageCount: 67 },
    ],
    welcomeMessage: { enabled: false, text: '' },
    stats: { messagesPerDay: 124, activeMembers: 48, newMembersThisWeek: 5 },
  },
  {
    id: 3,
    chatId: '-1003456789012',
    title: 'Tuga Shop Channel',
    type: 'channel',
    username: 'tuga_shop',
    memberCount: 12450,
    isAdmin: true,
    description: 'แชนเนลหลัก ประกาศโปรโมชัน',
    inviteLink: 'https://t.me/tuga_shop',
    features: {
      slowMode: 0,
      autoDelete: 0,
      protectedContent: true,
      hiddenMembers: false,
      forumEnabled: false,
      paidPosts: true,
    },
    welcomeMessage: { enabled: false, text: '' },
    stats: { messagesPerDay: 8, activeMembers: 3200, newMembersThisWeek: 184 },
  },
  {
    id: 4,
    chatId: '-1004567890123',
    title: 'พ่อค้าแม่ค้าตลาดนัด',
    type: 'group',
    memberCount: 42,
    isAdmin: false,
    description: 'กลุ่มเล็กสำหรับผู้ขาย',
    inviteLink: 'https://t.me/+ghi789rst',
    features: {
      slowMode: 0,
      autoDelete: 0,
      protectedContent: false,
      hiddenMembers: false,
      forumEnabled: false,
      paidPosts: false,
    },
    welcomeMessage: { enabled: false, text: '' },
    stats: { messagesPerDay: 23, activeMembers: 15, newMembersThisWeek: 2 },
  },
]

export function getGroupById(id: number): ChatGroup | undefined {
  return mockGroups.find(g => g.id === id)
}

export const chatTypeLabels: Record<ChatType, string> = {
  group: 'กลุ่ม',
  supergroup: 'Supergroup',
  channel: 'แชนเนล',
  forum: 'Forum',
}

export const chatTypeColors: Record<ChatType, string> = {
  group: 'bg-blue-100 text-blue-700',
  supergroup: 'bg-indigo-100 text-indigo-700',
  channel: 'bg-purple-100 text-purple-700',
  forum: 'bg-pink-100 text-pink-700',
}

export function formatDuration(seconds: number): string {
  if (seconds === 0) return 'ปิด'
  if (seconds < 60) return `${seconds} วินาที`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} นาที`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ชั่วโมง`
  return `${Math.floor(seconds / 86400)} วัน`
}
