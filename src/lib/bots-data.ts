export interface Bot {
  id: number
  name: string
  status: string
  token: string
  type: string
  description: string
  webhook: string
  commands: { command: string; response: string }[]
}

export const mockBots: Bot[] = [
  {
    id: 1,
    name: 'Bot ตัวช่วยลูกค้า',
    status: 'active',
    token: '7012345678:AAH...',
    type: 'Customer Service',
    description: 'บอทสำหรับตอบคำถามลูกค้าอัตโนมัติ',
    webhook: 'https://api.example.com/webhook/bot1',
    commands: [
      { command: '/start', response: 'สวัสดีค่ะ ยินดีให้บริการ' },
      { command: '/help', response: 'พิมพ์ข้อความเพื่อสอบถาม' },
      { command: '/status', response: 'ระบบทำงานปกติ' },
    ],
  },
  {
    id: 2,
    name: 'Bot แจ้งเตือน',
    status: 'active',
    token: '7098765432:BBX...',
    type: 'Notification',
    description: 'บอทสำหรับส่งแจ้งเตือนไปยังกลุ่ม',
    webhook: 'https://api.example.com/webhook/bot2',
    commands: [
      { command: '/subscribe', response: 'สมัครรับแจ้งเตือนแล้ว' },
      { command: '/unsubscribe', response: 'ยกเลิกการแจ้งเตือนแล้ว' },
    ],
  },
  {
    id: 3,
    name: 'Bot ติดตามยอดขาย',
    status: 'inactive',
    token: '7055556666:CCZ...',
    type: 'Sales Tracking',
    description: 'บอทสำหรับรายงานยอดขายรายวัน',
    webhook: 'https://api.example.com/webhook/bot3',
    commands: [
      { command: '/today', response: 'สรุปยอดขายวันนี้' },
      { command: '/weekly', response: 'สรุปยอดขายรายสัปดาห์' },
      { command: '/monthly', response: 'สรุปยอดขายรายเดือน' },
    ],
  },
]

export function getBotById(id: number): Bot | undefined {
  return mockBots.find(b => b.id === id)
}
