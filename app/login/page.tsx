"use client";

import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const handleLogin = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0e0e0e] text-white selection:bg-[#a3a6ff] selection:text-black">
      {/* Background Atmospheric Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-[80vw] h-[80vw] rounded-full bg-[radial-gradient(circle_at_center,rgba(163,166,255,0.08)_0%,rgba(14,14,14,0)_70%)]" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[60vw] h-[60vw] rounded-full bg-[radial-gradient(circle_at_center,rgba(163,166,255,0.08)_0%,rgba(14,14,14,0)_70%)] opacity-50" />
      </div>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-md px-8 py-12 flex flex-col items-center justify-between min-h-[707px] text-center">
        {/* Branding Section */}
        <div className="space-y-6 mt-12">
          <div className="relative inline-block">
            {/* Mic Icon */}
            <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-[#262626] border border-white/5 mx-auto mb-8 shadow-[0_32px_32px_rgba(99,102,241,0.04)]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7 text-[#a3a6ff]"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
                />
              </svg>
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tighter text-white uppercase">
              Chi Tiêu
            </h1>
            <p className="text-[#ababab] font-medium tracking-wide text-sm opacity-80 uppercase">
              Quản lý chi tiêu bằng giọng nói
            </p>
          </div>
        </div>

        {/* Waveform Visualization Card */}
        <div className="w-full max-w-[280px] h-48 relative my-8">
          <div className="absolute inset-0 bg-[#131313] rounded-xl border border-white/5 scale-95 opacity-40 translate-y-4" />
          <div className="absolute inset-0 bg-[#191919] rounded-xl border border-white/5 scale-100 flex flex-col items-center justify-center p-6 space-y-4">
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#a3a6ff]/30 to-transparent rounded-full" />
            <div className="flex items-end justify-center space-x-2 h-12">
              <div className="w-1 bg-[#6063ee]/40 rounded-full h-4" />
              <div className="w-1 bg-[#a3a6ff] rounded-full h-8" />
              <div className="w-1 bg-[#6063ee]/60 rounded-full h-12" />
              <div className="w-1 bg-[#a3a6ff]/80 rounded-full h-6" />
              <div className="w-1 bg-[#6063ee]/30 rounded-full h-10" />
            </div>
            <div className="text-[10px] text-[#ababab] font-mono uppercase tracking-[0.2em] pt-2">
              Vocal Signature Active
            </div>
          </div>
        </div>

        {/* Action Section */}
        <div className="w-full space-y-12">
          <div className="flex flex-col space-y-4 items-center">
            {/* Google Login Button */}
            <button
              onClick={handleLogin}
              className="group relative w-full flex items-center justify-center gap-3 bg-[#262626] hover:bg-[#2c2c2c] text-white px-6 py-4 rounded-xl border border-white/5 transition-all duration-300 active:scale-95 shadow-xl"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span className="font-medium tracking-tight text-sm">
                Tiếp tục với Google
              </span>
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 rounded-xl border border-[#a3a6ff]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </button>
          </div>

          {/* Footer Compliance */}
          <div className="flex flex-col space-y-6">
            <p className="text-[10px] text-[#ababab]/60 max-w-[240px] mx-auto leading-relaxed">
              Bằng cách tiếp tục, bạn đồng ý với Điều khoản dịch vụ và Chính
              sách bảo mật của chúng tôi.
            </p>
            <div className="flex justify-center items-center space-x-4">
              <div className="h-[1px] w-8 bg-white/10" />
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#ababab] font-bold">
                V1.0.4
              </span>
              <div className="h-[1px] w-8 bg-white/10" />
            </div>
          </div>
        </div>
      </main>

      {/* Decorative Visual Artifacts */}
      <div className="fixed top-12 left-12 opacity-20 hidden md:block">
        <div className="text-[10px] font-mono tracking-widest text-[#ababab] rotate-90 origin-top-left">
          LATENCY: 12MS / CORE.01
        </div>
      </div>
      <div className="fixed bottom-12 right-12 opacity-20 hidden md:block">
        <div className="text-[10px] font-mono tracking-widest text-[#ababab] uppercase">
          System: Encrypted
        </div>
      </div>
    </div>
  );
}
