'use client';

import React, { useState } from "react";
import { Search, ClipboardList } from "lucide-react";

export default function PurchasePage() {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'to_pay', label: 'ที่ต้องชำระ' },
    { id: 'to_ship', label: 'ที่ต้องจัดส่ง' },
    { id: 'to_receive', label: 'ที่ต้องได้รับ' },
    { id: 'completed', label: 'สำเร็จแล้ว' },
    { id: 'cancelled', label: 'ยกเลิก' },
    { id: 'return_refund', label: 'คืนเงิน/คืนสินค้า' },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Tabs */}
      <div className="bg-white rounded shadow-sm overflow-x-auto no-scrollbar">
        <div className="flex min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[100px] text-center py-4 text-sm font-medium transition-colors relative
                ${activeTab === tab.id ? 'text-[#ee4d2d]' : 'text-gray-700 hover:text-[#ee4d2d]'}`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ee4d2d]"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded shadow-sm p-4">
        <div className="bg-gray-100 rounded flex items-center px-4 py-2 text-gray-500">
          <Search className="w-4 h-4 mr-3 shrink-0" />
          <input 
            type="text" 
            placeholder="คุณสามารถค้นหาโดยใช้ชื่อผู้ขาย หมายเลขคำสั่งซื้อ หรือชื่อสินค้า" 
            className="bg-transparent border-none outline-none flex-1 text-sm text-gray-700 w-full"
          />
        </div>
      </div>

      {/* Content / Empty State */}
      <div className="bg-white rounded shadow-sm p-8 min-h-[400px] flex flex-col items-center justify-center">
        <div className="w-24 h-24 mb-4 flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gray-100 rounded-full"></div>
          <ClipboardList className="w-12 h-12 text-[#ee4d2d] z-10" />
        </div>
        <p className="text-gray-600 font-medium">ยังไม่มีการสั่งซื้อ</p>
      </div>
    </div>
  );
}
