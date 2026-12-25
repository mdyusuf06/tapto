"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isHome = pathname === "/";

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#071324]">
      <Navbar />
      <div className={isHome ? "flex-1" : "flex-1 pt-16 sm:pt-20"}>
        {children}
      </div>
      <Footer />
    </div>
  );
}
