'use client'

import React, { useEffect, useState } from "react";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('male');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        setEmail(user.email || '');
        setName(user.user_metadata?.full_name || '');
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm font-prompt">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-900">ข้อมูลของฉัน</h1>
        <p className="text-xs text-gray-500 mt-1">จัดการข้อมูลส่วนตัวคุณเพื่อความปลอดภัยของบัญชีผู้ใช้นี้</p>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col-reverse lg:flex-row gap-8">
        
        {/* Form Fields (Left side on desktop) */}
        <div className="flex-1 lg:pr-10 lg:border-r border-gray-100">
          <div className="space-y-6">
            
            {/* Username */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">ชื่อผู้ใช้</label>
              <div className="flex-1">
                <input 
                  type="text" 
                  disabled
                  value={user?.email ? user.email.split('@')[0] : 'กำลังโหลด...'}
                  className="w-full sm:max-w-[400px] px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-500 bg-gray-50 focus:outline-none cursor-not-allowed"
                />
              </div>
            </div>

            {/* Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">ชื่อผู้ใช้ระบบ</label>
              <div className="flex-1">
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full sm:max-w-[400px] px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
                  placeholder="กรอกชื่อของคุณ"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">อีเมล</label>
              <div className="flex-1 text-sm text-gray-800 flex items-center gap-2">
                <span className="font-medium">{email || 'กำลังโหลด...'}</span>
                <span className="text-[10px] bg-green-50 border border-green-200 text-green-700 px-2 py-0.5 rounded-full font-semibold">ยืนยันแล้ว</span>
              </div>
            </div>

            {/* Phone */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">หมายเลขโทรศัพท์</label>
              <div className="flex-1">
                <input 
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full sm:max-w-[400px] px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
                  placeholder="ยังไม่ได้ระบุ"
                />
              </div>
            </div>

            {/* Gender */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">เพศ</label>
              <div className="flex-1 flex gap-6 text-sm text-gray-800">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                  <input type="radio" name="gender" value="male" checked={gender === 'male'} onChange={() => setGender('male')} className="w-4 h-4 accent-green-600" />
                  ชาย
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                  <input type="radio" name="gender" value="female" checked={gender === 'female'} onChange={() => setGender('female')} className="w-4 h-4 accent-green-600" />
                  หญิง
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                  <input type="radio" name="gender" value="other" checked={gender === 'other'} onChange={() => setGender('other')} className="w-4 h-4 accent-green-600" />
                  อื่นๆ
                </label>
              </div>
            </div>

            {/* Birthday */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-500 sm:text-right sm:pr-6">วัน/เดือน/ปี เกิด</label>
              <div className="flex-1 flex gap-2">
                <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)} className="flex-1 sm:max-w-[120px] px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-green-500 bg-white">
                  <option value="">วัน</option>
                  {Array.from({length: 31}, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)} className="flex-1 sm:max-w-[120px] px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-green-500 bg-white">
                  <option value="">เดือน</option>
                  {['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'].map((m, i) => (
                    <option key={i} value={i+1}>{m}</option>
                  ))}
                </select>
                <select value={birthYear} onChange={(e) => setBirthYear(e.target.value)} className="flex-1 sm:max-w-[120px] px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-green-500 bg-white">
                  <option value="">ปี</option>
                  {Array.from({length: 100}, (_, i) => new Date().getFullYear() - i).map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 pt-4">
              <div className="sm:w-1/4"></div>
              <div className="flex-1">
                <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all w-full sm:w-auto shadow-sm">
                  บันทึกข้อมูล
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Avatar Section (Right side on desktop) */}
        <div className="lg:w-1/3 flex flex-col items-center justify-start pt-4 lg:pt-0 pb-8 lg:pb-0 border-b lg:border-b-0 border-gray-100">
          <div className="w-24 h-24 bg-green-50 border border-green-100 rounded-full flex items-center justify-center mb-4 text-green-600 font-bold text-3xl shadow-sm">
            {email ? email[0].toUpperCase() : <User className="w-12 h-12" />}
          </div>
          <button className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm mb-4">
            เลือกรูปภาพโปรไฟล์
          </button>
          <div className="text-[10px] text-gray-400 text-center leading-relaxed">
            <p>ขนาดไฟล์: สูงสุด 1 MB</p>
            <p>ไฟล์ที่รองรับ: .JPEG, .PNG</p>
          </div>
        </div>

      </div>
    </div>
  );
}
