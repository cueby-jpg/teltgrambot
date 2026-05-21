'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Customer {
  id: string
  bot_id: string
  telegram_id: string
  first_name: string
  last_name: string | null
  username: string | null
  status: string
  created_at: string
}

export default function CustomersPage() {
  const params = useParams()
  const botId = params.id as string
  const supabase = createClient()
  
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data, error } = await supabase
          .from('telegram_customers')
          .select('*')
          .eq('bot_id', botId)
          .order('created_at', { ascending: false })

        if (error) throw error
        setCustomers(data || [])
      } catch (err: any) {
        if (err.code === '42P01' || err.code === 'PGRST116') {
          setError('ยังไม่ได้สร้างตาราง telegram_customers ในฐานข้อมูล (โปรดรัน SQL ในหน้าแรก)')
        } else if (err.code === 'PGRST200' && err.message?.includes('bot_id')) {
          setError('ตาราง telegram_customers ขาดคอลัมน์ bot_id โปรดรันคำสั่ง SQL: ALTER TABLE telegram_customers ADD COLUMN bot_id UUID REFERENCES bots(id);')
        } else {
          setError(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล (Error ' + err.code + ')')
        }
      } finally {
        setLoading(false)
      }
    }

    if (botId) fetchCustomers()

    // Realtime subscription
    const channel = supabase
      .channel(`customers_${botId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'telegram_customers', filter: `bot_id=eq.${botId}` }, (payload) => {
        setCustomers((prev) => [payload.new as Customer, ...prev])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'telegram_customers', filter: `bot_id=eq.${botId}` }, (payload) => {
        setCustomers((prev) => prev.map(c => c.id === (payload.new as Customer).id ? payload.new as Customer : c))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'telegram_customers', filter: `bot_id=eq.${botId}` }, (payload) => {
        setCustomers((prev) => prev.filter(c => c.id !== (payload.old as any).id))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [botId])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">รายชื่อลูกค้า / สมาชิก</h2>
        <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
          รวม {customers.length} คน
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div className="text-sm text-red-800">
            <p className="font-semibold mb-1">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && customers.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">ยังไม่มีลูกค้า</h3>
          <p className="text-sm text-gray-500">รอให้ลูกค้าพิมพ์ /start เพื่อเริ่มใช้งานบอท</p>
        </div>
      )}

      {!loading && !error && customers.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ลูกค้า</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telegram ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">สถานะ</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">วันที่เข้าร่วม</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-green-700 font-medium text-sm">
                            {customer.first_name?.charAt(0) || '?'}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {customer.first_name} {customer.last_name}
                          </div>
                          {customer.username && (
                            <div className="text-sm text-gray-500">@{customer.username}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      {customer.telegram_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        customer.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {customer.status === 'active' ? 'กำลังใช้งาน' : 'บล็อคบอท'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(customer.created_at).toLocaleString('th-TH', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
