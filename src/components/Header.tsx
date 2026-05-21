'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Bell, HelpCircle, LogOut, LayoutDashboard, Bot, Settings } from "lucide-react";

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="bg-white border-b border-gray-100 shadow-sm font-prompt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                <svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">Telegram CRM</span>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/dashboard" className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-green-600 rounded-lg hover:bg-green-50 transition-all font-medium">
                <LayoutDashboard className="w-4 h-4" />
                แดชบอร์ด
              </Link>
              <Link href="/bots" className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-green-600 rounded-lg hover:bg-green-50 transition-all font-medium">
                <Bot className="w-4 h-4" />
                บอทของฉัน
              </Link>
              <Link href="/settings" className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-green-600 rounded-lg hover:bg-green-50 transition-all font-medium">
                <Settings className="w-4 h-4" />
                ตั้งค่า
              </Link>
            </nav>
          </div>

          {/* User controls */}
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="การแจ้งเตือน">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="ช่วยเหลือ">
              <HelpCircle className="w-5 h-5" />
            </button>
            
            <div className="h-6 w-[1px] bg-gray-200"></div>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/user/account/profile" className="flex items-center gap-2 p-1.5 hover:bg-green-50 rounded-xl transition-all group">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-700 font-semibold text-sm">
                    {user.email ? user.email[0].toUpperCase() : 'U'}
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-green-600 transition-colors hidden sm:inline-block max-w-[120px] truncate">
                    {user.email?.split('@')[0]}
                  </span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="text-sm font-medium text-green-600 hover:text-green-700 hover:underline">
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
