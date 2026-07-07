"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import VoiceListening from "@/components/VoiceListening";
import VoiceProcessing from "@/components/VoiceProcessing";
import VoiceConfirmation from "@/components/VoiceConfirmation";
import type { Category, ParsedTransaction, ParsedTransactionResponse } from "@/lib/types";
import { buildCreatedAt } from "@/lib/utils";

type VoiceState = "listening" | "processing" | "confirmation" | "error";

interface VoiceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  categories: Category[];
}

export default function VoiceOverlay({
  isOpen,
  onClose,
  onSave,
  categories,
}: VoiceOverlayProps) {
  const [state, setState] = useState<VoiceState>("listening");
  const [parsedList, setParsedList] = useState<ParsedTransaction[]>([]);
  const [transcript, setTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const {
    isRecording,
    audioLevel,
    audioBlob,
    error: recorderError,
    isSupported,
    start,
    stop,
    abort,
    reset,
  } = useVoiceRecorder();

  // Track overlay open state via ref (for async operations)
  const isOpenRef = useRef(isOpen);
  // Parse session counter — incremented on close/retry to cancel stale async work
  const parseSessionRef = useRef(0);

  // Keep isOpenRef synced
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Start recording when overlay opens
  useEffect(() => {
    if (isOpen) {
      setState("listening");
      setParsedList([]);
      setTranscript("");
      setErrorMsg(null);
      setSaving(false);
      parseSessionRef.current++;
      if (isSupported) {
        start();
      }
    } else {
      abort();
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // When audioBlob is produced (recording stopped with speech), send to server
  useEffect(() => {
    if (!audioBlob || !isOpen || state !== "listening") return;
    parseAudio(audioBlob);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioBlob]);

  // When recording stops without producing a blob and no error yet,
  // it means no speech was detected — the error is set by the hook
  useEffect(() => {
    if (recorderError && state === "listening") {
      setErrorMsg(recorderError);
      setState("error");
    }
  }, [recorderError, state]);

  const parseAudio = async (blob: Blob) => {
    const currentParseSession = ++parseSessionRef.current;
    setState("processing");

    try {
      const formData = new FormData();
      formData.append("audio", blob, `recording.${getExtension(blob.type)}`);
      formData.append(
        "categories",
        JSON.stringify(
          categories.map((c) => ({ id: c.id, name_vi: c.name_vi }))
        )
      );

      const res = await fetch("/api/voice-parse", {
        method: "POST",
        body: formData,
      });

      // Abort if overlay was closed or session changed during fetch
      if (
        !isOpenRef.current ||
        parseSessionRef.current !== currentParseSession
      )
        return;

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Lỗi server");
      }

      const data = await res.json();

      // Check again after parsing JSON
      if (
        !isOpenRef.current ||
        parseSessionRef.current !== currentParseSession
      )
        return;

      const { transcript: rawTranscript, transactions } = data as ParsedTransactionResponse;
      setTranscript(rawTranscript || "");
      
      if (transactions?.length) {
        setParsedList(transactions);
        setState("confirmation");
      } else {
        setErrorMsg("Không tìm thấy giao dịch nào.");
        setState("error");
      }
    } catch {
      if (
        !isOpenRef.current ||
        parseSessionRef.current !== currentParseSession
      )
        return;
      setErrorMsg("Không thể phân tích. Vui lòng thử lại.");
      setState("error");
    }
  };

  const handleClose = useCallback(() => {
    abort();
    reset();
    parseSessionRef.current++;
    setState("listening");
    setParsedList([]);
    setTranscript("");
    setErrorMsg(null);
    onClose();
  }, [onClose, abort, reset]);

  const handleStopRecording = useCallback(() => {
    stop();
  }, [stop]);

  const handleSave = useCallback(async () => {
    if (!parsedList.length || saving) return;

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      return;
    }

    const rows = parsedList.map((tx) => ({
      user_id: user.id,
      type: tx.type,
      amount: tx.amount,
      category_id: tx.category_id,
      note: tx.note,
      merchant: tx.merchant,
      payment_method: tx.payment_method,
      transaction_date: tx.transaction_date,
      raw_voice_text: transcript,
      ...(buildCreatedAt(tx.transaction_date, tx.transaction_time) && {
        created_at: buildCreatedAt(tx.transaction_date, tx.transaction_time),
      }),
    }));

    const { error } = await supabase.from("transactions").insert(rows);

    setSaving(false);

    if (!error) {
      onSave();
      handleClose();
    }
  }, [parsedList, saving, transcript, onSave, handleClose]);

  const handleRetry = useCallback(() => {
    abort();
    reset();
    parseSessionRef.current++;
    setState("listening");
    setParsedList([]);
    setTranscript("");
    setErrorMsg(null);
    if (isSupported) {
      start();
    }
  }, [abort, reset, start, isSupported]);

  const handleEdit = useCallback(async () => {
    if (!parsedList.length || saving) return;

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      return;
    }

    const rows = parsedList.map((tx) => ({
      user_id: user.id,
      type: tx.type,
      amount: tx.amount,
      category_id: tx.category_id,
      note: tx.note,
      merchant: tx.merchant,
      payment_method: tx.payment_method,
      transaction_date: tx.transaction_date,
      raw_voice_text: transcript,
      ...(buildCreatedAt(tx.transaction_date, tx.transaction_time) && {
        created_at: buildCreatedAt(tx.transaction_date, tx.transaction_time),
      }),
    }));

    const { data, error } = await supabase
      .from("transactions")
      .insert(rows)
      .select("id");

    setSaving(false);

    if (!error && data?.length) {
      onSave();
      handleClose();
      router.push(`/history/${data[0].id}/edit`);
    }
  }, [parsedList, saving, transcript, onSave, handleClose, router]);

  if (!isOpen) return null;

  switch (state) {
    case "listening":
      return (
        <VoiceListening
          transcript=""
          categoryName="..."
          onClose={handleClose}
          onStop={handleStopRecording}
          audioLevel={audioLevel}
          isListening={isRecording}
        />
      );
    case "processing":
      return (
        <VoiceProcessing
          parsedTranscript={transcript || "Đang xử lý audio..."}
          categoryName="Đang phân tích..."
          amount={0}
          onCancel={handleClose}
        />
      );
    case "confirmation":
      return (
        <VoiceConfirmation
          transactions={parsedList}
          categories={categories}
          transcript={transcript}
          onEdit={handleEdit}
          onSave={handleSave}
          onClose={handleClose}
          onRetry={handleRetry}
        />
      );
    case "error":
      return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-md">
          <div className="mx-6 flex flex-col items-center gap-4 rounded-2xl bg-surface-container p-6">
            <span className="material-symbols-outlined text-error text-[48px]">
              error
            </span>
            <p className="text-center text-on-surface">{errorMsg}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full bg-surface-container-high px-5 py-2.5 text-sm font-medium text-on-surface"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleRetry}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-on-primary"
              >
                Thử lại
              </button>
            </div>
          </div>
        </div>
      );
  }
}

function getExtension(mimeType: string): string {
  if (mimeType.includes("webm")) return "webm";
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("ogg")) return "ogg";
  return "webm";
}


