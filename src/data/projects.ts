export type SchematicKind = "web" | "database" | "design" | "system";

export interface ProjectItem {
  index: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  image: string;
  schematic: SchematicKind;
  tags: string[];
  role: string;
  problem: string;
  stack: string[];
  highlights: string[];
  liveUrl: string;
  sourceUrl: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    index: "01",
    title: "Aralin",
    category: "Web Application / AI Study Workspace",
    year: "2026",
    summary:
      "Local-first AI study workspace for English and Filipino learners that converts PDFs, Markdown, and lecture notes into citation-linked summaries, FSRS spaced-repetition flashcards, rubric-graded quizzes, and printable A4 study handouts stored in IndexedDB with zero login.",
    image: "/projects/aralin.webp",
    schematic: "web",
    tags: ["Next.js 15", "Local-First AI", "FSRS Spaced Repetition"],
    role: "Sole Developer & Product Designer",
    problem:
      "Students reviewing long English and Filipino readings often juggle unverified AI chat summaries, disconnected flashcard decks, and account-gated cloud tools. Aralin anchors every generated takeaway to exact source passages while keeping the entire study library offline-first inside the browser.",
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Vercel AI SDK",
      "Gemini & Claude",
      "Dexie (IndexedDB)",
      "ts-fsrs",
      "unpdf",
      "jsPDF",
      "Zod",
      "Vitest",
    ],
    highlights: [
      "Citation-linked split-pane workspace where clicking any [s#] pill smoothly scrolls the Source Pane to the exact deterministic passage chunk.",
      "Strict English (en) and natural academic Filipino (fil) generation backed by versioned prompts and Zod-validated structured outputs.",
      "Scientific spaced repetition powered by ts-fsrs with 3D spring-flip cards, keyboard-first review shortcuts (Space, 1–4), interval previews, and mastery tracking.",
      "Multiple-choice and rubric-graded short-answer quizzes reporting matched points, missed points, and actionable feedback with an offline local grading fallback.",
      "Lazy-loaded client-side A4 PDF handout export via jsPDF, portable JSON backup/import over Dexie IndexedDB, and signed cookie + IP daily quota protection.",
    ],
    liveUrl: "https://aralin.vercel.app/",
    sourceUrl: "https://github.com/jberina/Aralin",
  },
  {
    index: "02",
    title: "SukiWash",
    category: "Integrative IT System / Full-Stack Platform",
    year: "2026",
    summary:
      "Full-stack neighborhood car wash management platform built for a Makati branch, unifying customer booking, contactless QR check-ins, multi-role floor operations, automated email/SMS reminders, owner analytics, and an AI service assistant.",
    image: "/projects/sukiwash.webp",
    schematic: "system",
    tags: ["React 19 + Vite", "Supabase + RLS", "QR & Edge Functions"],
    role: "Full-Stack Developer & System Architect",
    problem:
      "Neighborhood car wash shops often depend on paper logbooks, verbal bay queues, and manual text updates—leaving vehicle owners unsure about wait times and owners without live revenue or supply visibility. SukiWash brings customer booking, floor execution, and reporting into one secured operational platform.",
    stack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS v4",
      "TanStack Query",
      "Supabase PostgreSQL",
      "Row-Level Security",
      "Edge Functions",
      "pg_cron",
      "html5-qrcode",
      "Recharts",
      "Resend & SMS",
      "Gemini AI",
    ],
    highlights: [
      "Four role-scoped portals (customer, cashier, attendant, and owner) enforced end-to-end through Supabase PostgreSQL Row-Level Security, database RPCs, and schema-only migrations.",
      "Contactless QR booking tickets and bay check-ins built with qrcode.react and html5-qrcode alongside real-time wash queues and Cash / QR Ph payment tracking.",
      "Automated pg_cron reminder scheduling and three Supabase Edge Functions (notify-dispatch, staff-admin, chatbot-query) integrating Resend email, SMS delivery logging, and a Gemini AI assistant.",
      "Owner operations dashboard with Recharts revenue reporting, staff management, chemical inventory tracking, and configurable branch settings.",
      "Resilient delivery architecture that commits core bookings cleanly and preserves in-app inbox notifications even if external email, SMS, or AI providers are unavailable.",
    ],
    liveUrl: "https://sukiwash.vercel.app/",
    sourceUrl: "https://github.com/jberina/SukiWash",
  },
];
