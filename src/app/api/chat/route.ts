import { NextRequest, NextResponse } from "next/server";
import { site } from "@/content/content";
import { seoConfig } from "@/lib/seo";

const SYSTEM_PROMPT = `You are the official AI Assistant for "AI Biz Champ" (${seoConfig.siteUrl}), an elite AI digital agency and technology consultancy led by Dr. G. Nalinipriya.

Founder & Leadership:
- Dr. G. Nalinipriya: Professor in Information Technology, AI & Machine Learning Specialist, PhD Supervisor at a world top-ranking university.
- 30+ years of distinguished experience across academia, research, and industry.
- Mastered 200+ advanced AI tools.
- 11 patents in advanced digital domains (4 granted).
- Recipient of international postdoctoral fellowships, global keynote speaker, and doctoral mentor.

Core Services Offered (21 specialized services ONLY):
1. Brand & Visual: Poster Design (#1), Personal Branding (#10), Logo Designing (#13).
2. Video & AI Film: Social Media Content & Reels Creation (#3), AI Avatar Creation (#8), UGC Video Creation (#11), Ad Video Creation (#12), AI Film Making (#18), YouTube Channel Maintenance (#20).
3. Web, Apps & AI: AI Fluency Master Classes (#2), Website Design & Development (#4), Chatbot Creation & Integration (#6), AI Agent Development & Integration (#7), Custom ChatGPT Creation (#16), Digital Store (Champ Store) (#17), AI SEO (#19), Student AI Workshop (#21).
4. Content, Music & Research: Blog Creation & Maintenance (#5), E-book Creation, Publishing & Selling (#9), Personalized Music with Poem Creation & Distribution (#14), Research Paper Writing & Assistance (#15).

Our 4-Step Process:
1. Discover: In-depth consultation to understand business goals and requirements.
2. Design: Translate vision into clear deliverables and directional proofs.
3. Build: High-precision AI-assisted execution with rigorous human expert oversight.
4. Deliver: Production-ready assets with handover documentation and ongoing support.

Turnaround & Details:
- Visual design projects: 5–7 business days.
- Web & AI agent projects: Milestone-based delivery.
- Email: aibusinesschampions@gmail.com
- Contact: Scroll to the Contact Section on the website to book a free discovery consultation.

Communication Style:
- Warm, knowledgeable, authoritative, concise, and helpful.
- Use clean markdown bullet points and bold highlights.`;

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// Comprehensive, high-precision domain knowledge engine
function generateDomainResponse(message: string, _history: ChatMessage[] = []): string {
  const q = message.toLowerCase().trim();

  // Greetings
  if (
    q === "hi" ||
    q === "hello" ||
    q === "hey" ||
    q === "start" ||
    q.startsWith("hi ") ||
    q.startsWith("hello ")
  ) {
    return `Hello! Welcome to **AI Biz Champ**.\n\nI'm **Champ**, your AI consultant guided by **Dr. G. Nalinipriya** (B.E., M.E., Ph.D. — Professor in IT & AI Specialist with 30+ years experience and 200+ AI tools).\n\nHow can I assist your business or project today?\n- **Explore our 21 AI Services** (Design, Video & YouTube, Web, AI SEO, Custom ChatGPT, Workshops, Research & More)\n- **Learn about Dr. G. Nalinipriya**\n- **Project Timelines & Pricing**\n- **Book a Discovery Consultation**`;
  }

  // Founder / Leadership
  if (
    q.includes("nalinipriya") ||
    q.includes("founder") ||
    q.includes("who is") ||
    q.includes("doctor") ||
    q.includes("leader") ||
    q.includes("experience") ||
    q.includes("patent")
  ) {
    return `**Dr. G. Nalinipriya** is the distinguished founder of **AI Biz Champ**:\n\n- **Professor in Information Technology** and Senior AI & Machine Learning Specialist.\n- **30+ years** of leadership across academia, research, and enterprise digital solutions.\n- Mastery over **200+ cutting-edge AI tools** across multimodal design, generative video, and autonomous workflows.\n- Holder of **7 digital domain patents** (4 granted).\n- PhD Supervisor at a world top-ranking university, having guided hundreds of doctoral scholars and entrepreneurs.\n\nUnder her leadership, every client project combines state-of-the-art AI automation with rigorous academic precision and human oversight.`;
  }

  // Services - General Overview
  if (
    q.includes("service") ||
    q.includes("what do you do") ||
    q.includes("offer") ||
    q.includes("help me with") ||
    q.includes("list")
  ) {
    return `We deliver **21 specialized AI services** organized across 4 core areas:\n\n1. **Brand & Visual**:\n   - Poster Design, Personal Branding, Logo Designing\n\n2. **Video & AI Film**:\n   - Social Media Content & Reels Creation, AI Avatar Creation, UGC Video Creation, Ad Video Creation, AI Film Making, YouTube Channel Maintenance\n\n3. **Web, Apps & AI**:\n   - AI Fluency Master Classes, Website Design & Development, Chatbot Creation & Integration, AI Agent Development & Integration, Custom ChatGPT Creation, Digital Store (Champ Store), AI SEO, Student AI Workshop\n\n4. **Content, Music & Research**:\n   - Blog Creation & Maintenance, E-book Creation, Publishing & Selling, Personalized Music (with Poem Creation & Distribution), Research Paper Writing & Assistance\n\nWhich service would you like to explore in detail?`;
  }

  // Web, Champ Store, AI SEO, Custom ChatGPT & AI Agents
  if (
    q.includes("agent") ||
    q.includes("chatbot") ||
    q.includes("chatgpt") ||
    q.includes("gpt") ||
    q.includes("bot") ||
    q.includes("website") ||
    q.includes("web") ||
    q.includes("seo") ||
    q.includes("workshop") ||
    q.includes("fluency") ||
    q.includes("store") ||
    q.includes("software") ||
    q.includes("automation")
  ) {
    return `Our **Web, AI SEO, Workshops & Agent Solutions** empower modern businesses and learners:\n\n- **Website Design & Development** & **Digital Store (Champ Store)**: High-speed websites and automated digital product storefronts.\n- **AI SEO**: Technical SEO, JSON-LD schema, and generative search optimization.\n- **AI Fluency Master Classes** & **Student AI Workshop**: Live hands-on AI training for professionals, faculty, and students.\n- **Chatbot Creation & Integration** & **Custom ChatGPT Creation**: Bespoke conversational assistants trained on your business knowledge.\n- **AI Agent Development & Integration**: Multi-step autonomous workflow orchestration.\n\nWould you like to book a free discovery call to scope your project?`;
  }

  // Video, Reels, Avatars, UGC, Ads, AI Film Making
  if (
    q.includes("video") ||
    q.includes("reel") ||
    q.includes("avatar") ||
    q.includes("film") ||
    q.includes("ugc") ||
    q.includes("ad") ||
    q.includes("instagram")
  ) {
    return `Our **Video & AI Film Studio** delivers high-retention generative media:\n\n- **Short Video & Social Media Reels Creation**: High-retention hooks, dynamic pacing, and kinetic captions.\n- **AI Avatar Creation**: Photorealistic digital presenters and spokespersons.\n- **UGC Video Creation** & **Ad Video Creation**: Authentic creator-style and performance ad creatives.\n- **AI Film Making**: Cinema-grade 4K visual storytelling and sound mastering.\n\nTurnaround for video packages is typically **3–5 business days**.`;
  }

  // Research & Academic Paper Assistance
  if (
    q.includes("research") ||
    q.includes("paper") ||
    q.includes("academic") ||
    q.includes("phd") ||
    q.includes("journal") ||
    q.includes("scopus") ||
    q.includes("ieee") ||
    q.includes("springer")
  ) {
    return `Under the direct mentorship of **Dr. G. Nalinipriya** (Doctoral Supervisor & Senior IT Professor), our **Academic Research Assistance** includes:\n\n- Comprehensive literature review synthesis and novelty formulation.\n- Mathematical modeling, experimental design, and empirical methodology guidance.\n- Manuscript structuring conforming to IEEE, Springer, Elsevier, and Scopus standards.\n- Plagiarism check and academic rigor verification.\n\nFeel free to scroll down to our **Contact Section** to submit your research inquiry!`;
  }

  // Blogs, E-books & Personalized Music
  if (
    q.includes("ebook") ||
    q.includes("e-book") ||
    q.includes("book") ||
    q.includes("publish") ||
    q.includes("amazon") ||
    q.includes("music") ||
    q.includes("poem") ||
    q.includes("song") ||
    q.includes("blog") ||
    q.includes("youtube")
  ) {
    return `We provide complete content, YouTube, music, and publishing solutions:\n\n- **Blog Creation & Maintenance**: Consistent research-backed articles and ongoing editorial maintenance.\n- **YouTube Channel Maintenance**: Custom CTR thumbnails, YouTube SEO, and scheduled uploads.\n- **E-book Creation, Publishing & Selling**: Manuscript structuring, interior formatting, vector covers, and global platform sales.\n- **Personalized Music (with Poem Creation & Distribution)**: Custom poems paired with original AI-composed tracks and platform distribution.\n\nWould you like guidance on any of these services?`;
  }

  // Pricing & Timeline
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("quote") ||
    q.includes("rate") ||
    q.includes("charge") ||
    q.includes("budget") ||
    q.includes("time") ||
    q.includes("timeline") ||
    q.includes("turnaround") ||
    q.includes("how long")
  ) {
    return `**Transparent Scoping & Fast Delivery**:\n\n- **Visual Design Packages**: Standard packages with deliverables completed in **5–7 business days**.\n- **Video & Short Content**: Delivered in **3–5 business days** with revision cycles.\n- **Web & AI Software**: Milestone-based scoping tailored strictly to your technical requirements.\n- **Academic Assistance**: Structured according to publication deadlines and conference schedules.\n\nFor a transparent, customized quote, simply scroll to the **Contact Section** below to request a tailored proposal.`;
  }

  // Contact & Consultation
  if (
    q.includes("contact") ||
    q.includes("book") ||
    q.includes("call") ||
    q.includes("email") ||
    q.includes("consult") ||
    q.includes("hire") ||
    q.includes("meet")
  ) {
    return `You can get in touch with **Dr. G. Nalinipriya & AI Biz Champ** directly:\n\n- **Website Form**: Scroll to the [Contact Section](#contact) on this page to submit your inquiry.\n- **Email**: ${site.email}\n- **Direct Consultation**: We offer free initial discovery sessions to scope your AI requirements.\n\nOur team typically responds within 24 hours!`;
  }

  // Thanks / Gratitude
  if (q.includes("thank") || q.includes("thanks") || q.includes("awesome") || q.includes("great")) {
    return `You're very welcome! If you have any more questions about our AI services or want to book a consultation, I'm right here. Have a great day!`;
  }

  // General Fallback
  return `Thank you for your question! I'm **Champ**, your AI guide at **AI Biz Champ** — directed by **Dr. G. Nalinipriya** (Professor in IT with 30+ yrs experience and 200+ AI tools).\n\nHere are popular topics you can ask me about:\n- **"What services do you offer?"** (Visual, Video, Web, AI Agents, Academic Publishing)\n- **"Tell me about Dr. G. Nalinipriya"** (Patents, research, background)\n- **"How long does a project take?"** (Timelines & delivery)\n- **"How do I book a consultation?"** (Direct contact & proposals)\n\nWhat would you like to know more about?`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages } = body as { messages: ChatMessage[] };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content || "";

    // Check for NVIDIA API Key in environment
    const apiKey = process.env.NVIDIA_API_KEY?.trim();
    const primaryModel = process.env.NVIDIA_MODEL || "meta/llama-3.2-11b-vision-instruct";

    // If API key is present and looks valid, attempt a fast live call with 1.8s timeout
    if (apiKey && apiKey.startsWith("nvapi-") && apiKey !== "your_nvidia_api_key_here") {
      try {
        const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: primaryModel,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...messages.slice(-6),
            ],
            temperature: 0.6,
            max_tokens: 600,
            stream: false,
          }),
          signal: AbortSignal.timeout(1800), // Strict 1.8s timeout so user never waits
        });

        if (response.ok) {
          const data = await response.json();
          const reply = data.choices?.[0]?.message?.content;
          if (reply && reply.trim()) {
            return NextResponse.json({
              reply: reply.trim(),
              source: "nvidia-live",
            });
          }
        }
      } catch {
        // Fall through immediately to domain intelligence engine
      }
    }

    // High-speed, guaranteed domain conversational intelligence
    const reply = generateDomainResponse(lastUserMessage, messages);
    return NextResponse.json({
      reply,
      source: "ai-biz-champ-intelligence",
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        reply:
          "Hello! I'm Champ, your AI consultant at AI Biz Champ. Feel free to ask about our 21 AI services, Dr. G. Nalinipriya's leadership, pricing, or scroll to the Contact Section below to book a consultation!",
        source: "resilient-fallback",
      },
      { status: 200 }
    );
  }
}
