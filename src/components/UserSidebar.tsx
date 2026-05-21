'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User, Bell, Edit2, LayoutDashboard, Bot, Settings } from "lucide-react";

export default function UserSidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  return (
    <div className="w-full md:w-64 shrink-0 md:mr-6 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm font-prompt">
      {/* User Info */}
      <div className="flex items-center gap-3 pb-5 border-b border-gray-100 mb-5">
        <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center shrink-0 border border-green-100 text-green-700 font-bold text-lg">
          {user?.email ? user.email[0].toUpperCase() : <User className="w-5 h-5 text-green-600" />}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-gray-800 text-sm truncate">{user?.email ? user.email.split('@')[0] : 'ผู้ใช้งาน CRM'}</div>
          <Link href="/user/account/profile" className="text-gray-400 text-xs flex items-center gap-1 hover:text-green-600 transition-colors">
            <Edit2 className="w-3 h-3" />
            แก้ไขข้อมูลส่วนตัว
          </Link>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col gap-1">
        {/* Dashboard */}
        <Link 
          href="/dashboard" 
          className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${pathname === '/dashboard' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50 hover:text-green-600'}`}
        >
          <LayoutDashboard className="w-4 h-4" />
          แดชบอร์ด
        </Link>

        {/* My Bots */}
        <Link 
          href="/bots" 
          className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${pathname.includes('/bots') ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50 hover:text-green-600'}`}
        >
          <Bot className="w-4 h-4" />
          บอทของฉัน
        </Link>

        {/* My Account Profile */}
        <div>
          <Link 
            href="/user/account/profile" 
            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${(pathname.includes('/user/account') || pathname.includes('/user/purchase')) ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50 hover:text-green-600'}`}
          >
            <User className="w-4 h-4" />
            บัญชีของฉัน
          </Link>
          {(pathname.includes('/user/account') || pathname.includes('/user/purchase')) && (
            <div className="flex flex-col gap-2 mt-2 ml-10 text-xs text-gray-500 pb-2">
              <Link href="/user/account/profile" className={`py-1 ${pathname === '/user/account/profile' ? 'text-green-600 font-semibold' : 'hover:text-green-600'}`}>ข้อมูลส่วนตัว</Link>
              <Link href="/user/purchase" className={`py-1 ${pathname === '/user/purchase' ? 'text-green-600 font-semibold' : 'hover:text-green-600'}`}>ประวัติการสั่งซื้อ</Link>
              <Link href="#" className="py-1 hover:text-green-600">เปลี่ยนรหัสผ่าน</Link>
              <Link href="#" className="py-1 hover:text-green-600">ตั้งค่าการแจ้งเตือน</Link>
            </div>
          )}
        </div>

        {/* Settings */}
        <Link 
          href="/settings" 
          className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${pathname === '/settings' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50 hover:text-green-600'}`}
        >
          <Settings className="w-4 h-4" />
          การตั้งค่าระบบ
        </Link>

        {/* Notifications */}
        <Link 
          href="#" 
          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-green-600 rounded-xl transition-all"
        >
          <Bell className="w-4 h-4" />
          การแจ้งเตือน
        </Link>
      </div>
    </div>
  );
}
