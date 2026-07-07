"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function TopBar({
  avatarUrl,
}: {
  avatarUrl?: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-[#0e0e0e]/60 backdrop-blur-md flex justify-between items-center px-6 h-16 shadow-[0_32px_32px_rgba(99,102,241,0.04)]">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant/20">
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-highest border border-outline-variant/20">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                person
              </span>
            </div>
          )}
          <h1 className="text-xl font-bold tracking-tighter text-white font-headline">
            Chi Tiêu
          </h1>
        </div>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors active:scale-95 duration-200"
          >
            <span className="material-symbols-outlined text-white">
              more_vert
            </span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 bg-surface-container rounded-xl shadow-2xl border border-white/10 overflow-hidden min-w-[160px] z-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-on-surface hover:bg-surface-bright transition-colors"
              >
                <span className="material-symbols-outlined text-error text-lg">logout</span>
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
    </header>
  );
}
