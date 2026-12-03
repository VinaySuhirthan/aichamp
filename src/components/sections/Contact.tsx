"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contact, site } from "@/content/content";
import Floating3DShape from "@/components/ui/Floating3DShape";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface FormState {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [form, setForm] = useState<FormState>({ name: "", email: "", phone: "", service: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current) {
        sectionRef.current.querySelectorAll(".contact-reveal").forEach((el) => {
          (el as HTMLElement).style.opacity = "1";
          (el as HTMLElement).style.transform = "none";
        });
      }
    }, 600);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (!sectionRef.current) return;
      gsap.from(sectionRef.current.querySelectorAll(".contact-reveal"), {
        opacity: 0,
        y: 20,
        stagger: 0.08,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 85%" },
      });
    });
    return () => { clearTimeout(timer); mm.revert(); };
  }, []);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!form.email.trim()) {
      e.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "Please enter a valid email address.";
    }
    if (form.phone.trim() && !/^[+0-9\s\-()]{7,20}$/.test(form.phone.trim())) {
      e.phone = "Please enter a valid contact number.";
    }
    if (!form.message.trim()) e.message = "Message is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    setServerError(null);

    try {
      const { error } = await supabase.from("contact_submissions").insert([
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          service: form.service.trim() || null,
          message: form.message.trim(),
        },
      ]);

      if (error) {
        throw error;
      }

      trackEvent("contact_form_submit", {
        service: form.service.trim() || "general",
      });
      setStatus("success");
    } catch (err: unknown) {
      console.error("Supabase submission error:", err);
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to submit enquiry. Please check your network or try again.";
      setServerError(msg);
      setStatus("idle");
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="py-16 md:py-24 bg-[#090909] text-[#FFF4E5] border-t-2 border-[#FF5A00]/75 relative overflow-hidden"
      aria-labelledby="contact-heading"
    >
      {/* Floating 3D Gradient Shapes (Flanks) */}
      <Floating3DShape variant="sphere" theme="cyan" size={72} path={1} delay={-10} />
      <Floating3DShape variant="pill" theme="lavender" size={68} path={5} delay={-22} />
      {/* Dual ambient glow: Fanta Orange & Vanilla Cream */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#FF5A00]/16 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-[#FFF4E5]/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="container relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-20">
          {/* Left info column */}
          <div className="md:col-span-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#141414]/95 border-2 border-[#FF5A00] shadow-[0_0_16px_rgba(255,90,0,0.3)] text-xs font-black text-[#FFF4E5] mb-4 contact-reveal">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] animate-pulse" />
              <span>Available for Immediate Consultation</span>
            </div>
            <p className="section-label contact-reveal" style={{ marginBottom: "14px" }}>Direct Engagement</p>
            <h2
              id="contact-heading"
              className="font-heading text-[clamp(36px,4.5vw,58px)] text-[#FFF4E5] font-black tracking-tight contact-reveal"
              style={{ lineHeight: "1.2", letterSpacing: "-0.015em", marginBottom: "24px" }}
            >
              {contact.label}
            </h2>
            <p className="text-[#F7E4C8] text-base sm:text-lg font-semibold contact-reveal" style={{ lineHeight: "2", marginBottom: "36px" }}>
              {contact.intro}
            </p>

            <div className="contact-reveal">
              <div style={{ marginBottom: "28px" }}>
                <p className="text-xs tracking-[0.18em] uppercase text-[#FF8533] font-sans font-black" style={{ marginBottom: "6px" }}>
                  Email
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="text-[#FFF4E5] text-base font-bold hover:text-[#FF5A00] transition-colors no-underline break-all focus-visible:outline-[#FF5A00]"
                  aria-label="Send us an email"
                >
                  {site.email}
                </a>
              </div>

              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#FF8533] font-sans font-black" style={{ marginBottom: "8px" }}>
                  Direct WhatsApp Contact
                </p>
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello Dr. G. Nalinipriya & AI Biz Champ team, I want to inquire about your AI services.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 px-5 py-3.5 rounded-xl bg-[#141414] border-2 border-[#FF5A00] text-[#FFF4E5] hover:bg-[#FF5A00] hover:border-[#FFF4E5] font-black text-base transition-all duration-300 shadow-[0_0_18px_rgba(255,90,0,0.28)] cursor-pointer"
                  aria-label={`Chat directly on WhatsApp with ${site.phone}`}
                >
                  <WhatsAppIcon />
                  <span className="font-black">{site.phone}</span>
                  <span className="text-sm opacity-90 group-hover:translate-x-0.5 transition-transform">↗</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="md:col-span-8 contact-reveal">
            {status === "success" ? (
              <div
                className="flex flex-col items-start justify-center min-h-[380px] p-8 rounded-2xl border-2 border-[#FF5A00] bg-[#141414] shadow-[0_0_32px_rgba(255,90,0,0.25)]"
                role="status"
                aria-live="polite"
              >
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FF5A00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mb-5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                <h3 className="font-heading text-3xl text-[#FFF4E5] font-black mb-3">
                  Message received.
                </h3>
                <p className="text-[#F7E4C8] text-base font-semibold leading-relaxed mb-6">
                  Thank you for reaching out. We will review your enquiry and respond with a considered proposal within one business day.
                </p>
                <button
                  onClick={() => {
                    setStatus("idle");
                    setServerError(null);
                    setForm({ name: "", email: "", phone: "", service: "", message: "" });
                  }}
                  className="text-sm font-sans uppercase font-black tracking-wider text-[#FF5A00] hover:text-[#FFF4E5] hover:underline cursor-pointer"
                >
                  ← Send another enquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-label="Contact form"
                className="relative grid grid-cols-1 md:grid-cols-2 gap-7 bg-[#141414]/95 backdrop-blur-sm p-8 sm:p-10 rounded-2xl border-2 border-[#FF5A00]/85 shadow-[0_12px_40px_rgba(255,90,0,0.2)] hover:shadow-[0_16px_55px_rgba(255,90,0,0.35)] transition-all duration-300 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[#FF5A00] before:to-transparent"
              >
                {/* Name */}
                <div className="form-field">
                  <label htmlFor="contact-name" className="text-sm font-sans uppercase font-black tracking-wider text-[#FFF4E5] block" style={{ marginBottom: "10px" }}>
                    Full Name <span className="text-[#FF5A00]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    className="w-full bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] rounded-xl px-4 py-3.5 text-base font-semibold focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 focus:bg-[#111111] transition-all duration-200 placeholder:text-[#E6CFAF]/70"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-required="true"
                    aria-describedby={errors.name ? "name-error" : undefined}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && (
                    <p id="name-error" className="text-sm font-bold text-[#FF8533] mt-2" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="form-field">
                  <label htmlFor="contact-email" className="text-sm font-sans uppercase font-black tracking-wider text-[#FFF4E5] block" style={{ marginBottom: "10px" }}>
                    Email Address <span className="text-[#FF5A00]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    className="w-full bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] rounded-xl px-4 py-3.5 text-base font-semibold focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 focus:bg-[#111111] transition-all duration-200 placeholder:text-[#E6CFAF]/70"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-required="true"
                    aria-describedby={errors.email ? "email-error" : undefined}
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-sm font-bold text-[#FF8533] mt-2" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Contact Number / Phone */}
                <div className="form-field">
                  <label htmlFor="contact-phone" className="text-sm font-sans uppercase font-black tracking-wider text-[#FFF4E5] block" style={{ marginBottom: "10px" }}>
                    Contact Number / Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    className="w-full bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] rounded-xl px-4 py-3.5 text-base font-semibold focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 focus:bg-[#111111] transition-all duration-200 placeholder:text-[#E6CFAF]/70"
                    placeholder="+91 99949 65489"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="text-sm font-bold text-[#FF8533] mt-2" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Service */}
                <div className="form-field">
                  <label htmlFor="contact-service" className="text-sm font-sans uppercase font-black tracking-wider text-[#FFF4E5] block" style={{ marginBottom: "10px" }}>
                    Service of Interest
                  </label>
                  <select
                    id="contact-service"
                    name="service"
                    className="w-full bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] rounded-xl px-4 py-3.5 text-base font-semibold focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 focus:bg-[#111111] transition-all duration-200 cursor-pointer"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    aria-label="Select a service"
                  >
                    <option value="" className="bg-[#141414] text-[#F7E4C8]">Select a service (optional)</option>
                    {contact.serviceOptions.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#141414] text-[#FFF4E5]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div className="form-field md:col-span-2">
                  <label htmlFor="contact-message" className="text-sm font-sans uppercase font-black tracking-wider text-[#FFF4E5] block" style={{ marginBottom: "10px" }}>
                    Message <span className="text-[#FF5A00]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    className="w-full bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] rounded-xl p-4 text-base font-semibold focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 focus:bg-[#111111] transition-all duration-200 placeholder:text-[#E6CFAF]/70 resize-y min-h-[130px]"
                    placeholder="Describe your project, objectives, or required deliverables..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    aria-required="true"
                    aria-describedby={errors.message ? "message-error" : undefined}
                    aria-invalid={!!errors.message}
                  />
                  {errors.message && (
                    <p id="message-error" className="text-sm font-bold text-[#FF8533] mt-1.5" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Server Error Alert */}
                {serverError && (
                  <div className="md:col-span-2 p-4 rounded-xl bg-red-500/15 border-2 border-red-500/60 text-red-300 text-sm font-bold leading-relaxed flex items-center gap-3" role="alert">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-red-400" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{serverError}</span>
                  </div>
                )}

                {/* Submit & WhatsApp */}
                <div className="md:col-span-2 flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="btn btn--primary rounded-xl cursor-pointer"
                    aria-label="Submit contact form"
                  >
                    <span>
                      {status === "submitting" ? "Sending..." : "Send Message"}
                    </span>
                    {status !== "submitting" && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    )}
                  </button>

                  <a
                    href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello Dr. G. Nalinipriya & AI Biz Champ team, I want to inquire about your AI services.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl border-2 border-[#FF5A00] bg-[#090909] text-[#FFF4E5] hover:bg-[#FF5A00] hover:border-[#FFF4E5] font-black text-sm tracking-wider uppercase transition-all duration-300 shadow-sm cursor-pointer"
                    aria-label={`Chat on WhatsApp with ${site.phone}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] group-hover:bg-[#FFF4E5] animate-pulse" />
                    <WhatsAppIcon />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    </svg>
  );
}
