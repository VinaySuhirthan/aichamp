export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  category: string;
  readingTime: string;
  indexable: boolean; // Set to true after user review
  relatedServiceSlugs: string[];
  sections: { heading: string; body: string[] }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "chatbot-vs-ai-agent-for-small-business",
    title: "AI Chatbot vs AI Agent: Which Does Your Business Need?",
    description:
      "Understand the practical difference between a website RAG chatbot, a Custom ChatGPT, and an autonomous AI agent workflow for business automation.",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    author: "Dr. G. Nalinipriya",
    category: "Web, Apps & AI",
    readingTime: "4 min read",
    indexable: false, // TODO: Review draft and set indexable: true when ready
    relatedServiceSlugs: [
      "ai-chatbot-development",
      "ai-agent-development",
      "custom-chatgpt-creation",
    ],
    sections: [
      {
        heading: "1. Website & WhatsApp Chatbots (RAG Assistants)",
        body: [
          "A domain-adapted chatbot answers customer questions directly on your website or WhatsApp Business using Retrieval-Augmented Generation (RAG) grounded in your verified services and FAQs.",
          "It is the fastest starting point when your primary goal is 24/7 customer support, instant service scoping, and automated lead capture.",
        ],
      },
      {
        heading: "2. Custom ChatGPT Assistants for Internal Teams",
        body: [
          "Custom ChatGPT Creation packages your company SOPs, tone guidelines, and templates into a tailored GPT workspace for your internal team.",
          "Instead of repeating long prompts every day, your staff can draft proposals, summarize notes, and format deliverables consistently.",
        ],
      },
      {
        heading: "3. Autonomous AI Agents for Multi-Step Workflows",
        body: [
          "AI Agents go beyond conversation—they plan multi-step tasks, call external APIs, query databases, and trigger workflow actions with human-in-the-loop safeguards.",
          "If your bottleneck is manual coordination across multiple software tools, AI Agent Development & Integration is the right fit.",
        ],
      },
    ],
  },
  {
    slug: "short-videos-vs-reels-vs-ugc-for-growth",
    title: "Short Videos, Reels, or UGC: Choosing the Right AI Video Format",
    description:
      "Compare Short Video Creation, Social Media Reels, UGC Video, and AI Avatars to pick the highest-impact format for your brand.",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    author: "Dr. G. Nalinipriya",
    category: "Video & AI Film",
    readingTime: "4 min read",
    indexable: false, // TODO: Review draft and set indexable: true when ready
    relatedServiceSlugs: [
      "short-video-creation",
      "social-media-reels",
      "ugc-video-creation",
      "ai-avatar-creation",
    ],
    sections: [
      {
        heading: "1. Social Media Reels for Consistent Organic Reach",
        body: [
          "9:16 vertical Reels built with dynamic kinetic subtitles and custom hooks are designed for Instagram and YouTube Shorts feeds where consistent weekly volume matters.",
        ],
      },
      {
        heading: "2. UGC & Ad Videos for Product Conversion",
        body: [
          "UGC Video Creation focuses on relatable, creator-style storytelling for social proof, while Ad Video Creation pairs 3-hook A/B variations with direct-response motion graphics for Meta, YouTube, and LinkedIn campaigns.",
        ],
      },
      {
        heading: "3. AI Avatars for Scalable Spokesperson Updates",
        body: [
          "When you need regular training modules, multilingual explainers, or presenter-led updates without recurring studio shoots, AI Avatar Creation delivers studio-grade lip-sync in 40+ languages.",
        ],
      },
    ],
  },
  {
    slug: "preparing-research-papers-for-ieee-and-scopus",
    title: "Structuring Technical Research Papers for IEEE & Scopus Review",
    description:
      "Key structural checkpoints for doctoral scholars and researchers preparing manuscripts, LaTeX typesetting, and peer-review submissions.",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    author: "Dr. G. Nalinipriya",
    category: "Content, Music & Research",
    readingTime: "4 min read",
    indexable: false, // TODO: Review draft and set indexable: true when ready
    relatedServiceSlugs: [
      "research-paper-assistance",
      "ebook-publishing",
      "blog-creation-maintenance",
    ],
    sections: [
      {
        heading: "1. Clear Novelty & Literature Synthesis",
        body: [
          "Peer reviewers look immediately for how your proposed methodology advances prior work. Organizing a comparative literature table makes gaps and contributions unmistakable.",
        ],
      },
      {
        heading: "2. Mathematical Precision & LaTeX Formatting",
        body: [
          "Clean LaTeX typesetting for equations, figures, and bibliography citations prevents desk rejections and keeps reviewer focus on your technical contribution.",
        ],
      },
      {
        heading: "3. Doctoral Review & Faculty Feedback",
        body: [
          "Under the supervision of Dr. G. Nalinipriya, AI Biz Champ's Research Paper Writing & Assistance service supports scholars with methodology structuring and peer-review rubric checks.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
