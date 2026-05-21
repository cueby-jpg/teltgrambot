'use client';

import React from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import UserSidebar from "@/components/UserSidebar";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const showSidebar = pathname !== '/user/account/profile';

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col font-prompt">
      <Header />
      <div className={`mx-auto w-full px-4 py-6 flex flex-col md:flex-row flex-grow gap-4 ${showSidebar ? 'max-w-7xl' : 'max-w-4xl'}`}>
        {showSidebar && <UserSidebar />}
        <div className="flex-1 w-full min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}

