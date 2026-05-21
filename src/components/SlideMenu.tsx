'use client'

import { useState } from 'react'
import Link from 'next/link'

interface ExtraItem {
  key: string
  label: string
  icon: string
  active?: boolean
  onClick: () => void
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  onLogout: () => void
  hiddenOnDesktop?: boolean
  hideMainNav?: boolean
  extraItems?: ExtraItem[]
}

export default function Sidebar({ isOpen, onClose, onLogout, hiddenOnDesktop = false, hideMainNav = false, extraItems }: SidebarProps) {
  return (
    <>
      {/* Overlay - Mobile only */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
          hiddenOnDesktop ? 'lg:hidden' : 'lg:translate-x-0 lg:static lg:h-auto lg:min-h-[calc(100vh-65px)] lg:z-0'
        } ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full lg:h-auto">
          {/* Header */}
          <div className="bg-green-600 text-white p-6">
            <h2 className="text-xl font-bold">แอป Tuga</h2>
            <p className="text-sm text-green-100">เมนู</p>
          </div>

          {/* Navigation */}
          {!hideMainNav && (
            <nav className="flex-1 p-4">
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/dashboard"
                    onClick={() => onClose()}
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition"
                  >
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    แดชบอร์ด
                  </Link>
                </li>
                <li>
                  <Link
                    href="/bots"
                    onClick={() => onClose()}
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition"
                  >
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    จัดการบอท
                  </Link>
                </li>
                <li>
                  <Link
                    href="/settings"
                    onClick={() => onClose()}
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition"
                  >
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    ตั้งค่า
                  </Link>
                </li>
              </ul>
            </nav>
          )}

          {/* Extra Items (Bot Tabs) */}
          {extraItems && extraItems.length > 0 && (
            <div className="px-4 pb-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mb-2">เมนูบอท</p>
              <ul className="space-y-1">
                {extraItems.map((item) => (
                  <li key={item.key}>
                    <button
                      onClick={() => { item.onClick(); onClose() }}
                      className={`w-full flex items-center px-4 py-2.5 rounded-lg transition text-sm ${
                        item.active
                          ? 'bg-green-50 text-green-700 font-medium'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                      </svg>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer */}
          <div className="p-4 border-t">
            <button 
              onClick={onLogout}
              className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
