'use client';

import React, { useState } from "react";
import { Search, ClipboardList } from "lucide-react";

export default function PurchasePage() {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'to_pay', label: 'รอการชำระเงิน' },
    { id: 'processing', label: 'กำลังดำเนินการ' },
    { id: 'completed', label: 'สำเร็จแล้ว' },
    { id: 'cancelled', label: 'ยกเลิก' },
  ];

  return (
    <div className="flex flex-col gap-3 font-prompt">
      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
        <div className="flex min-w-max p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[100px] text-center py-3 px-4 text-sm font-medium rounded-xl transition-all relative
                ${activeTab === tab.id 
                  ? 'text-green-600 bg-green-50/50' 
                  : 'text-gray-600 hover:text-green-600 hover:bg-gray-50/50'}`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-green-600 rounded-full"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="bg-gray-50 border border-gray-100 rounded-xl flex items-center px-4 py-2 text-gray-400 focus-within:border-green-300 focus-within:bg-white transition-all">
          <Search className="w-4 h-4 mr-3 shrink-0 text-gray-400" />
          <input 
            type="text" 
            placeholder="ค้นหาหมายเลขคำสั่งซื้อ หรือชื่อแพ็กเกจของคุณ..." 
            className="bg-transparent border-none outline-none flex-1 text-sm text-gray-700 w-full"
          />
        </div>
      </div>

      {/* Content / Empty State */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 min-h-[400px] flex flex-col items-center justify-center">
        <div className="w-24 h-24 mb-4 flex items-center justify-center relative">
          <div className="absolute inset-0 bg-green-50 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute inset-2 bg-green-100/50 rounded-full"></div>
          <ClipboardList className="w-12 h-12 text-green-600 z-10" />
        </div>
        <p className="text-gray-800 font-semibold text-lg mb-1">ยังไม่มีประวัติการสั่งซื้อ</p>
        <p className="text-gray-400 text-sm">เมื่อคุณสั่งซื้อแพ็กเกจของ Telegram CRM รายการจะแสดงขึ้นที่นี่</p>
      </div>
    </div>
  );
}

