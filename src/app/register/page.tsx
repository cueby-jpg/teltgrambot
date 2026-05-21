'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error
      
      router.push('/login')
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-prompt">
      {/* Auth Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <svg className="w-10 h-10 text-[#ee4d2d]" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 0C22.4 0 0 22.4 0 50s22.4 50 50 50 50-22.4 50-50S77.6 0 50 0zm20.8 70.3c-2.3 2.1-5.6 3.4-9.3 3.8-1 .1-2.1.2-3.1.2-6.5 0-12.2-2.3-15.6-6.2-2.9-3.2-4.5-7.7-4.5-12.7 0-4.9 1.5-9.4 4.5-12.5 3.5-3.8 9.1-6 15.6-6 1 0 2.1.1 3.1.2 3.7.4 7 1.7 9.3 3.8 1.4 1.2 2.1 2.9 2.1 4.7 0 1.9-.7 3.6-2.1 4.8l-1.3 1.1c-1.3 1.2-3.4 1.4-4.8.4-1.2-.9-2.5-1.5-4.1-1.9-.6-.1-1.3-.2-2.1-.2-2.7 0-5 .9-6.4 2.5-1.1 1.3-1.8 3.1-1.8 5.1 0 2 .7 3.8 1.8 5.1 1.4 1.6 3.7 2.5 6.4 2.5.8 0 1.5-.1 2.1-.2 1.6-.4 2.9-1 4.1-1.9 1.4-.9 3.5-.7 4.8.4l1.3 1.1c1.4 1.2 2.1 2.9 2.1 4.8 0 1.8-.7 3.5-2.1 4.7z"/>
              </svg>
              <span className="text-2xl font-bold text-[#ee4d2d]">Shopee</span>
            </Link>
            <span className="text-xl text-gray-800 ml-2">สมัครใหม่</span>
          </div>
          <Link href="#" className="text-sm text-[#ee4d2d] hover:text-[#d73b1f]">ต้องการความช่วยเหลือ?</Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 bg-[#ee4d2d] flex items-center justify-center lg:justify-between px-4 sm:px-8 lg:px-24 py-10 relative overflow-hidden">
        {/* Background shapes / image placeholder for desktop */}
        <div className="hidden lg:block w-1/2">
          {/* Abstract illustration to represent Shopee bg */}
          <div className="w-full max-w-[500px] h-[400px] flex items-center justify-center text-white">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full opacity-20">
              <path fill="#ffffff" d="M42.7,-73.4C55.9,-65.4,67.6,-54.6,76.5,-41.8C85.4,-29,91.5,-14.5,91.3,-0.1C91.1,14.2,84.6,28.4,75.4,40.8C66.2,53.2,54.3,63.8,40.6,71.2C26.9,78.6,11.4,82.8,-3.8,81.4C-18.9,80,-33.9,73,-47.1,64C-60.3,55,-71.7,44,-78.9,30.3C-86.1,16.6,-89.1,0.2,-85.4,-14.7C-81.7,-29.6,-71.4,-43.1,-58.5,-52.1C-45.6,-61.1,-30.1,-65.6,-16.2,-68C-2.3,-70.4,10,-70.7,21.8,-71.7C33.6,-72.7,44.9,-74.4,42.7,-73.4Z" transform="translate(100 100)" />
            </svg>
          </div>
        </div>

        {/* Register Form */}
        <div className="bg-white rounded shadow-lg p-8 w-full max-w-md z-10">
          <h2 className="text-xl text-gray-800 mb-6">สมัครใหม่</h2>

          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-[#ee4d2d] px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            <div>
              <input
                type="email"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-gray-400 text-sm"
                placeholder="อีเมล"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-gray-400 text-sm"
                placeholder="รหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-gray-400 text-sm"
                placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#ee4d2d] hover:bg-[#e04526] text-white font-medium rounded text-sm transition shadow-sm disabled:opacity-70 mt-2"
            >
              {loading ? 'กำลังสมัครสมาชิก...' : 'ถัดไป'}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-white text-gray-400">หรือ</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2 border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-600 transition">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>
              <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2 border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-600 transition">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </button>
            </div>

            <div className="text-center text-xs text-gray-500 mt-4 leading-relaxed">
              การสมัครสมาชิกหมายความว่าคุณได้อ่านและยอมรับ <br className="hidden sm:block"/> 
              <Link href="#" className="text-[#ee4d2d] hover:text-[#d73b1f]">เงื่อนไขการให้บริการ</Link> และ 
              <Link href="#" className="text-[#ee4d2d] hover:text-[#d73b1f]"> นโยบายความเป็นส่วนตัว</Link> ของเรา
            </div>

            <p className="text-center text-sm text-gray-500 mt-6 pt-2">
              มีบัญชีอยู่แล้ว?{' '}
              <Link href="/login" className="text-[#ee4d2d] font-medium hover:text-[#d73b1f]">
                เข้าสู่ระบบ
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
