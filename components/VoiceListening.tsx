"use client";

interface VoiceListeningProps {
  transcript: string;
  categoryName: string;
  onClose: () => void;
  onStop?: () => void;
  audioLevel?: number; // 0-1 normalized audio level
  isListening?: boolean;
}

// Per-bar sensitivity — each bar reacts differently for a natural waveform look.
// With real audio levels from AnalyserNode, these create an organic visualizer.
const BAR_CONFIG = [
  { baseHeight: 14, sensitivity: 0.4, phase: 0 },
  { baseHeight: 30, sensitivity: 0.8, phase: 0.3 },
  { baseHeight: 44, sensitivity: 1.0, phase: 0.6 },
  { baseHeight: 22, sensitivity: 0.6, phase: 0.9 },
  { baseHeight: 38, sensitivity: 0.95, phase: 1.2 },
  { baseHeight: 30, sensitivity: 0.75, phase: 1.5 },
  { baseHeight: 22, sensitivity: 0.5, phase: 1.8 },
  { baseHeight: 14, sensitivity: 0.9, phase: 2.1 },
  { baseHeight: 44, sensitivity: 0.65, phase: 2.4 },
  { baseHeight: 30, sensitivity: 0.45, phase: 2.7 },
];

// Highlight monetary amounts in transcript using React elements (no dangerouslySetInnerHTML)
function HighlightedTranscript({ text }: { text: string }) {
  const pattern = /(\d[\d.,]*\s*(?:ngàn|nghìn|triệu|đồng|k|tr|đ))/gi;
  const parts = text.split(pattern);

  return (
    <h2 className="text-2xl font-semibold leading-relaxed tracking-tight text-white drop-shadow-sm">
      {parts.map((part, i) =>
        pattern.test(part) ? (
          <strong key={i} className="text-primary font-bold">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </h2>
  );
}

export default function VoiceListening({
  transcript,
  categoryName,
  onClose,
  onStop,
  audioLevel = 0,
  isListening = true,
}: VoiceListeningProps) {
  // Determine if transcript has actual content
  const hasTranscript = transcript.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-background/90 backdrop-blur-md">
      {/* Top controls */}
      <div className="fixed top-24 right-6 flex flex-col gap-3 z-50 opacity-80">
        {/* Language toggle */}
        <button
          type="button"
          className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-xl">language</span>
        </button>
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
      </div>

      {/* Center content */}
      <div className="flex flex-1 flex-col items-center justify-center px-8">
        {/* Live Transcript Display */}
        <div className="max-w-md text-center mb-16 space-y-4">
          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
            {isListening ? (
              <span className="voice-pulse-dot w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#a3a6ff]" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant" />
            )}
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
              {isListening ? "Đang lắng nghe" : "Đã dừng"}
            </span>
          </div>

          {/* Live transcript or recording prompt */}
          {hasTranscript ? (
            <HighlightedTranscript text={transcript} />
          ) : (
            <h2 className="text-2xl font-semibold leading-relaxed tracking-tight text-on-surface-variant">
              {isListening ? "Đang ghi âm..." : "Đã dừng"}
            </h2>
          )}

          {/* Helper text */}
          <p className="text-on-surface-variant/60 text-sm italic">
            {isListening
              ? "Hãy nói chi tiêu của bạn, ví dụ: \"ăn phở 45k\""
              : "Nhấn nút mic để nói lại"}
          </p>
        </div>

        {/* Kinetic Mic & Waveform Button */}
        <div className="relative flex flex-col items-center">
          {/* Outer Glow Orbits */}
          <div className="absolute -inset-12 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -inset-4 bg-primary/10 rounded-full blur-xl" />

          {/* Button wrapper — rings are positioned relative to this */}
          <div className="relative">
            {/* Pulsing rings — only animate when listening */}
            {isListening && (
              <>
                <div className="voice-ring-1 absolute inset-0 rounded-full border-2 border-primary/30" />
                <div className="voice-ring-2 absolute inset-0 rounded-full border-2 border-primary/20" />
              </>
            )}

            {/* Main CTA Button */}
            <button
              type="button"
              onClick={onStop}
              className="voice-mic-glow relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-[0_0_50px_rgba(163,166,255,0.3)] active:scale-90 transition-transform duration-200"
              style={{
                background: "linear-gradient(135deg, #a3a6ff, #6063ee)",
              }}
            >
              <span
                className="material-symbols-outlined text-on-primary text-4xl"
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 400" }}
              >
                {isListening ? "stop_circle" : "mic"}
              </span>
            </button>
          </div>

          {/* Waveform Visualizer — driven by real audio level from AnalyserNode */}
          <div className="mt-12 flex items-center justify-center h-16 gap-0.5">
            {BAR_CONFIG.map((bar, i) => {
              // Real audio: add per-bar phase offset for organic movement
              const phaseOffset = Math.sin(Date.now() / 200 + bar.phase) * 0.1;
              const scale = isListening
                ? Math.max(0.1, (audioLevel + phaseOffset) * bar.sensitivity * 2.0)
                : 0.08;
              return (
                <div
                  key={i}
                  className="rounded-full bg-primary"
                  style={{
                    width: "4px",
                    height: `${bar.baseHeight}px`,
                    margin: "0 2px",
                    transform: `scaleY(${Math.min(scale, 1.2)})`,
                    transition: "transform 0.06s ease-out",
                    opacity: isListening ? 0.7 + audioLevel * 0.3 : 0.3,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Context Feedback (Ghost Label) */}
      <div className="absolute bottom-32 left-0 w-full flex justify-center z-50">
        <div className="bg-surface-container-highest/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 flex items-center gap-3">
          <span className="material-symbols-outlined text-secondary text-sm">restaurant</span>
          <span className="text-xs font-medium text-white/90">
            Phân loại: <span className="font-medium">{categoryName}</span>
          </span>
        </div>
      </div>

      <style jsx>{`
        .voice-pulse-dot {
          animation: pulseDot 1.5s ease-in-out infinite;
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .voice-mic-glow {
          animation: micGlow 2s ease-in-out infinite;
        }
        @keyframes micGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(163, 166, 255, 0.3), 0 0 40px rgba(163, 166, 255, 0.1); }
          50% { box-shadow: 0 0 30px rgba(163, 166, 255, 0.5), 0 0 60px rgba(163, 166, 255, 0.2); }
        }

        .voice-ring-1 {
          animation: ringExpand 2s ease-out infinite;
        }
        .voice-ring-2 {
          animation: ringExpand 2s ease-out infinite 0.6s;
        }
        @keyframes ringExpand {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
