"use client";

interface WindowWithAIChat extends Window {
  __openAIChat?: () => void;
}

export default function MobileCTABar() {
  const handleOpenAIChat = () => {
    if (typeof window !== "undefined") {
      const win = window as unknown as WindowWithAIChat;
      if (typeof win.__openAIChat === "function") {
        win.__openAIChat();
      }
      window.dispatchEvent(new CustomEvent("open-ai-chat"));
    }
  };

  return (
    <div
      className="mobile-cta-bar flex gap-2.5 p-3 bg-[#090909]/95 backdrop-blur-md border-t-2 border-[#FF5A00] shadow-[0_-4px_22px_rgba(255,90,0,0.28)]"
      aria-label="Quick actions"
    >
      {/* Ask AI button replacing WhatsApp */}
      <button
        type="button"
        onClick={handleOpenAIChat}
        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-sm tracking-wide uppercase transition-transform active:scale-95 shadow-md shadow-[#FF5A00]/40 cursor-pointer"
        aria-label="Open Champ AI Chatbot"
      >
        <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[#141414] text-[#FFF4E5] border border-[#FFF4E5]/60">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#FFF4E5] rounded-full" />
        </span>
        <span>Ask Champ</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#141414] text-[#FFF4E5] border border-[#FFF4E5]/50 font-sans font-bold normal-case">
          Online
        </span>
      </button>

      {/* Book Consultation */}
      <a
        href="#contact"
        className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#141414] text-[#FFF4E5] border-2 border-[#FF5A00] hover:bg-[#FF5A00] hover:border-[#FFF4E5] font-black text-sm tracking-wide uppercase transition-transform active:scale-95 shadow-sm"
        aria-label="Book a consultation"
      >
        <span>Book Consultation</span>
      </a>
    </div>
  );
}

