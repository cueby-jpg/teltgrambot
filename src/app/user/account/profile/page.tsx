import React from "react";
import { User } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="bg-white rounded shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h1 className="text-lg font-medium text-gray-800">ข้อมูลของฉัน</h1>
        <p className="text-sm text-gray-500 mt-1">จัดการข้อมูลส่วนตัวคุณเพื่อความปลอดภัยของบัญชีผู้ใช้นี้</p>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col-reverse lg:flex-row gap-8">
        
        {/* Form Fields (Left side on desktop) */}
        <div className="flex-1 lg:pr-10 lg:border-r border-gray-200">
          <div className="space-y-6">
            
            {/* Username */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">ชื่อผู้ใช้</label>
              <div className="flex-1">
                <input 
                  type="text" 
                  disabled
                  value="nlrk_f28gk"
                  className="w-full sm:max-w-[400px] px-3 py-2 border border-gray-300 rounded-sm text-sm text-gray-800 bg-gray-50 focus:outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">คุณสามารถแก้ไขชื่อผู้ใช้ได้เพียงครั้งเดียวเท่านั้น</p>
              </div>
            </div>

            {/* Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">ชื่อ</label>
              <div className="flex-1">
                <input 
                  type="text" 
                  className="w-full sm:max-w-[400px] px-3 py-2 border border-gray-300 rounded-sm text-sm text-gray-800 focus:outline-none focus:border-gray-400"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">อีเมล</label>
              <div className="flex-1 text-sm text-gray-800 flex items-center gap-2">
                <span>lk********@gmail.com</span>
                <button className="text-blue-600 underline text-sm">เปลี่ยน</button>
              </div>
            </div>

            {/* Phone */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">หมายเลขโทรศัพท์</label>
              <div className="flex-1 text-sm">
                <button className="text-blue-600 underline">เพิ่ม</button>
              </div>
            </div>

            {/* Gender */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">เพศ</label>
              <div className="flex-1 flex gap-4 text-sm text-gray-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="gender" value="male" className="w-4 h-4 accent-[#ee4d2d]" />
                  ชาย
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="gender" value="female" className="w-4 h-4 accent-[#ee4d2d]" />
                  หญิง
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="gender" value="other" className="w-4 h-4 accent-[#ee4d2d]" />
                  อื่นๆ
                </label>
              </div>
            </div>

            {/* Birthday */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <label className="sm:w-1/4 text-sm text-gray-600 sm:text-right sm:pr-4">วัน/เดือน/ปี เกิด</label>
              <div className="flex-1 flex gap-2">
                <select className="flex-1 sm:max-w-[120px] px-2 py-2 border border-gray-300 rounded-sm text-sm text-gray-800 focus:outline-none focus:border-gray-400 bg-white">
                  <option value="">วัน</option>
                  {Array.from({length: 31}, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select className="flex-1 sm:max-w-[120px] px-2 py-2 border border-gray-300 rounded-sm text-sm text-gray-800 focus:outline-none focus:border-gray-400 bg-white">
                  <option value="">เดือน</option>
                  {['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'].map((m, i) => (
                    <option key={i} value={i+1}>{m}</option>
                  ))}
                </select>
                <select className="flex-1 sm:max-w-[120px] px-2 py-2 border border-gray-300 rounded-sm text-sm text-gray-800 focus:outline-none focus:border-gray-400 bg-white">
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
                <button className="bg-[#ee4d2d] hover:bg-[#f05d40] text-white px-6 py-2 rounded-sm text-sm font-medium transition-colors w-full sm:w-auto">
                  บันทึก
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Avatar Section (Right side on desktop) */}
        <div className="lg:w-1/3 flex flex-col items-center justify-start pt-4 lg:pt-0 pb-8 lg:pb-0 border-b lg:border-b-0 border-gray-200">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
            <User className="w-12 h-12" />
          </div>
          <button className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-sm text-sm mb-4">
            เลือกรูป
          </button>
          <div className="text-xs text-gray-400 text-center leading-relaxed">
            <p>ขนาดไฟล์: สูงสุด 1 MB</p>
            <p>ไฟล์ที่รองรับ: .JPEG, .PNG</p>
          </div>
        </div>

      </div>
    </div>
  );
}
