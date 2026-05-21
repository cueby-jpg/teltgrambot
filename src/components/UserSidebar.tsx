'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, FileText, Bell, Ticket, Coins, Edit2 } from "lucide-react";

export default function UserSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-full md:w-48 shrink-0 md:mr-6">
      {/* User Info */}
      <div className="flex items-center gap-3 py-4 border-b border-gray-200 md:border-b-0 mb-4 md:mb-0">
        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center shrink-0">
          <User className="w-6 h-6 text-gray-400" />
        </div>
        <div>
          <div className="font-semibold text-gray-800 text-sm">nlrk_f28gk</div>
          <Link href="/user/account/profile" className="text-gray-500 text-xs flex items-center gap-1 hover:text-[#ee4d2d]">
            <Edit2 className="w-3 h-3" />
            แก้ไขข้อมูลส่วนตัว
          </Link>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col gap-4 mt-6">
        {/* My Account */}
        <div>
          <Link 
            href="/user/account/profile" 
            className={`flex items-center gap-2 text-sm font-medium hover:text-[#ee4d2d] transition-colors ${pathname.includes('/user/account') ? 'text-[#ee4d2d]' : 'text-gray-700'}`}
          >
            <User className="w-4 h-4 text-blue-500" />
            บัญชีของฉัน
          </Link>
          {pathname.includes('/user/account') && (
            <div className="flex flex-col gap-2 mt-2 ml-6 text-sm text-gray-600">
              <Link href="/user/account/profile" className={pathname === '/user/account/profile' ? 'text-[#ee4d2d]' : 'hover:text-[#ee4d2d]'}>ประวัติ</Link>
              <Link href="#" className="hover:text-[#ee4d2d]">บัญชีธนาคาร&บัตร</Link>
              <Link href="#" className="hover:text-[#ee4d2d]">ที่อยู่</Link>
              <Link href="#" className="hover:text-[#ee4d2d]">เปลี่ยนรหัสผ่าน</Link>
              <Link href="#" className="hover:text-[#ee4d2d]">การตั้งค่าความเป็นส่วนตัว</Link>
              <Link href="#" className="hover:text-[#ee4d2d]">ตั้งค่าการแจ้งเตือน</Link>
            </div>
          )}
        </div>

        {/* My Purchases */}
        <Link 
          href="/user/purchase" 
          className={`flex items-center gap-2 text-sm font-medium hover:text-[#ee4d2d] transition-colors ${pathname.includes('/user/purchase') ? 'text-[#ee4d2d]' : 'text-gray-700'}`}
        >
          <FileText className="w-4 h-4 text-blue-600" />
          การซื้อของฉัน
        </Link>

        {/* Notifications */}
        <Link 
          href="#" 
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[#ee4d2d] transition-colors"
        >
          <Bell className="w-4 h-4 text-orange-500" />
          การแจ้งเตือน
        </Link>

        {/* My Vouchers */}
        <Link 
          href="#" 
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[#ee4d2d] transition-colors"
        >
          <Ticket className="w-4 h-4 text-orange-400" />
          โค้ดส่วนลดของฉัน
        </Link>

        {/* My Shopee Coins */}
        <Link 
          href="#" 
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[#ee4d2d] transition-colors"
        >
          <Coins className="w-4 h-4 text-yellow-500" />
          Shopee Coins ของฉัน
        </Link>
      </div>
    </div>
  );
}
