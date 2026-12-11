import Link from "next/link";
import Image from "next/image";
import { site, nav, footer } from "@/content/content";
import Floating3DShape from "@/components/ui/Floating3DShape";
import PaymentHistoryButton from "@/components/payments/PaymentHistoryButton";

export default function Footer() {
  return (
    <footer className="relative bg-[#070707] border-t-2 border-[#FF5A00] py-16 md:py-20 overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[#FF5A00] before:to-transparent" role="contentinfo">
      {/* ── Flowing Gradient Light Beam Across Top ── */}
      <div className="animate-flow-line absolute top-0 left-0 w-80 h-[3px] bg-gradient-to-r from-transparent via-[#FF5A00] to-transparent pointer-events-none z-10" />

      {/* ── 3D Bubble & Ambient Lighting ── */}
      <Floating3DShape
        variant="sphere"
        theme="rose"
        size={135}
        path={7}
        delay={-19}
        className="-right-10 sm:-right-16 bottom-6 hidden md:block"
      />
      <div className="animate-drift-1 absolute -bottom-10 left-1/3 w-[500px] h-[260px] rounded-full pointer-events-none z-0 ambient-glow-cyan opacity-60" />
      <div className="animate-drift-2 absolute -top-10 right-1/4 w-[460px] h-[240px] rounded-full pointer-events-none z-0 ambient-glow-lavender opacity-50" />

      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-[#FF5A00] bg-[#FFF4E5] shadow-[0_0_16px_rgba(255,90,0,0.4)] flex-shrink-0">
                <Image
                  src="/images/ai-champ-top-logo.png"
                  alt="AI Biz Champ Brand Mark"
                  width={44}
                  height={44}
                  className="object-cover w-full h-full rounded-full"
                />
              </div>
              <p className="font-serif text-2xl sm:text-3xl text-[#FFF4E5] tracking-[-0.02em] font-black">
                AI Biz Champ
              </p>
            </div>
            <p className="text-[#F7E4C8] text-base font-semibold leading-relaxed max-w-xs">
              Because Quality Matters. Expert AI-powered services led by Dr. G. Nalinipriya, Founder and AI Consultant.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="section-label mb-6">Navigate</p>
            <nav aria-label="Footer navigation">
              <ul className="space-y-3 list-none">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={`/${item.href}`}
                      className="text-[#FFF4E5] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/about"
                    className="text-[#FFF4E5] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services"
                    className="text-[#FFF4E5] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                  >
                    All 20 Services
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-[#FFF4E5] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                  >
                    Blog &amp; Guides
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Contact + Social */}
          <div>
            <p className="section-label mb-6">Connect</p>
            <ul className="space-y-3 list-none">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="text-[#FFF4E5] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline break-all focus-visible:outline-[#FF5A00]"
                  aria-label="Send us an email"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello AI Biz Champ team, I want to inquire about your services.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F7E4C8] font-bold text-base hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                  aria-label={`Chat with us on WhatsApp at ${site.phone}`}
                >
                  WhatsApp: <span className="text-[#FFF4E5] font-extrabold">{site.phone}</span>
                </a>
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 mt-6">
              {Object.entries(site.social).map(([key, href]) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FFF4E5] font-bold hover:text-[#FF5A00] border border-[#FF5A00]/70 hover:border-[#FFF4E5] px-3 py-1 rounded-full transition-colors capitalize text-sm tracking-wider focus-visible:outline-[#FF5A00]"
                  aria-label={`Follow AI Biz Champ on ${key}`}
                >
                  {key}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t-2 border-[#FF5A00]/45 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-[#F7E4C8] font-bold text-sm">{footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            <nav aria-label="Legal navigation">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 list-none">
                {footer.legal.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[#FFF4E5] font-bold text-sm hover:text-[#FF5A00] transition-colors no-underline focus-visible:outline-[#FF5A00]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <PaymentHistoryButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
