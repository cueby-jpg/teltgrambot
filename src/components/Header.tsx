import Link from "next/link";
import { Search, ShoppingCart, Bell, HelpCircle, Globe, ChevronDown } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-[#ee4d2d] text-white">
      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto px-4 text-[13px] flex justify-between items-center py-1">
        <div className="flex gap-4">
          <Link href="#" className="hover:text-white/80">Seller Centre</Link>
          <div className="border-r border-white/30 h-4"></div>
          <Link href="#" className="hover:text-white/80">เปิดร้านค้า</Link>
          <div className="border-r border-white/30 h-4"></div>
          <Link href="#" className="hover:text-white/80">ดาวน์โหลด</Link>
          <div className="border-r border-white/30 h-4"></div>
          <div className="flex gap-2 items-center">
            <span>ติดตามเราบน</span>
            <div className="flex gap-1">
              <span className="w-4 h-4 bg-white text-[#ee4d2d] rounded-full flex items-center justify-center text-[10px] font-bold">f</span>
              <span className="w-4 h-4 bg-white text-[#ee4d2d] rounded-full flex items-center justify-center text-[10px] font-bold">ig</span>
              <span className="w-4 h-4 bg-white text-[#ee4d2d] rounded-full flex items-center justify-center text-[10px] font-bold">L</span>
            </div>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <Link href="#" className="flex items-center gap-1 hover:text-white/80">
            <Bell className="w-4 h-4" />
            <span>การแจ้งเตือน</span>
          </Link>
          <Link href="#" className="flex items-center gap-1 hover:text-white/80">
            <HelpCircle className="w-4 h-4" />
            <span>ช่วยเหลือ</span>
          </Link>
          <button className="flex items-center gap-1 hover:text-white/80">
            <Globe className="w-4 h-4" />
            <span>ไทย</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          <div className="flex items-center gap-2 hover:text-white/80 cursor-pointer">
            <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
            </div>
            <span>nlrk_f28gk</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-8">
        <Link href="/" className="flex items-center gap-2">
          <svg className="w-10 h-10 text-white" viewBox="0 0 100 100" fill="currentColor">
            <path d="M50 0C22.4 0 0 22.4 0 50s22.4 50 50 50 50-22.4 50-50S77.6 0 50 0zm20.8 70.3c-2.3 2.1-5.6 3.4-9.3 3.8-1 .1-2.1.2-3.1.2-6.5 0-12.2-2.3-15.6-6.2-2.9-3.2-4.5-7.7-4.5-12.7 0-4.9 1.5-9.4 4.5-12.5 3.5-3.8 9.1-6 15.6-6 1 0 2.1.1 3.1.2 3.7.4 7 1.7 9.3 3.8 1.4 1.2 2.1 2.9 2.1 4.7 0 1.9-.7 3.6-2.1 4.8l-1.3 1.1c-1.3 1.2-3.4 1.4-4.8.4-1.2-.9-2.5-1.5-4.1-1.9-.6-.1-1.3-.2-2.1-.2-2.7 0-5 .9-6.4 2.5-1.1 1.3-1.8 3.1-1.8 5.1 0 2 .7 3.8 1.8 5.1 1.4 1.6 3.7 2.5 6.4 2.5.8 0 1.5-.1 2.1-.2 1.6-.4 2.9-1 4.1-1.9 1.4-.9 3.5-.7 4.8.4l1.3 1.1c1.4 1.2 2.1 2.9 2.1 4.8 0 1.8-.7 3.5-2.1 4.7z"/>
          </svg>
          <span className="text-3xl font-bold tracking-tighter">Shopee</span>
        </Link>
        <div className="flex-1 flex flex-col gap-1">
          <div className="flex w-full bg-white rounded-sm overflow-hidden h-10 shadow-sm">
            <input 
              type="text" 
              placeholder="ค้นหาสินค้าและร้านค้า" 
              className="flex-1 px-3 text-sm text-gray-800 outline-none"
            />
            <button className="bg-[#ee4d2d] w-14 flex items-center justify-center m-1 rounded-sm">
              <Search className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="flex gap-3 text-[11px] text-white/90 whitespace-nowrap overflow-x-auto no-scrollbar">
            <Link href="#" className="hover:text-white">หูฟังบลูทูธ 1 บาท</Link>
            <Link href="#" className="hover:text-white">ไอแพดเจน 7</Link>
            <Link href="#" className="hover:text-white">ตู้เสื้อผ้าพร้อมผ้าปก</Link>
            <Link href="#" className="hover:text-white">เสื้อแขนยาวของแท้ Mc</Link>
            <Link href="#" className="hover:text-white">พาวเวอร์แบงค์ 20000mah ชาร์จเร็ว</Link>
            <Link href="#" className="hover:text-white">หูฟังไร้สาย</Link>
            <Link href="#" className="hover:text-white">กางเกงขายาว</Link>
            <Link href="#" className="hover:text-white">หมวกแก๊ป</Link>
          </div>
        </div>
        <Link href="#" className="w-10 h-10 flex items-center justify-center mt-[-10px] hover:text-white/80">
          <ShoppingCart className="w-6 h-6" />
        </Link>
      </div>
    </header>
  );
}
