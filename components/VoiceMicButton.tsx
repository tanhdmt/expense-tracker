"use client";

import { useState } from "react";
import VoiceOverlay from "@/components/VoiceOverlay";
import type { Category } from "@/lib/types";

interface VoiceMicButtonProps {
  categories: Category[];
  onTransactionAdded?: () => void;
}

export default function VoiceMicButton({
  categories,
  onTransactionAdded,
}: VoiceMicButtonProps) {
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);

  return (
    <>
      <section className="flex flex-col items-center justify-center py-8">
        <div className="relative group">
          <div className="absolute inset-0 rounded-full primary-gradient opacity-20 blur-xl group-hover:opacity-30 transition-opacity"></div>
          <button
            type="button"
            className="relative flex h-24 w-24 items-center justify-center rounded-full active:scale-90 duration-200"
            style={{
              background: "linear-gradient(135deg, #a3a6ff, #6063ee)",
              boxShadow: "0 0 32px rgba(163, 166, 255, 0.15)",
            }}
            onClick={() => setIsVoiceOpen(true)}
          >
            <span
              className="material-symbols-outlined text-white text-4xl"
              style={{ fontVariationSettings: "'FILL' 1, 'wght' 400" }}
            >
              mic
            </span>
          </button>
        </div>
        <div className="mt-8 text-center space-y-2">
          <p className="text-[10px] uppercase tracking-[0.15em] font-medium text-primary">Nhấn để nói</p>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Bạn vừa chi gì?
          </h2>
        </div>
      </section>

      <VoiceOverlay
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onSave={() => onTransactionAdded?.()}
        categories={categories}
      />
    </>
  );
}
