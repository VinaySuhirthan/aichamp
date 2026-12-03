"use client";

export default function FloatingSendMessage() {
  const scrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = "#contact";
    }
  };

  return (
    <aside aria-label="Start a Conversation" className="fixed bottom-7 right-4 sm:bottom-7 sm:right-7 z-50 hidden sm:block">
      <a
        href="#contact"
        onClick={scrollToContact}
        className="rgb-soft-glow group relative flex items-center gap-3 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] font-black text-base tracking-wide shadow-[0_12px_36px_rgba(255,90,0,0.5)] hover:shadow-[0_16px_44px_rgba(255,90,0,0.75)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border-2 border-[#FFF4E5]"
        aria-label="Send message - Start a Conversation"
      >
        {/* Pulsing aura ring */}
        <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF8533] to-[#FFF4E5] opacity-45 blur-xs animate-pulse pointer-events-none" />

        {/* Message / Conversation Icon */}
        <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#121212] text-[#FFF4E5] border border-[#FFF4E5]/60 shadow-inner">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="filter drop-shadow group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </div>

        <div className="flex flex-col text-left">
          <span className="font-heading font-black text-base tracking-tight leading-tight text-[#FFF4E5]">
            Send Message
          </span>
          <span className="text-xs font-sans font-bold opacity-95 leading-tight text-[#FFF4E5]">
            Start a Conversation →
          </span>
        </div>
      </a>
    </aside>
  );
}
