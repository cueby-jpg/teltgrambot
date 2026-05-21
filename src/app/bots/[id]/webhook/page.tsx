'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function BotWebhookPage() {
  const params = useParams()
  const botIdParam = params.id as string
  const supabase = createClient()
  
  const [botData, setBotData] = useState<any>(null)
  const [webhookInfo, setWebhookInfo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState('')

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.from('bots').select('*').eq('id', botIdParam).single()
      if (data) {
        setBotData(data)
        setWebhookUrl(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${botIdParam}`)

        if (data.token) {
          try {
            const res = await fetch('/api/telegram', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: data.token, method: 'getWebhookInfo' })
            })
            const result = await res.json()
            if (result.ok) setWebhookInfo(result.result)
          } catch (err) {
            console.error('Error fetching webhook info', err)
          }
        }
      }
      setLoading(false)
    }
    init()
  }, [botIdParam])

  const refreshWebhookInfo = async () => {
    if (!botData?.token) return
    setProcessing(true)
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: botData.token, method: 'getWebhookInfo' })
      })
      const result = await res.json()
      if (result.ok) setWebhookInfo(result.result)
    } catch (err) {
      console.error(err)
    } finally {
      setProcessing(false)
    }
  }

  const handleSetWebhook = async () => {
    const computedWebhookUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${botIdParam}`
    if (!botData?.token) return alert('ไม่พบ Token ของบอต')
    setProcessing(true)
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botData.token,
          method: 'setWebhook',
          payload: {
            url: computedWebhookUrl,
            allowed_updates: ["message", "my_chat_member", "chat_join_request", "callback_query"]
          }
        })
      })
      const result = await res.json()
      if (result.ok) {
        alert('ตั้งค่า Webhook สำเร็จ!')
        await refreshWebhookInfo()
      } else {
        alert('เกิดข้อผิดพลาด: ' + result.description)
      }
    } catch (err) {
      alert('ไม่สามารถเชื่อมต่อ Telegram ได้')
    } finally {
      setProcessing(false)
    }
  }

  const handleDeleteWebhook = async () => {
    if (!botData?.token) return
    if (!confirm('ยืนยันที่จะลบ Webhook และกลับไปใช้แบบ Long Polling?')) return
    
    setProcessing(true)
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: botData.token, method: 'deleteWebhook' })
      })
      const result = await res.json()
      if (result.ok) {
        alert('ยกเลิก Webhook สำเร็จ!')
        await refreshWebhookInfo()
      } else {
        alert('เกิดข้อผิดพลาด: ' + result.description)
      }
    } catch (err) {
      alert('ไม่สามารถเชื่อมต่อ Telegram ได้')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <div>กำลังโหลด...</div>
  if (!botData) return <div>ไม่พบบอท</div>

  const isWebhookActive = webhookInfo?.url && webhookInfo?.url.length > 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">จัดการ Webhook</h2>
        <button 
          onClick={refreshWebhookInfo}
          disabled={processing}
          className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition disabled:opacity-50"
        >
          รีเฟรชสถานะ
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        
        {/* Status Area */}
        <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">สถานะปัจจุบัน</p>
              <div className="flex items-center gap-2">
                {isWebhookActive ? (
                  <>
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="font-semibold text-green-700">เชื่อมต่อแล้ว (Active)</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                    <span className="font-semibold text-red-700">ไม่ได้เชื่อมต่อ Webhook</span>
                  </>
                )}
              </div>
            </div>
            
            {isWebhookActive && (
              <button 
                onClick={handleDeleteWebhook}
                disabled={processing}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-medium text-sm rounded-lg transition disabled:opacity-50"
              >
                ยกเลิกการเชื่อมต่อ
              </button>
            )}
          </div>
          
          {isWebhookActive && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-1">URL ที่กำลังใช้งาน</p>
              <code className="text-sm text-gray-800 break-all">{webhookInfo.url}</code>
              
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">ข้อความที่ค้างอยู่ (Pending)</p>
                  <p className="text-sm font-medium">{webhookInfo.pending_update_count} รายการ</p>
                </div>
                {webhookInfo.last_error_message && (
                  <div>
                    <p className="text-xs text-gray-500">Error ล่าสุด</p>
                    <p className="text-sm text-red-600 line-clamp-1" title={webhookInfo.last_error_message}>
                      {webhookInfo.last_error_message}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Set Webhook Form */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">ติดตั้ง Webhook ใหม่</h3>
          <p className="text-sm text-gray-500 mb-4">
            ระบบจะส่งข้อมูลแบบ Realtime (HTTPS POST) ไปยัง URL ด้านล่างเมื่อมีข้อความหรืออีเวนต์ใหม่จากลูกค้า
          </p>
          
          <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL (ต้องเป็น HTTPS)</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              readOnly
              value={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${botIdParam}`}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-500 outline-none"
            />
            <button 
              onClick={handleSetWebhook}
              disabled={processing}
              className="px-6 py-2.5 bg-green-600 text-white font-medium rounded-lg text-sm hover:bg-green-700 transition disabled:opacity-50 disabled:bg-gray-400 whitespace-nowrap"
            >
              {processing ? 'กำลังบันทึก...' : 'บันทึก & เชื่อมต่อ (ผ่านระบบ)'}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">ทางเลือก: เปิดใช้งานผ่าน Direct Telegram API</h4>
            <p className="text-xs text-gray-500 mb-3">
              คุณสามารถคัดลอกลิงก์ด้านล่างไปวางในเบราว์เซอร์ หรือกดปุ่ม <strong>"เปิดลิงก์เพื่อ Active"</strong> เพื่อสั่งงานเซิร์ฟเวอร์ Telegram โดยตรง (เหมาะสำหรับใช้ตรวจสอบการทำงานด้วยตัวเอง)
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                readOnly
                value={`https://api.telegram.org/bot${botData?.token}/setWebhook?url=${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${botIdParam}`}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-xs bg-gray-50 text-gray-600 outline-none font-mono"
              />
              <a 
                href={`https://api.telegram.org/bot${botData?.token}/setWebhook?url=${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/telegram-webhook?bot_id=${botIdParam}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(refreshWebhookInfo, 2000)}
                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg text-sm hover:bg-blue-700 transition text-center whitespace-nowrap flex items-center justify-center gap-2"
              >
                <span>เปิดลิงก์เพื่อ Active</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
