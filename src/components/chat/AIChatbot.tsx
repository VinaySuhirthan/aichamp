"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeech extends Window {
  __openAIChat?: (e?: CustomEvent<{ message?: string }>) => void;
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const STARTER_PROMPTS = [
  "What AI services do you offer?",
  "Tell me about Dr. G. Nalinipriya",
  "How long does a project take?",
  "How do I book a consultation?",
];

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I'm **Champ**, your AI consultant at AI Biz Champ.\n\nLed by **Dr. G. Nalinipriya** (B.E., M.E., Ph.D. — Professor in IT & AI Specialist with 30+ yrs experience and 200+ AI tools), we deliver **21 specialized AI services** across **Visual Design, Video & YouTube, Web, AI SEO & Workshops, and Content, Music & Research**.\n\nFeel free to speak to me using the 🎙️ **Microphone** button or type your question below!`,
      timestamp: "Just now",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Speech-to-Text (STT) & Audio States
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentStreamRef = useRef<MediaStream | null>(null);
  const nextIdRef = useRef<number>(1);

  // Text-to-Speech (TTS) Playing States
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Movable / Draggable Chat Box State
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ mouseX: number; mouseY: number; boxX: number; boxY: number }>({
    mouseX: 0,
    mouseY: 0,
    boxX: 0,
    boxY: 0,
  });
  const chatWindowRef = useRef<HTMLElement>(null);

  const startDrag = (clientX: number, clientY: number, target: HTMLElement) => {
    if (target.closest("button") || target.closest("input") || target.closest("a")) return;
    const rect = chatWindowRef.current?.getBoundingClientRect();
    if (!rect) return;

    setIsDragging(true);
    dragStartRef.current = {
      mouseX: clientX,
      mouseY: clientY,
      boxX: rect.left,
      boxY: rect.top,
    };
  };

  const handleMouseDownHeader = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    startDrag(e.clientX, e.clientY, e.target as HTMLElement);
  };

  const handleTouchStartHeader = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    startDrag(touch.clientX, touch.clientY, e.target as HTMLElement);
  };

  useEffect(() => {
    if (!isDragging) return;

    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartRef.current.mouseX;
      const dy = e.clientY - dragStartRef.current.mouseY;
      const boxWidth = chatWindowRef.current?.offsetWidth || 380;
      const boxHeight = chatWindowRef.current?.offsetHeight || 550;

      const minX = 8;
      const maxX = Math.max(8, window.innerWidth - boxWidth - 8);
      const minY = 8;
      const maxY = Math.max(8, window.innerHeight - boxHeight - 8);

      const newX = Math.min(Math.max(dragStartRef.current.boxX + dx, minX), maxX);
      const newY = Math.min(Math.max(dragStartRef.current.boxY + dy, minY), maxY);

      setPosition({ x: newX, y: newY });
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - dragStartRef.current.mouseX;
      const dy = touch.clientY - dragStartRef.current.mouseY;
      const boxWidth = chatWindowRef.current?.offsetWidth || 380;
      const boxHeight = chatWindowRef.current?.offsetHeight || 550;

      const minX = 8;
      const maxX = Math.max(8, window.innerWidth - boxWidth - 8);
      const minY = 8;
      const maxY = Math.max(8, window.innerHeight - boxHeight - 8);

      const newX = Math.min(Math.max(dragStartRef.current.boxX + dx, minX), maxX);
      const newY = Math.min(Math.max(dragStartRef.current.boxY + dy, minY), maxY);

      setPosition({ x: newX, y: newY });
    };

    const onDragEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onDragEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onDragEnd);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onDragEnd);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onDragEnd);
    };
  }, [isDragging]);

  const handleResetPosition = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPosition(null);
  };

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        // preventScroll prevents the browser window from scrolling down
        inputRef.current?.focus({ preventScroll: true });
        scrollToBottom("instant");
      }, 80);
    }
  }, [isOpen]);

  // Listen to open-ai-chat event or direct invocation (e.g. from MobileCTABar or Services cards)
  useEffect(() => {
    const win = window as unknown as WindowWithSpeech;
    const handleOpenChat = (e?: Event) => {
      const customEvent = e as CustomEvent<{ message?: string }> | undefined;
      setIsOpen(true);
      setHasUnread(false);
      if (customEvent?.detail?.message) {
        setInput(customEvent.detail.message);
      }
    };
    win.__openAIChat = handleOpenChat;
    window.addEventListener("open-ai-chat", handleOpenChat);
    return () => {
      delete win.__openAIChat;
      window.removeEventListener("open-ai-chat", handleOpenChat);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom("smooth");
    }
  }, [messages, isLoading, isOpen]);

  // Stop recording / speech recognition
  const stopListening = useCallback(() => {
    setIsListening(false);

    // Stop Web Speech Recognition if running
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    // Stop MediaRecorder if running
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }

    // Release microphone hardware
    if (currentStreamRef.current) {
      currentStreamRef.current.getTracks().forEach((track) => track.stop());
      currentStreamRef.current = null;
    }
  }, []);

  // Stop any active audio playback
  const stopAudio = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingMsgId(null);
    setAudioLoadingId(null);
  }, []);

  // Clean up recording / audio when unmounting
  useEffect(() => {
    return () => {
      stopListening();
      stopAudio();
    };
  }, [stopListening, stopAudio]);

  // Start recording / speech recognition (supports Web Speech API + ElevenLabs STT)
  const startListening = async () => {
    setMicError(null);

    // Request microphone access
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      currentStreamRef.current = stream;
    } catch (err: unknown) {
      console.warn("Microphone access denied:", err);
      setMicError("Microphone access was denied. Please allow microphone permissions in your browser.");
      return;
    }

    setIsListening(true);

    let webSpeechTranscribed = false;
    const win = typeof window !== "undefined" ? (window as unknown as WindowWithSpeech) : null;
    const SpeechRecognition = win ? win.SpeechRecognition || win.webkitSpeechRecognition : null;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        const baseText = inputRef.current?.value || "";

        recognition.onresult = (event: SpeechRecognitionResultEventLike) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + " ";
            } else {
              interimTranscript += transcript;
            }
          }

          const combined = (
            (baseText ? baseText.trim() + " " : "") +
            finalTranscript +
            interimTranscript
          ).trim();

          if (combined) {
            webSpeechTranscribed = true;
            setInput(combined);
          }
        };

        recognition.onerror = (e: { error?: string }) => {
          console.warn("SpeechRecognition event:", e?.error);
        };

        recognition.onend = () => {
          if (recognitionRef.current === recognition) {
            recognitionRef.current = null;
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (err) {
        console.warn("Could not start Web Speech Recognition:", err);
      }
    }

    // Also record audio chunks for ElevenLabs Speech-to-Text API
    try {
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const recordedBlob = new Blob(audioChunksRef.current, {
          type: mimeType || "audio/webm",
        });
        audioChunksRef.current = [];

        // If Web Speech API didn't transcribe text or is empty, send to ElevenLabs STT
        if (!webSpeechTranscribed && recordedBlob.size > 1500) {
          setIsTranscribing(true);
          try {
            const formData = new FormData();
            formData.append("file", recordedBlob, "recording.webm");

            const res = await fetch("/api/speech-to-text", {
              method: "POST",
              body: formData,
            });

            if (res.ok) {
              const data = await res.json();
              if (data.text && data.text.trim()) {
                setInput((prev) => (prev ? `${prev.trim()} ${data.text.trim()}` : data.text.trim()));
              }
            } else {
              const errData = await res.json().catch(() => ({}));
              if (errData.needsKey) {
                setMicError("ElevenLabs STT key required in .env.local.");
              }
            }
          } catch (err) {
            console.error("STT API upload error:", err);
          } finally {
            setIsTranscribing(false);
          }
        }
      };

      mediaRecorder.start(200);
    } catch (recorderErr) {
      console.warn("MediaRecorder initialization error:", recorderErr);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Play audio for an assistant message using ElevenLabs TTS (with browser fallback)
  const handlePlayVoice = async (msgId: string, text: string) => {
    if (playingMsgId === msgId) {
      stopAudio();
      return;
    }

    stopAudio();
    setAudioLoadingId(msgId);

    try {
      const res = await fetch("/api/text-to-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        currentAudioRef.current = audio;

        audio.onended = () => {
          setPlayingMsgId(null);
          URL.revokeObjectURL(url);
        };
        audio.onerror = () => {
          setPlayingMsgId(null);
          URL.revokeObjectURL(url);
        };

        await audio.play();
        setPlayingMsgId(msgId);
      } else {
        fallbackBrowserTTS(msgId, text);
      }
    } catch (err) {
      console.warn("ElevenLabs TTS failed, using browser speech synthesis:", err);
      fallbackBrowserTTS(msgId, text);
    } finally {
      setAudioLoadingId(null);
    }
  };

  const fallbackBrowserTTS = (msgId: string, text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const cleanText = text
        .replace(/[*_#`[\]()]/g, "")
        .replace(/https?:\/\/\S+/g, "")
        .trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setPlayingMsgId(null);
      utterance.onerror = () => setPlayingMsgId(null);
      setPlayingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
    } else {
      setPlayingMsgId(null);
    }
  };

  const handleSend = async (textToSend?: string) => {
    // If user is currently dictating, stop listening before sending
    if (isListening) {
      stopListening();
    }

    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const nextId = (nextIdRef.current++).toString();
    const userMsg: Message = {
      id: `user-${nextId}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();
      const reply =
        data.reply ||
        "I apologize, but I could not process that request. Please feel free to book a consultation below or email aibusinesschampions@gmail.com.";

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);

      if (!isOpen) {
        setHasUnread(true);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Sorry, I encountered a temporary connection issue. You can book a consultation below or email us directly at aibusinesschampions@gmail.com.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    stopAudio();
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content: `Chat history cleared. I'm **Champ** — how else can I assist your business or project today?`,
        timestamp: "Just now",
      },
    ]);
  };

  // Simple Markdown renderer for bolding, bullet points, and links
  const renderFormattedMessage = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      const parts = line.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);

      return (
        <p key={idx} className={line.startsWith("- ") ? "ml-3 my-0.5 list-disc" : "my-1"}>
          {parts.map((part, pIdx) => {
            if (part.startsWith("**") && part.endsWith("**")) {
              return (
                <strong key={pIdx} className="font-bold text-inherit">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
              const label = part.substring(1, part.indexOf("]("));
              const url = part.substring(part.indexOf("](") + 2, part.length - 1);
              return (
                <a
                  key={pIdx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF5A00] hover:text-[#FFF4E5] underline underline-offset-2 font-bold"
                >
                  {label}
                </a>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating Trigger Button - Hidden on mobile (<768px) where bottom MobileCTABar provides Ask AI */}
      <div className="fixed bottom-8 right-8 z-50 hidden md:flex items-center">
        {!isOpen && (
          <button
            onClick={() => {
              setIsOpen(true);
              setHasUnread(false);
            }}
            className="rgb-border-pill rgb-soft-glow group relative flex items-center gap-3.5 px-5 py-3.5 rounded-full bg-[#141414] text-[#FFF4E5] border-2 border-[#FF5A00] shadow-[0_12px_36px_rgba(255,90,0,0.38),0_2px_10px_rgba(0,0,0,0.5)] hover:shadow-[0_16px_44px_rgba(255,90,0,0.6)] hover:border-[#FFF4E5] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            aria-label="Open Champ AI Chat"
          >
            {/* Subtle soft orange aura ring on hover */}
            <span className="absolute -inset-0.5 rounded-full bg-[#FF5A00]/35 blur-sm group-hover:opacity-100 opacity-0 transition duration-300 pointer-events-none" />

            {/* AI Avatar Icon with 4-point Sparkle */}
            <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-tr from-[#E04E00] via-[#FF5A00] to-[#FF8533] text-[#FFF4E5] border border-[#FFF4E5]/70 shadow-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
              </svg>
              {/* Online indicator */}
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#FFF4E5] rounded-full border-2 border-[#141414]" />
            </div>

            {/* Label */}
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-black text-base tracking-tight text-[#FFF4E5]">
                  Ask Champ
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FF5A00] text-[#FFF4E5] font-sans font-extrabold border border-[#FFF4E5]/80">
                  Online
                </span>
              </div>
              <span className="text-xs text-[#F7E4C8] font-sans font-bold">
                Champ · Voice &amp; AI
              </span>
            </div>

            {/* Right arrow */}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#F7E4C8] group-hover:text-[#FF5A00] group-hover:translate-x-0.5 transition-all ml-0.5"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>

            {/* Unread dot */}
            {hasUnread && (
              <span className="w-2.5 h-2.5 bg-[#FF5A00] rounded-full animate-ping" />
            )}
          </button>
        )}
      </div>

      {/* Chat Window Dialog - Movable & Draggable */}
      {isOpen && (
        <aside
          ref={chatWindowRef}
          aria-label="Champ AI Chat"
          style={
            position
              ? {
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  bottom: "auto",
                  right: "auto",
                }
              : undefined
          }
          className={`fixed z-[200] flex flex-col bg-[#141414] backdrop-blur-2xl border-2 border-[#FF5A00] shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(255,90,0,0.3)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
            !position
              ? "inset-x-0 bottom-0 w-full h-[88vh] max-h-[88vh] rounded-t-3xl sm:inset-auto sm:bottom-8 sm:right-8 sm:w-[420px] sm:h-[620px] sm:max-h-[85vh] sm:rounded-2xl"
              : "w-[calc(100vw-24px)] sm:w-[420px] h-[600px] max-h-[85vh] rounded-2xl"
          } ${
            isDragging
              ? "select-none shadow-[0_35px_90px_rgba(255,90,0,0.45)] scale-[1.01] transition-none cursor-grabbing"
              : ""
          }`}
        >
          {/* Header - Drag Handle */}
          <div
            onMouseDown={handleMouseDownHeader}
            onTouchStart={handleTouchStartHeader}
            onDoubleClick={handleResetPosition}
            title="Drag header to move chatbox anywhere • Double-click to snap back"
            className="relative flex items-center justify-between px-3.5 sm:px-5 py-3.5 bg-gradient-to-r from-[#0D0D0D] via-[#141414] to-[#0D0D0D] text-[#FFF4E5] border-b-2 border-[#FF5A00]/80 shadow-sm cursor-grab active:cursor-grabbing select-none"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 pointer-events-none">
              {/* Drag Grip Handle */}
              <div
                className="flex items-center text-[#FFF4E5]/70 cursor-grab"
                title="Drag to move"
                aria-hidden="true"
              >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
                  <circle cx="2.5" cy="3" r="1.5" />
                  <circle cx="7.5" cy="3" r="1.5" />
                  <circle cx="2.5" cy="8" r="1.5" />
                  <circle cx="7.5" cy="8" r="1.5" />
                  <circle cx="2.5" cy="13" r="1.5" />
                  <circle cx="7.5" cy="13" r="1.5" />
                </svg>
              </div>

              <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-[#E04E00] via-[#FF5A00] to-[#FF8533] text-[#FFF4E5] border-2 border-[#FFF4E5]/75 flex items-center justify-center shadow-md shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
                </svg>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#FFF4E5] rounded-full border-2 border-[#141414]" />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-heading font-black text-base text-[#FFF4E5] tracking-tight">
                    Champ
                  </h3>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FF5A00] text-[#FFF4E5] font-sans font-extrabold border border-[#FFF4E5]/80">
                    Voice & Chat
                  </span>
                </div>
                <p className="text-xs font-bold text-[#F7E4C8] font-sans">
                  AI Advisor · Dr. G. Nalinipriya
                </p>
              </div>
            </div>

            {/* Actions: Reset position, Clear & Close */}
            <div className="flex items-center gap-1">
              {position !== null && (
                <button
                  onClick={handleResetPosition}
                  className="p-1.5 rounded-lg text-[#FFF4E5]/85 hover:text-[#FF5A00] hover:bg-[#FF5A00]/15 transition-colors cursor-pointer"
                  title="Snap back to default corner"
                  aria-label="Reset chatbox position"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                onClick={clearChat}
                className="p-1.5 rounded-lg text-[#FFF4E5]/85 hover:text-[#FF5A00] hover:bg-[#FF5A00]/15 transition-colors cursor-pointer"
                title="Clear Chat History"
                aria-label="Clear chat"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
              {/* Minimize Chat Symbol */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[#FFF4E5]/85 hover:text-[#FF5A00] hover:bg-[#FF5A00]/15 transition-colors cursor-pointer"
                title="Minimize Chat"
                aria-label="Minimize chat"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>

              {/* Close Chat */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[#FFF4E5]/85 hover:text-[#FF5A00] hover:bg-[#FF5A00]/15 transition-colors cursor-pointer"
                title="Close Chat"
                aria-label="Close chat"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#090909] scrollbar-thin scrollbar-thumb-[#FF5A00]/30"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E04E00] via-[#FF5A00] to-[#FF8533] text-[#FFF4E5] border border-[#FFF4E5]/70 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
                    </svg>
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/75 rounded-tr-xs font-sans font-bold shadow-md shadow-[#FF5A00]/30"
                      : "bg-[#141414] text-[#FFF4E5] border-2 border-[#FF5A00]/70 rounded-tl-xs font-sans font-semibold shadow-sm"
                  }`}
                >
                  {renderFormattedMessage(msg.content)}

                  {/* Message Bottom Row: Audio Playback & Timestamp */}
                  <div className="mt-2 pt-1.5 border-t border-[#FFF4E5]/15 flex items-center justify-between gap-2 text-xs">
                    {msg.role === "assistant" ? (
                      <button
                        type="button"
                        onClick={() => handlePlayVoice(msg.id, msg.content)}
                        disabled={audioLoadingId === msg.id}
                        title={
                          playingMsgId === msg.id
                            ? "Stop playback"
                            : "Listen to answer (ElevenLabs Voice)"
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold transition-all cursor-pointer ${
                          playingMsgId === msg.id
                            ? "bg-[#FF5A00] text-[#FFF4E5] border border-[#FFF4E5] shadow-sm"
                            : "bg-[#090909] text-[#FF8533] hover:bg-[#FF5A00] hover:text-[#FFF4E5] border border-[#FF5A00]/75"
                        }`}
                      >
                        {audioLoadingId === msg.id ? (
                          <span className="w-2.5 h-2.5 border-1.5 border-[#FF5A00] border-t-transparent rounded-full animate-spin inline-block" />
                        ) : playingMsgId === msg.id ? (
                          <>
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                              <rect x="6" y="6" width="12" height="12" rx="2" />
                            </svg>
                            <span>Stop</span>
                            <span className="flex items-center gap-0.5">
                              <span className="w-0.5 h-2 bg-[#FFF4E5] rounded-full animate-pulse" />
                              <span className="w-0.5 h-3 bg-[#FFF4E5] rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
                              <span className="w-0.5 h-1.5 bg-[#FFF4E5] rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
                            </span>
                          </>
                        ) : (
                          <>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                            </svg>
                            <span>Voice</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span />
                    )}

                    <span
                      className={`text-[11px] font-bold ${
                        msg.role === "user" ? "text-[#FFF4E5]/90" : "text-[#F7E4C8]"
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E04E00] via-[#FF5A00] to-[#FF8533] text-[#FFF4E5] border border-[#FFF4E5]/70 flex items-center justify-center shrink-0 shadow-sm">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
                  </svg>
                </div>
                <div className="bg-[#141414] border-2 border-[#FF5A00]/70 rounded-2xl rounded-tl-xs px-4 py-3 flex items-center gap-1.5 shadow-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts (only shown if few messages) */}
          {messages.length <= 2 && !isLoading && !isListening && (
            <div className="px-3 py-2.5 bg-[#0F0F0F] border-t-2 border-[#FF5A00]/45 flex gap-1.5 overflow-x-auto scrollbar-none">
              {STARTER_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#141414] hover:bg-[#FF5A00] text-[#FFF4E5] text-xs font-sans font-bold border-2 border-[#FF5A00]/75 hover:border-[#FFF4E5] transition-colors cursor-pointer shadow-xs"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Speech-to-Text Active Recording Banner */}
          {isListening && (
            <div className="px-3 py-2 bg-[#1F0B00] border-t-2 border-[#FF5A00] flex items-center justify-between text-xs font-bold text-[#FFF4E5] animate-in fade-in slide-in-from-bottom-1">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5A00] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF5A00]" />
                </span>
                <span className="font-bold">Listening to your voice...</span>
                <div className="flex items-center gap-0.5 ml-1">
                  <span className="w-0.5 h-3 bg-[#FF5A00] rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
                  <span className="w-0.5 h-4.5 bg-[#FF5A00] rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
                  <span className="w-0.5 h-2.5 bg-[#FF5A00] rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
                  <span className="w-0.5 h-4 bg-[#FF5A00] rounded-full animate-pulse" style={{ animationDelay: "75ms" }} />
                </div>
              </div>
              <button
                type="button"
                onClick={stopListening}
                className="text-xs font-black text-[#FFF4E5] bg-[#FF5A00] hover:bg-[#FF7A2E] border border-[#FFF4E5] px-3 py-0.5 rounded-full transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

          {/* Transcribing Indicator */}
          {isTranscribing && (
            <div className="px-3 py-1.5 bg-[#0F0F0F] border-t-2 border-[#FF5A00]/60 flex items-center gap-2 text-xs font-bold text-[#FF8533]">
              <div className="w-3 h-3 border-2 border-[#FF5A00] border-t-transparent rounded-full animate-spin" />
              <span className="font-bold">Transcribing speech with ElevenLabs AI...</span>
            </div>
          )}

          {/* Mic Error Banner */}
          {micError && (
            <div className="px-3 py-1.5 bg-amber-950/80 border-t border-amber-500/40 flex items-center justify-between text-xs font-bold text-amber-200">
              <span className="line-clamp-1">{micError}</span>
              <button
                type="button"
                onClick={() => setMicError(null)}
                className="text-amber-300 hover:text-white ml-2 font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {/* Footer Input Area */}
          <div className="p-3 bg-[#141414] border-t-2 border-[#FF5A00]/65">
            <div className="relative flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? "Listening... speak now" : "Ask about AI services, tools, pricing..."}
                disabled={isLoading || isTranscribing}
                className={`flex-1 bg-[#090909] text-[#FFF4E5] placeholder-[#E6CFAF]/70 text-sm font-semibold px-3.5 py-2.5 rounded-xl border-2 border-[#FF5A00]/75 focus:outline-none focus:border-[#FFF4E5] focus:bg-[#111111] focus:ring-2 focus:ring-[#FF5A00]/50 transition-all ${
                  isListening ? "ring-2 ring-[#FF5A00] border-[#FFF4E5] bg-[#1F0B00]" : ""
                }`}
              />

              {/* Microphone Button (Speech to Text) */}
              <button
                type="button"
                onClick={toggleListening}
                disabled={isLoading || isTranscribing}
                title={
                  isListening
                    ? "Click to stop listening"
                    : "Click to speak using Microphone (Speech-to-Text)"
                }
                aria-label={isListening ? "Stop voice input" : "Start voice input"}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isListening
                    ? "bg-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5] shadow-lg shadow-[#FF5A00]/50 animate-pulse scale-105"
                    : "bg-[#090909] text-[#FF5A00] hover:bg-[#FF5A00] hover:text-[#FFF4E5] border-2 border-[#FF5A00]/80"
                }`}
              >
                {isListening ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                )}
              </button>

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading || isTranscribing}
                className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-95 active:scale-95 transition-all shadow-md cursor-pointer shrink-0 font-black"
                aria-label="Send message"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>

            {/* Consultation Callout */}
            <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#FF5A00]/35 text-xs font-bold text-[#F7E4C8]">
              <span>Need custom AI scoping?</span>
              <a
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="text-[#FF5A00] hover:text-[#FFF4E5] hover:underline font-black flex items-center gap-1"
              >
                Book a Consultation →
              </a>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
