'use client'

export default function BotLogsPage() {
  const logs = [
    { time: '14:32', msg: 'ได้รับข้อความจากผู้ใช้ @user123', type: 'info' },
    { time: '14:30', msg: 'ส่งข้อความตอบกลับสำเร็จ', type: 'success' },
    { time: '14:28', msg: 'Webhook ถูกเรียกจาก Telegram', type: 'info' },
    { time: '13:15', msg: 'บอทเริ่มทำงาน', type: 'success' },
    { time: '13:00', msg: 'อัปเดตคำสั่ง /help', type: 'info' },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">บันทึกกิจกรรม</h2>
      <div className="bg-white rounded-lg shadow divide-y">
        {logs.map((log, i) => (
          <div key={i} className="p-4 flex items-start gap-3">
            <span className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${log.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`}></span>
            <div className="flex-1">
              <p className="text-sm text-gray-900">{log.msg}</p>
              <p className="text-xs text-gray-400 mt-1">วันนี้ {log.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
