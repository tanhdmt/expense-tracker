"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const tabs = [
  { href: "/", label: "Trang chủ", icon: "home" },
  { href: "/history", label: "Lịch sử", icon: "history" },
  { href: "/stats", label: "Thống kê", icon: "leaderboard" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center pb-6 pt-3 px-4 bg-[#0e0e0e]/60 backdrop-blur-md z-50 border-t border-white/5">
        {tabs.map((tab) => {
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center px-4 py-1 active:scale-90 duration-200 ${
                isActive
                  ? "text-indigo-400 bg-indigo-500/10 rounded-xl"
                  : "text-[#ababab] hover:text-white transition-all"
              }`}
            >
              <span
                className="material-symbols-outlined mb-1"
                style={{
                  fontVariationSettings: isActive
                    ? "'FILL' 1, 'wght' 300"
                    : "'FILL' 0, 'wght' 300",
                }}
              >
                {tab.icon}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.05em]">
                {tab.label}
              </span>
            </Link>
          );
        })}
    </nav>
  );
}
