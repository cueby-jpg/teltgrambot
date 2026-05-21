import React from "react";
import Header from "@/components/Header";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col font-prompt">
      <Header />
      <div className="max-w-4xl mx-auto w-full px-4 py-8 flex flex-col flex-grow">
        {/* Main Content Card Area */}
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}



