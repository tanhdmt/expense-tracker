"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ---------------------------------------------------------------------------
// Web Speech API type declarations
// ---------------------------------------------------------------------------
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const ERROR_MESSAGES: Record<string, string> = {
  "not-allowed": "Vui lòng cấp quyền microphone trong cài đặt trình duyệt.",
  "no-speech": "", // Handled via silence timeout instead
  network: "Lỗi kết nối mạng. Vui lòng kiểm tra internet.",
  aborted: "", // User-initiated abort — no error message
  "service-not-allowed": "Dịch vụ nhận dạng giọng nói không khả dụng.",
};

function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

// Initial timeout before first speech detected (ms)
const INITIAL_SILENCE_TIMEOUT = 8000;
// Silence timeout after speech has been detected (ms)
const SPEECH_SILENCE_TIMEOUT = 2500;
// Max auto-restarts before giving up
const MAX_AUTO_RESTARTS = 8;
// Delay before auto-restart (ms)
const RESTART_DELAY = 300;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useSpeechRecognition() {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  // Core refs
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // State tracking refs
  const sessionIdRef = useRef(0);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasReceivedSpeechRef = useRef(false);
  const intentionalStopRef = useRef(false);
  const autoRestartCountRef = useRef(0);
  const isActiveRef = useRef(false); // true while we want the mic to be on
  const recognitionStartedRef = useRef(false); // true once onaudiostart fires
  const startRecognitionRef = useRef<(session: number) => void>(() => {});

  const isSupported =
    typeof window !== "undefined" && !!getSpeechRecognition();

  // ---------------------------------------------------------------------------
  // Timers
  // ---------------------------------------------------------------------------
  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Real audio monitoring via AnalyserNode
  // ---------------------------------------------------------------------------
  const stopAudioMonitoring = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (sourceRef.current) {
      try { sourceRef.current.disconnect(); } catch { /* ignore */ }
      sourceRef.current = null;
    }
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch { /* ignore */ }
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevel(0);
  }, []);

  const startAudioMonitoring = useCallback(
    (stream: MediaStream) => {
      // Cleanup previous monitoring if any
      stopAudioMonitoring();

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const audioContext = new AudioCtx();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);

        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        sourceRef.current = source;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateLevel = () => {
          if (!analyserRef.current || !isActiveRef.current) {
            setAudioLevel(0);
            return;
          }

          analyserRef.current.getByteFrequencyData(dataArray);

          // Compute RMS from frequency data
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const v = dataArray[i] / 255;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / dataArray.length);

          // Normalize to 0–1 with a sensitivity boost for speech range
          const normalized = Math.min(1, rms * 3.5);
          setAudioLevel(normalized);

          animFrameRef.current = requestAnimationFrame(updateLevel);
        };

        animFrameRef.current = requestAnimationFrame(updateLevel);
      } catch {
        // AudioContext not supported — fall back to simulated pulse
        // (extremely rare on modern browsers)
      }
    },
    [stopAudioMonitoring]
  );

  // ---------------------------------------------------------------------------
  // Stop mic stream
  // ---------------------------------------------------------------------------
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    stopAudioMonitoring();
  }, [stopAudioMonitoring]);

  // ---------------------------------------------------------------------------
  // Speech recognition lifecycle
  // ---------------------------------------------------------------------------
  const destroyRecognition = useCallback(() => {
    clearSilenceTimer();
    clearRestartTimer();
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
  }, [clearSilenceTimer, clearRestartTimer]);

  const resetSilenceTimer = useCallback(() => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      intentionalStopRef.current = true;
      recognitionRef.current?.stop();
    }, SPEECH_SILENCE_TIMEOUT);
  }, [clearSilenceTimer]);

  /**
   * Create and start a new SpeechRecognition instance.
   * Called both on initial start() and on auto-restart.
   * Uses startRecognitionRef for self-reference in onend auto-restart.
   */
  const startRecognition = useCallback(
    (currentSession: number) => {
      const SpeechRecognitionClass = getSpeechRecognition();
      if (!SpeechRecognitionClass) return;

      // Destroy previous instance cleanly
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch { /* ignore */ }
        recognitionRef.current = null;
      }

      recognitionStartedRef.current = false;

      const recognition = new SpeechRecognitionClass();
      recognition.lang = "vi-VN";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      recognition.onaudiostart = () => {
        if (sessionIdRef.current !== currentSession) return;
        // Audio is actually flowing — mic is working
        recognitionStartedRef.current = true;
        autoRestartCountRef.current = 0; // Reset restart counter on success
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        if (sessionIdRef.current !== currentSession) return;

        let finalTranscript = "";
        let interimTranscript = "";

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }

        hasReceivedSpeechRef.current = true;
        setTranscript(finalTranscript + interimTranscript);

        // After first speech, use shorter silence timeout
        resetSilenceTimer();
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (sessionIdRef.current !== currentSession) return;

        // "aborted" is user-initiated — ignore
        if (event.error === "aborted") return;

        // "no-speech" — don't show error, just let it auto-restart or timeout
        if (event.error === "no-speech") return;

        // "not-allowed" is fatal — mic permission denied
        if (event.error === "not-allowed") {
          isActiveRef.current = false;
          const msg = ERROR_MESSAGES[event.error] || "Đã xảy ra lỗi. Vui lòng thử lại.";
          setError(msg);
          setIsListening(false);
          stopStream();
          return;
        }

        // "network" — can try auto-restart
        if (event.error === "network") {
          // Will be handled in onend via auto-restart
          return;
        }

        // Other errors — try auto-restart first
        const msg = ERROR_MESSAGES[event.error];
        if (msg) setError(msg);
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== currentSession) return;
        clearSilenceTimer();

        // If we intentionally stopped or session is no longer active, finalize
        if (intentionalStopRef.current || !isActiveRef.current) {
          setIsListening(false);
          stopStream();
          return;
        }

        // Unexpected end — auto-restart if within limits
        if (autoRestartCountRef.current < MAX_AUTO_RESTARTS) {
          autoRestartCountRef.current++;
          clearRestartTimer();
          restartTimerRef.current = setTimeout(() => {
            if (
              sessionIdRef.current === currentSession &&
              isActiveRef.current
            ) {
              startRecognitionRef.current(currentSession);
            }
          }, RESTART_DELAY);
        } else {
          // Too many restarts — give up
          setIsListening(false);
          stopStream();
          if (!hasReceivedSpeechRef.current) {
            setError("Không thể kết nối microphone. Vui lòng thử lại.");
          }
        }
      };

      try {
        recognition.start();
      } catch {
        // start() can throw if called too fast — retry once after delay
        setTimeout(() => {
          if (
            sessionIdRef.current === currentSession &&
            isActiveRef.current
          ) {
            try {
              recognition.start();
            } catch {
              // Truly failed
              setIsListening(false);
              isActiveRef.current = false;
              stopStream();
              setError("Không thể khởi động nhận dạng giọng nói. Vui lòng thử lại.");
            }
          }
        }, 200);
      }
    },
    [resetSilenceTimer, clearSilenceTimer, clearRestartTimer, stopStream]
  );

  // Keep ref in sync so onend auto-restart always calls the latest version
  useEffect(() => {
    startRecognitionRef.current = startRecognition;
  }, [startRecognition]);

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------
  const start = useCallback(async () => {
    const SpeechRecognitionClass = getSpeechRecognition();
    if (!SpeechRecognitionClass) {
      setError("Trình duyệt không hỗ trợ nhận dạng giọng nói.");
      return;
    }

    // Clean up any previous session
    destroyRecognition();
    stopStream();

    // New session
    const currentSession = ++sessionIdRef.current;
    hasReceivedSpeechRef.current = false;
    intentionalStopRef.current = false;
    autoRestartCountRef.current = 0;
    isActiveRef.current = true;

    setTranscript("");
    setError(null);
    setIsListening(true);

    // Step 1: Get real mic access via getUserMedia
    // This is far more reliable than relying solely on Web Speech API for mic
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Check session is still valid after async
      if (sessionIdRef.current !== currentSession || !isActiveRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      startAudioMonitoring(stream);
    } catch {
      if (sessionIdRef.current !== currentSession) return;
      setError("Vui lòng cấp quyền microphone trong cài đặt trình duyệt.");
      setIsListening(false);
      isActiveRef.current = false;
      return;
    }

    // Step 2: Start speech recognition with auto-restart
    startRecognition(currentSession);

    // Step 3: Initial silence timeout — stop if no speech at all
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      if (
        sessionIdRef.current === currentSession &&
        !hasReceivedSpeechRef.current &&
        isActiveRef.current
      ) {
        intentionalStopRef.current = true;
        recognitionRef.current?.stop();
      }
    }, INITIAL_SILENCE_TIMEOUT);
  }, [
    destroyRecognition,
    stopStream,
    startAudioMonitoring,
    startRecognition,
    clearSilenceTimer,
  ]);

  const stop = useCallback(() => {
    intentionalStopRef.current = true;
    isActiveRef.current = false;
    clearSilenceTimer();
    clearRestartTimer();
    recognitionRef.current?.stop();
  }, [clearSilenceTimer, clearRestartTimer]);

  const abort = useCallback(() => {
    isActiveRef.current = false;
    sessionIdRef.current++;
    destroyRecognition();
    stopStream();
    setIsListening(false);
  }, [destroyRecognition, stopStream]);

  const reset = useCallback(() => {
    setTranscript("");
    setError(null);
    setAudioLevel(0);
  }, []);

  // ---------------------------------------------------------------------------
  // Cleanup on unmount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      clearSilenceTimer();
      clearRestartTimer();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch { /* ignore */ }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (sourceRef.current) {
        try { sourceRef.current.disconnect(); } catch { /* ignore */ }
      }
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch { /* ignore */ }
      }
    };
  }, [clearSilenceTimer, clearRestartTimer]);

  return {
    transcript,
    isListening,
    isSupported,
    error,
    audioLevel,
    start,
    stop,
    abort,
    reset,
  };
}
