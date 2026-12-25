export interface SkillGroup {
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface CourseItem {
  code: string;
  title: string;
  focus: string;
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: "01",
    title: "Web Development",
    summary:
      "Modern React and TypeScript frontends paired with server routes, schema validation, and responsive styling.",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "JavaScript (ES2024)",
      "Tailwind CSS",
      "HTML5 & Semantic Markup",
      "Node.js",
      "TanStack Query",
      "Vite",
      "Zod",
      "REST APIs",
    ],
  },
  {
    index: "02",
    title: "Systems & Databases",
    summary:
      "Relational modeling, access control, offline browser persistence, and server-side automation workflows.",
    items: [
      "PostgreSQL",
      "Supabase",
      "Row-Level Security (RLS)",
      "Supabase Edge Functions",
      "IndexedDB (Dexie)",
      "SQL & Database RPCs",
      "pg_cron Jobs",
      "Vercel AI SDK",
      "Authentication & RBAC",
      "Resend Email Automation",
    ],
  },
  {
    index: "03",
    title: "UI & UX Design",
    summary:
      "Interface architecture, editorial typography, accessible interaction patterns, and purposeful web motion.",
    items: [
      "Figma",
      "Design Systems",
      "Wireframing & Prototyping",
      "Responsive Layout Systems",
      "Accessibility (WCAG / ARIA)",
      "Motion (Framer Motion)",
      "Radix UI",
      "Typography & Hierarchy",
      "Usability Testing",
    ],
  },
  {
    index: "04",
    title: "Workflow & Tooling",
    summary:
      "Version control, automated testing, deployment pipelines, and structured documentation habits.",
    items: [
      "Git & GitHub",
      "Vercel",
      "Vitest",
      "ESLint",
      "npm & Node Tooling",
      "GitHub CLI",
      "Supabase CLI",
      "Environment & Secret Config",
      "Technical Documentation",
    ],
  },
];

export const COURSEWORK: CourseItem[] = [
  {
    code: "IT140",
    title: "Web Systems and Technologies",
    focus:
      "Full-stack web architecture, HTTP semantics, responsive layouts, client-server workflows, and deployment.",
  },
  {
    code: "IT131",
    title: "Information Management & Database Systems",
    focus:
      "Relational data modeling, normalization, SQL querying, indexing, transactions, and integrity constraints.",
  },
  {
    code: "IT135",
    title: "Integrative Programming and Technologies",
    focus:
      "Connecting APIs, backend services, authentication boundaries, and heterogeneous components into cohesive systems.",
  },
  {
    code: "IT128",
    title: "Human-Computer Interaction",
    focus:
      "Usability heuristics, information architecture, accessible interaction design, and iterative prototype evaluation.",
  },
  {
    code: "CS103",
    title: "Data Structures and Algorithms",
    focus:
      "Algorithmic complexity, trees, graphs, hashing, sorting, and practical problem-solving structures.",
  },
  {
    code: "IT133",
    title: "Systems Analysis and Design",
    focus:
      "Requirements elicitation, process modeling, use-case specification, architecture trade-offs, and project delivery.",
  },
];
