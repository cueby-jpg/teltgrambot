import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Left Side - Content */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-12 lg:py-0">
          <div className="max-w-2xl">
            <span className="inline-block py-1.5 px-3 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-6">
              ใหม่ล่าสุด! ระบบจัดการบอทครบวงจร 🚀
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              จัดการ <span className="text-green-600">Telegram CRM</span> ได้ง่ายกว่าที่เคย
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8">
              ควบคุมบอตหลายตัว ตอบแชทแบบเรียลไทม์ และเก็บฐานข้อมูลลูกค้าของคุณอย่างเป็นระบบ จบในแพลตฟอร์มเดียว
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/login"
                className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition text-center shadow-lg shadow-green-200"
              >
                เข้าสู่ระบบ / เริ่มต้นใช้งาน
              </Link>
              <a
                href="#features"
                className="px-8 py-4 border-2 border-green-600 text-green-600 hover:bg-green-50 font-medium rounded-lg transition text-center"
              >
                ดูฟีเจอร์ทั้งหมด
              </a>
            </div>
          </div>
        </div>

        {/* Right Side - Illustration */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-50 to-green-100 items-center justify-center px-16 relative overflow-hidden">
          {/* Abstract background shapes */}
          <div className="absolute top-20 right-20 w-64 h-64 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
          
          {/* Main Dashboard Mockup Illustration */}
          <div className="relative z-10 bg-white p-4 rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg transform rotate-2 hover:rotate-0 transition duration-500">
            <div className="flex items-center gap-2 mb-4 border-b pb-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="bg-gray-100 h-5 flex-1 rounded-md ml-4 text-[10px] text-gray-400 flex items-center px-2">Telegram CRM Panel</div>
            </div>
            <div className="flex gap-4">
              <div className="w-1/4 space-y-2">
                <div className="h-6 bg-gray-100 rounded"></div>
                <div className="h-6 bg-gray-100 rounded"></div>
                <div className="h-6 bg-green-100 rounded"></div>
                <div className="h-6 bg-gray-100 rounded"></div>
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex justify-between items-end">
                  <div className="h-8 w-1/3 bg-gray-200 rounded"></div>
                  <div className="h-4 w-1/4 bg-green-100 rounded"></div>
                </div>
                <div className="h-32 bg-gray-50 rounded-lg border border-dashed border-gray-200 flex items-center justify-center">
                  <div className="text-gray-300 text-sm">Real-time Chart</div>
                </div>
                <div className="flex gap-2">
                  <div className="h-16 flex-1 bg-gray-100 rounded"></div>
                  <div className="h-16 flex-1 bg-gray-100 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-8 lg:px-16 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              ฟีเจอร์ที่ออกแบบมาเพื่อคนทำธุรกิจ
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              ระบบถูกสร้างมาเพื่อแก้ปัญหาความวุ่นวายในการบริหารแชทบอทของ Telegram ทำให้การทำงานของคุณมีประสิทธิภาพมากที่สุด
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Multi-Bot Management</h3>
              <p className="text-gray-600 leading-relaxed">เชื่อมต่อและจัดการบอท Telegram หลายตัวพร้อมกันได้ในแดชบอร์ดเดียว ไม่ต้องสลับบัญชีให้ปวดหัว</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Real-time Live Chat</h3>
              <p className="text-gray-600 leading-relaxed">ตอบแชทลูกค้าได้ทันทีแบบ Real-time ผ่านหน้าเว็บ พร้อมระบบแจ้งเตือนเมื่อมีข้อความใหม่เข้า</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Customer Tracking</h3>
              <p className="text-gray-600 leading-relaxed">บันทึกฐานข้อมูลลูกค้าอัตโนมัติเมื่อมีการกด /start สามารถดูประวัติ รายชื่อ และจัดการสมาชิกได้ง่ายๆ</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Webhook Integration</h3>
              <p className="text-gray-600 leading-relaxed">ตั้งค่าและจัดการ Webhook URL ได้จากหน้า UI ทันที ไม่ต้องเขียนโค้ดเพื่อเปิดการเชื่อมต่อ</p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-rose-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Custom Commands</h3>
              <p className="text-gray-600 leading-relaxed">กำหนดคำสั่งของบอทและตั้งค่าข้อความตอบกลับอัตโนมัติได้อย่างรวดเร็วผ่านหน้าควบคุมส่วนกลาง</p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-gray-100">
              <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Secure API Proxy</h3>
              <p className="text-gray-600 leading-relaxed">เชื่อมต่อ Telegram API ด้วยความปลอดภัยระดับองค์กร ซ่อน Bot Token เพื่อป้องกันปัญหาการเจาะระบบ</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-8 lg:px-16 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-10 sm:p-16 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white opacity-10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                  ครบจบทุกเครื่องมือ<br/>ในที่เดียว
                </h2>
                <p className="text-green-50 text-lg mb-8 opacity-90">
                  ระบบ CRM บน Cloud ที่ทำงานเชื่อมต่อกับ Telegram อย่างแนบเนียน พร้อมให้คุณสเกลธุรกิจได้อย่างไร้ขีดจำกัด
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-green-700 font-bold rounded-lg hover:bg-gray-50 transition"
                >
                  เปิดใช้งานระบบทันที
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20 text-center">
                  <p className="text-4xl font-extrabold mb-2 text-white">99.9%</p>
                  <p className="text-green-100 text-sm">Server Uptime</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20 text-center">
                  <p className="text-4xl font-extrabold mb-2 text-white">10x</p>
                  <p className="text-green-100 text-sm">ตอบสนองรวดเร็วขึ้น</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20 text-center col-span-2">
                  <p className="text-4xl font-extrabold mb-2 text-white">∞ ทีโอที</p>
                  <p className="text-green-100 text-sm">รองรับลูกค้าไม่จำกัดจำนวน</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
