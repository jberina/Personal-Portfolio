export interface FactItem {
  label: string;
  value: string;
}

export interface PillarItem {
  index: string;
  title: string;
  description: string;
}

export interface TimelineItem {
  period: string;
  title: string;
  organization: string;
  description: string;
}

export interface ChannelItem {
  label: string;
  value: string;
  href?: string;
}

export interface ProfileData {
  name: string;
  firstName: string;
  lastName: string;
  monogram: string;
  school: string;
  program: string;
  location: string;
  coordinates: string;
  email: string;
  ojtHours: string;
  ojtTargetStart: string;
  heroIntro: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  facts: FactItem[];
  pillars: PillarItem[];
  marqueeItems: string[];
  timeline: TimelineItem[];
  channels: ChannelItem[];
}

export const PROFILE: ProfileData = {
  name: "James Erdee Berina",
  firstName: "James Erdee",
  lastName: "Berina",
  monogram: "JB",
  school: "Mapúa University, Makati",
  program: "BS Information Technology, 3rd Year",
  location: "Antipolo City, Rizal",
  coordinates: "14.5864° N, 121.1753° E",
  email: "jberina9@gmail.com",
  ojtHours: "480 hours",
  ojtTargetStart: "Open Now · Metro Manila (On-site / Hybrid / Remote)",
  heroIntro:
    "I design and build full-stack web apps, backend systems, and interfaces. I'm a BSIT student at Mapúa University, Makati, and I take on project-based work and collaborations.",
  aboutHeading: "Building software that holds up in practice.",
  aboutParagraphs: [
    "I'm a third-year BS Information Technology student at Mapúa University, Makati. I like taking projects from a blank database schema all the way to a working, responsive interface.",
    "Across independent builds, I work mostly with TypeScript, React, Next.js, and PostgreSQL. I care about keeping data predictable, interactions clear, and the finished app easy to maintain.",
  ],
  facts: [
    {
      label: "Program",
      value: "BS Information Technology, 3rd Year (2024 – 2027)",
    },
    {
      label: "University",
      value: "Mapúa University, Makati",
    },
    {
      label: "Core Focus",
      value: "Full-Stack Web, Systems & Databases, UI / UX",
    },
    {
      label: "Availability",
      value: "Project-based & open to collaborate",
    },
  ],
  pillars: [
    {
      index: "01",
      title: "Web Development",
      description:
        "Type-safe React and Next.js applications engineered with App Router, Vite, Tailwind CSS, and responsive motion that stays fast across desktop and mobile devices.",
    },
    {
      index: "02",
      title: "Systems & Databases",
      description:
        "Relational PostgreSQL schemas, Supabase Row-Level Security, Edge Functions, scheduled background jobs, and offline-first IndexedDB persistence built for reliability.",
    },
    {
      index: "03",
      title: "UI & UX Design",
      description:
        "Structured typography, clear visual hierarchy, keyboard-first flows, and deliberate micro-interactions translated directly from Figma specs into production components.",
    },
  ],
  marqueeItems: [
    "Web Development",
    "Systems & Databases",
    "UI / UX Design",
    "Mapúa University Makati",
    "Open to Collaborate",
  ],
  timeline: [
    {
      period: "2024 – 2027 (Expected)",
      title: "BS Information Technology",
      organization: "Mapúa University, Makati",
      description:
        "Enrolled in 2024 with expected graduation in 2027; completing third-year coursework across web systems, relational database management, integrative programming, human-computer interaction, data structures, and systems analysis.",
    },
    {
      period: "2025 – 2026",
      title: "Full-Stack & AI Systems Builds",
      organization: "Aralin & SukiWash — Independent Projects",
      description:
        "Architected and deployed Aralin, a local-first bilingual AI study workspace with IndexedDB and FSRS scheduling, alongside SukiWash, a multi-role Supabase car wash operations platform with QR check-ins and automated notifications.",
    },
    {
      period: "2024 – Present",
      title: "Web Engineering & UI/UX Practice",
      organization: "Interface Systems & Frontend Architecture",
      description:
        "Focused on bridging design and implementation using TypeScript, Tailwind CSS, Figma prototypes, accessibility testing, and structured state management across client and server boundaries.",
    },
    {
      period: "2022 – 2024",
      title: "Senior High School",
      organization: "FEU Roosevelt Cainta",
      description:
        "Completed senior high school in Cainta, Rizal before starting my BSIT degree at Mapúa University.",
    },
    {
      period: "Open Now",
      title: "OJT / IT Intern",
      organization: "Metro Manila · On-site, Hybrid, or Remote",
      description:
        "Ready to contribute to engineering, web development, or product teams for a 480-hour Mapúa BSIT practicum—comfortable reading existing codebases, shipping features, writing tests, and collaborating in Git workflows.",
    },
  ],
  channels: [
    {
      label: "Location",
      value: "Antipolo City, Rizal",
    },
    {
      label: "GitHub",
      value: "github.com/jberina",
      href: "https://github.com/jberina",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/james-erdee-berina",
      href: "https://www.linkedin.com/in/james-erdee-berina-582093368/",
    },
    {
      label: "Instagram",
      value: "@deeberina",
      href: "https://www.instagram.com/deeberina/",
    },
  ],
};
