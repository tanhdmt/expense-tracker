"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
// RMS threshold below which we consider "silence" (0–1 scale)
const SILENCE_THRESHOLD = 0.02;
// How long silence must last before auto-stop (ms) — after speech detected
const SILENCE_DURATION = 2500;
// Max recording time before auto-stop (ms)
const MAX_RECORDING_TIME = 30_000;
// Initial timeout — if no speech at all, stop (ms)
const INITIAL_SILENCE_TIMEOUT = 8000;
// Audio level update interval (ms) — drives waveform + silence detection
const LEVEL_INTERVAL = 50;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getSupportedMimeType(): string {
  const types = [
    "audio/webm;codecs=opus",
    "audio/mp4;codecs=aac",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const t of types) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }
  // Fallback — let the browser decide
  return "";
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Core refs
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const levelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // State tracking refs
  const isActiveRef = useRef(false);
  const hasSpeechRef = useRef(false);
  const silenceStartRef = useRef<number | null>(null);
  const recordingStartRef = useRef<number>(0);
  const initialTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mimeTypeRef = useRef("");
  const readyRef = useRef(true);

  const isSupported =
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined";

  // ---------------------------------------------------------------------------
  // Cleanup helpers
  // ---------------------------------------------------------------------------
  const stopLevelMonitoring = useCallback(() => {
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
      levelIntervalRef.current = null;
    }
  }, []);

  const stopAudioContext = useCallback(() => {
    if (sourceRef.current) {
      try { sourceRef.current.disconnect(); } catch { /* ignore */ }
      sourceRef.current = null;
    }
    // Suspend instead of close — preserve the AudioContext for reuse on iOS
    if (audioContextRef.current && audioContextRef.current.state === "running") {
      try { audioContextRef.current.suspend(); } catch { /* ignore */ }
    }
    analyserRef.current = null;
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const clearInitialTimeout = useCallback(() => {
    if (initialTimeoutRef.current) {
      clearTimeout(initialTimeoutRef.current);
      initialTimeoutRef.current = null;
    }
  }, []);

  const cleanupAll = useCallback(() => {
    stopLevelMonitoring();
    clearInitialTimeout();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try { recorderRef.current.stop(); } catch { /* ignore */ }
    }
    recorderRef.current = null;
    stopAudioContext();
    stopStream();
  }, [stopLevelMonitoring, clearInitialTimeout, stopAudioContext, stopStream]);

  // ---------------------------------------------------------------------------
  // Audio level + silence detection loop
  // ---------------------------------------------------------------------------
  const startLevelMonitoring = useCallback(() => {
    stopLevelMonitoring();

    const dataArray = new Uint8Array(
      analyserRef.current?.frequencyBinCount ?? 128
    );

    levelIntervalRef.current = setInterval(() => {
      if (!analyserRef.current || !isActiveRef.current) {
        setAudioLevel(0);
        return;
      }

      analyserRef.current.getByteFrequencyData(dataArray);

      // Compute RMS
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = dataArray[i] / 255;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      const normalized = Math.min(1, rms * 3.5);
      setAudioLevel(normalized);

      // Silence detection
      if (normalized > SILENCE_THRESHOLD) {
        // Sound detected
        hasSpeechRef.current = true;
        silenceStartRef.current = null;
      } else if (hasSpeechRef.current) {
        // Was speaking, now silent
        if (!silenceStartRef.current) {
          silenceStartRef.current = Date.now();
        } else if (Date.now() - silenceStartRef.current > SILENCE_DURATION) {
          // Silence long enough — auto-stop
          if (
            recorderRef.current &&
            recorderRef.current.state === "recording"
          ) {
            recorderRef.current.stop();
          }
        }
      }

      // Max recording time guard
      if (Date.now() - recordingStartRef.current > MAX_RECORDING_TIME) {
        if (
          recorderRef.current &&
          recorderRef.current.state === "recording"
        ) {
          recorderRef.current.stop();
        }
      }
    }, LEVEL_INTERVAL);
  }, [stopLevelMonitoring]);

  // ---------------------------------------------------------------------------
  // Public: start recording
  // ---------------------------------------------------------------------------
  const start = useCallback(async () => {
    if (!isSupported) {
      setError("Trình duyệt không hỗ trợ ghi âm.");
      return;
    }

    if (!readyRef.current) {
      setError("Đang chuẩn bị. Vui lòng thử lại.");
      return;
    }

    // Clean previous session
    cleanupAll();
    setAudioBlob(null);
    setError(null);
    setAudioLevel(0);

    isActiveRef.current = true;
    hasSpeechRef.current = false;
    silenceStartRef.current = null;
    chunksRef.current = [];

    // Step 1: Get microphone access
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      setError("Vui lòng cấp quyền microphone trong cài đặt trình duyệt.");
      isActiveRef.current = false;
      return;
    }

    if (!isActiveRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    streamRef.current = stream;

    // Step 2: Set up AudioContext — reuse existing if possible (critical for iOS)
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      let audioContext = audioContextRef.current;

      // Create new if none exists or if previous was closed
      if (!audioContext || audioContext.state === "closed") {
        audioContext = new AudioCtx();
        audioContextRef.current = audioContext;
      }

      // Resume inside user gesture (required for iOS Safari)
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);

      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch {
      // If AudioContext fails, we can still record — just no waveform
    }

    // Step 3: Set up MediaRecorder
    const mimeType = getSupportedMimeType();
    mimeTypeRef.current = mimeType;

    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
    } catch {
      setError("Không thể khởi tạo bộ ghi âm.");
      cleanupAll();
      isActiveRef.current = false;
      return;
    }

    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      stopLevelMonitoring();
      clearInitialTimeout();

      const chunks = chunksRef.current;
      if (chunks.length > 0 && hasSpeechRef.current) {
        const blob = new Blob(chunks, {
          type: mimeTypeRef.current || "audio/webm",
        });
        setAudioBlob(blob);
      } else if (!hasSpeechRef.current) {
        setError("Không nghe thấy giọng nói. Vui lòng thử lại.");
      }

      isActiveRef.current = false;
      setIsRecording(false);
      setAudioLevel(0);
      stopAudioContext();
      stopStream();
      // Prevent immediate re-start (iOS race condition)
      readyRef.current = false;
      setTimeout(() => {
        readyRef.current = true;
      }, 150);
    };

    recorder.onerror = () => {
      setError("Lỗi ghi âm. Vui lòng thử lại.");
      isActiveRef.current = false;
      setIsRecording(false);
      cleanupAll();
    };

    // Step 4: Start recording + monitoring
    recorder.start(250); // Collect data every 250ms
    recordingStartRef.current = Date.now();
    setIsRecording(true);
    startLevelMonitoring();

    // Step 5: Initial silence timeout — stop if no speech at all
    initialTimeoutRef.current = setTimeout(() => {
      if (isActiveRef.current && !hasSpeechRef.current) {
        if (
          recorderRef.current &&
          recorderRef.current.state === "recording"
        ) {
          recorderRef.current.stop();
        }
      }
    }, INITIAL_SILENCE_TIMEOUT);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupported, cleanupAll, startLevelMonitoring, stopLevelMonitoring, clearInitialTimeout, stopAudioContext, stopStream]);

  // ---------------------------------------------------------------------------
  // Public: stop recording
  // ---------------------------------------------------------------------------
  const stop = useCallback(() => {
    clearInitialTimeout();
    if (
      recorderRef.current &&
      recorderRef.current.state === "recording"
    ) {
      // If no speech was detected, mark it so onstop handler knows
      recorderRef.current.stop();
    } else {
      isActiveRef.current = false;
      setIsRecording(false);
      cleanupAll();
    }
  }, [clearInitialTimeout, cleanupAll]);

  // ---------------------------------------------------------------------------
  // Public: abort (cancel without producing blob)
  // ---------------------------------------------------------------------------
  const abort = useCallback(() => {
    isActiveRef.current = false;
    hasSpeechRef.current = false;
    chunksRef.current = [];
    cleanupAll();
    setIsRecording(false);
    setAudioLevel(0);
    setAudioBlob(null);
  }, [cleanupAll]);

  // ---------------------------------------------------------------------------
  // Public: reset state
  // ---------------------------------------------------------------------------
  const reset = useCallback(() => {
    setAudioBlob(null);
    setError(null);
    setAudioLevel(0);
  }, []);

  // ---------------------------------------------------------------------------
  // Cleanup on unmount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      // On unmount, fully close AudioContext
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch { /* ignore */ }
        audioContextRef.current = null;
      }
      cleanupAll();
    };
  }, [cleanupAll]);

  return {
    isRecording,
    audioLevel,
    audioBlob,
    error,
    isSupported,
    start,
    stop,
    abort,
    reset,
  };
}
