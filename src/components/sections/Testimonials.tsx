"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { testimonials } from "@/content/content";

gsap.registerPlugin(ScrollTrigger);

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gridRef.current?.querySelectorAll(".testimonial-card");
      if (!cards) return;
      gsap.from(cards, {
        opacity: 0,
        y: 40,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: gridRef.current, start: "top 85%" },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="py-24 md:py-32 section--light bg-[#0C0C0C] border-t-2 border-[#FF5A00]/75"
      aria-labelledby="testimonials-heading"
    >
      <div className="container">
        <div className="mb-16">
          <p className="section-label mb-4">Testimonials</p>
          <h2
            id="testimonials-heading"
            className="font-serif text-[clamp(36px,5vw,64px)] text-[#FFF4E5] leading-[1.15] tracking-[-0.02em] font-black"
          >
            What Clients{" "}
            <em className="italic text-[#FF5A00]">Say</em>
          </h2>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8"
        >
          {testimonials.items.map((t) => (
            <article
              key={t.id}
              className="testimonial-card border-2 border-[#FF5A00]/80 bg-[#141414] rounded-2xl p-8 shadow-[0_0_24px_rgba(255,90,0,0.2)] hover:border-[#FFF4E5] hover:shadow-[0_0_32px_rgba(255,90,0,0.4)] transition-all duration-300"
            >
              <blockquote>
                <div className="testimonial-quote">
                  <p className="text-[#FFF4E5] text-base sm:text-lg leading-[1.8] font-semibold italic font-serif">
                    {t.quote}
                  </p>
                </div>
                <footer className="mt-6 pt-6 border-t-2 border-[#FF5A00]/50">
                  <p className="text-[#FFF4E5] text-base font-extrabold">{t.name}</p>
                  <p className="text-[#FF8533] text-sm font-bold mt-1">{t.title}</p>
                </footer>
              </blockquote>
            </article>
          ))}
        </div>

        <p className="mt-8 text-[#F7E4C8] font-bold text-sm text-center">
          Testimonials are placeholder entries and will be replaced with verified client feedback.
        </p>
      </div>
    </section>
  );
}
