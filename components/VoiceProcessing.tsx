"use client";

interface VoiceProcessingProps {
  parsedTranscript: string;
  categoryName: string;
  amount: number;
  onCancel: () => void;
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString("vi-VN") + "₫";
}

export default function VoiceProcessing({
  parsedTranscript,
  categoryName,
  amount,
  onCancel,
}: VoiceProcessingProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-md">
      {/* Background Ambient Kinetic Element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div
          className="w-[280px] h-[280px] rounded-full opacity-30"
          style={{
            background: "linear-gradient(135deg, #a3a6ff, #6063ee)",
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Central Processing Interface */}
      <div className="w-full max-w-md z-10 text-center">
        {/* Voice Processing Animation */}
        <div className="mb-12 relative inline-flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center relative">
            <span
              className="material-symbols-outlined text-4xl text-primary animate-[spin_2s_linear_infinite]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              progress_activity
            </span>
            {/* Ripple Rings (2 only) */}
            <div className="processing-ripple-1 absolute inset-0 rounded-full border border-primary/40 opacity-20" />
            <div className="processing-ripple-2 absolute inset-0 rounded-full border border-primary/20 opacity-10" />
          </div>
        </div>

        {/* Real-time Transcript */}
        <div className="mb-8 space-y-4">
          <p className="text-sm uppercase tracking-[0.05em] text-on-surface-variant">
            ĐANG GHI ÂM...
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white px-4">
            &ldquo;{parsedTranscript}&rdquo;
          </h2>
        </div>

        {/* Parsing Indicator Card */}
        <div className="bg-surface-container p-6 rounded-xl border border-white/5 backdrop-blur-sm mx-6">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#a3a6ff]" />
            <span className="text-sm font-medium text-primary">Đang xử lý...</span>
          </div>
          {/* Skeleton Parsing Steps */}
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-on-surface-variant">Phân loại</span>
              <span className="text-sm font-semibold text-white px-3 py-1 bg-surface-container-highest rounded-lg">
                {categoryName}
              </span>
            </div>
            <div className="h-[1px] bg-white/5 w-full" />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-on-surface-variant">Số tiền</span>
              <span className="text-sm font-semibold text-white">
                {formatCurrency(amount)}
              </span>
            </div>
          </div>
        </div>

        {/* Cancel Action */}
        <button
          type="button"
          onClick={onCancel}
          className="mt-12 text-on-surface-variant hover:text-white text-sm font-medium transition-colors tracking-wide flex items-center gap-2 mx-auto bg-surface-container-high/60 px-5 py-2.5 rounded-full"
        >
          <span className="material-symbols-outlined text-base">close</span>
          HỦY BỎ
        </button>
      </div>

      {/* Quick Suggestions Grid */}
      <div className="mt-16 w-full max-w-md grid grid-cols-2 gap-3 z-10 px-6">
        <div className="p-4 bg-surface-container-low rounded-xl border border-white/5">
          <p className="text-[10px] uppercase text-on-surface-variant mb-2">Gợi ý gần đây</p>
          <p className="text-sm font-medium text-white">Cà phê sáng</p>
        </div>
        <div className="p-4 bg-surface-container-low rounded-xl border border-white/5">
          <p className="text-[10px] uppercase text-on-surface-variant mb-2">Hay dùng</p>
          <p className="text-sm font-medium text-white">Đổ xăng</p>
        </div>
      </div>

      <style jsx>{`
        .processing-ripple-1 {
          animation: rippleExpand 2.4s ease-out infinite;
        }
        .processing-ripple-2 {
          animation: rippleExpand 2.4s ease-out infinite 0.8s;
        }
        @keyframes rippleExpand {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
