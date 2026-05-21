import React from "react";
import Header from "@/components/Header";
import UserSidebar from "@/components/UserSidebar";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col font-prompt">
      <Header />
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex flex-col md:flex-row flex-grow gap-4">
        <UserSidebar />
        <div className="flex-1 w-full min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}
