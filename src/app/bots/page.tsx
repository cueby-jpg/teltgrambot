'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import SlideMenu from '@/components/SlideMenu'
import Swal from 'sweetalert2'

export default function BotsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [bots, setBots] = useState<any[]>([])
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newToken, setNewToken] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    let subscription: any;

    const checkAuthAndFetchBots = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
      
      // ดึงข้อมูลบอตของแท้จากฐานข้อมูล
      const { data: botsData, error: fetchError } = await supabase.from('bots').select('*').order('created_at', { ascending: false })
      if (fetchError) {
        console.error("Fetch Bots Error:", fetchError);
        Swal.fire('ข้อผิดพลาด', "ไม่สามารถดึงข้อมูลบอตได้: " + fetchError.message, 'error');
      }
      if (botsData) setBots(botsData)
      
      setLoading(false)

      // เปิด Realtime Listener ให้ UI อัปเดตทันทีที่มีการเปลี่ยนแปลง
      subscription = supabase
        .channel('bots_channel_' + Date.now())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bots' }, (payload) => {
          if (payload.eventType === 'INSERT') {
            setBots((prev) => [payload.new, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setBots((prev) => prev.map(bot => bot.id === payload.new.id ? payload.new : bot))
          } else if (payload.eventType === 'DELETE') {
            setBots((prev) => prev.filter(bot => bot.id !== payload.old.id))
          }
        })
        .subscribe()
    }
    
    checkAuthAndFetchBots()

    return () => {
      if (subscription) supabase.removeChannel(subscription)
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const handleAddBot = async () => {
    if (!newToken) {
      Swal.fire('คำเตือน', 'กรุณากรอก Bot Token', 'warning')
      return
    }
    
    setIsAdding(true)
    
    try {
      // 1. ตรวจสอบก่อนว่า Token ถูกต้องไหม
      const verifyRes = await fetch(`https://api.telegram.org/bot${newToken}/getMe`);
      const verifyData = await verifyRes.json();

      if (!verifyData.ok) {
        Swal.fire('ข้อผิดพลาด', '❌ Bot Token ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', 'error');
        setIsAdding(false);
        return;
      }

      // 2. บันทึกลง Supabase ก่อน เพื่อให้ได้ UUID สำหรับ Webhook URL
      const { data: insertedBot, error: insertError } = await supabase.from('bots').insert({
        token: newToken,
        bot_id: verifyData.result.id,
        username: verifyData.result.username,
        name: verifyData.result.first_name,
        status: 'active',
        type: 'CRM',
        description: 'กำลังเชื่อมต่อ...'
      }).select().single();
      
      if (insertError || !insertedBot) {
        console.error("Insert Error:", insertError);
        Swal.fire('ข้อผิดพลาด', "ไม่สามารถบันทึกบอทลง Database: " + (insertError?.message || 'Unknown error'), 'error');
        setIsAdding(false);
        return;
      }

      // 2.5 เพิ่มคำสั่ง /start เริ่มต้น
      await supabase.from('bot_commands').insert({
        bot_id: insertedBot.id,
        keyword: '/start',
        keywords: ['/start'],
        responses: [
          {
            type: 'text',
            text: 'สวัสดีค่ะ 🙏 ยินดีต้อนรับสู่บริการของเรา หากมีข้อสงสัยสอบถามได้เลยค่ะ'
          }
        ]
      });

      // 3. ตั้งค่า Webhook โดยใช้ UUID ที่ได้จาก DB เป็น bot_id parameter
      const WEBHOOK_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${insertedBot.id}`;
      
      const webhookRes = await fetch(`https://api.telegram.org/bot${newToken}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: WEBHOOK_URL,
          allowed_updates: ["message", "my_chat_member", "chat_join_request", "callback_query"]
        })
      });

      const webhookData = await webhookRes.json();

      if (webhookData.ok) {
        // 4. อัปเดตสถานะเป็น "เชื่อมต่อแล้ว"
        await supabase.from('bots').update({ description: 'เชื่อมต่อแล้ว' }).eq('id', insertedBot.id);
        
        Swal.fire('สำเร็จ', `✅ เชื่อมต่อบอต @${verifyData.result.username} และติดตั้ง Webhook สำเร็จ!`, 'success');
        setIsAddModalOpen(false);
        setNewToken('');
      } else {
        // Webhook ตั้งไม่ได้ แต่บอทถูกบันทึกแล้ว → อัปเดตสถานะ
        await supabase.from('bots').update({ description: 'Webhook ยังไม่เชื่อมต่อ' }).eq('id', insertedBot.id);
        Swal.fire('คำเตือน', `⚠️ บอทถูกบันทึกแล้ว แต่ Webhook ยังตั้งค่าไม่สำเร็จ: ${webhookData.description}\nกรุณาไปตั้งค่า Webhook ในหน้า Webhook จัดการ`, 'warning');
      }
    } catch (error) {
      console.error(error);
      Swal.fire('ข้อผิดพลาด', '❌ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ Telegram ได้', 'error');
    } finally {
      setIsAdding(false);
    }
  }

  if (loading) {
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
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">จัดการบอท Telegram</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 hidden sm:block">{user?.email}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Layout with Sidebar */}
      <div className="flex">
        <SlideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onLogout={handleLogout} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-gray-500 text-sm font-medium">บอททั้งหมด</h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">{bots.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-gray-500 text-sm font-medium">บอทที่ใช้งานอยู่</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {bots.filter(b => b.status === 'active').length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-gray-500 text-sm font-medium">บอทที่ไม่ใช้งาน</h3>
              <p className="text-3xl font-bold text-gray-400 mt-2">
                {bots.filter(b => b.status === 'inactive').length}
              </p>
            </div>
          </div>

          {/* Add Bot Button */}
          <div className="mb-6">
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
            >
              + เพิ่มบอทใหม่
            </button>
          </div>


          {/* Bots List - Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bots.map((bot) => (
              <Link
                key={bot.id}
                href={'/bots/' + bot.id}
                className="bg-white rounded-lg shadow p-5 cursor-pointer hover:shadow-md hover:border-green-300 border-2 border-transparent transition block"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${bot.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {bot.status === 'active' ? 'ใช้งานอยู่' : 'ไม่ใช้งาน'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">{bot.name}</h3>
                <p className="text-sm text-gray-500 mb-3">{bot.description || 'ไม่มีคำอธิบาย'}</p>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-1 text-xs bg-green-50 text-green-700 rounded">{bot.type || 'Bot'}</span>
                  <span className="text-xs text-gray-400">@{bot.username}</span>
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>

      {/* Add Bot Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">เพิ่มบอท Telegram ใหม่</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bot Token (จาก @BotFather)
                </label>
                <input 
                  type="text" 
                  placeholder="123456789:ABCdefGHIjklmNOPqrsTUVwxyz..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500"
                  value={newToken}
                  onChange={(e) => setNewToken(e.target.value)}
                />
                <p className="mt-2 text-xs text-gray-500">
                  ระบบจะทำการเชื่อมต่อ Webhook อัตโนมัติทันทีที่คุณกดบันทึก
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-lg transition"
                >
                  ยกเลิก
                </button>
                <button 
                  onClick={handleAddBot}
                  disabled={isAdding || !newToken}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium rounded-lg transition flex justify-center items-center"
                >
                  {isAdding ? (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : 'รันการติดตั้ง'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
