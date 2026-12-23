/**
 * Static profile data — single source of truth for identity, headline, skills,
 * achievements, and links. Mirrors the locked résumé / LinkedIn / GitHub / Naukri pack.
 * Every value is real and defensible; honest "Co-built" register preserved.
 */
import { publicProjects } from "@/lib/content";

export const profile = {
  name: "Sairam Ugge",
  role: "Senior Associate Engineer (GenAI & Backend)",
  company: "Ascendion",
  tenure: "Jun 2024 – Present",
  location: "Hyderabad, India",
  // Structured location for JSON-LD (single source — keep in sync with `location`).
  locationCity: "Hyderabad",
  locationCountry: "IN",
  headline:
    "I build production multi-agent LLM systems and the event-driven backends behind them.",
  subhead:
    "At Ascendion I work on AAVA, an agent orchestration platform. Outside work, I build open-source AI infrastructure in the open.",
  // One sentence, shared by llms.txt and the Markdown twin of the homepage.
  availability:
    "Based in Hyderabad, India. Happy to connect with people building agents and backend systems.",
  email: "uggesairam0000@gmail.com",
  calendlyUrl: "https://calendly.com/sairamugge/30min",
  links: {
    github: "https://github.com/sairam0424",
    linkedin: "https://linkedin.com/in/sairam0424",
    // Real npm publisher account (registry-verified: maintainer of mindforge-cc,
    // @context-os/*, @ag-bash/*, 24 packages total) — username differs from the
    // GitHub/PyPI handle, this is npm's own account name.
    npm: "https://www.npmjs.com/~sairamugge-0000",
    // Real PyPI maintainer account (verified via the "1 maintainer" listing on
    // https://pypi.org/project/trelix/ — its project_urls point back to
    // github.com/sairam0424/trelix).
    pypi: "https://pypi.org/user/Sairam0000/",
    // Real Dev.to profile — its own website_url field points back to this site.
    devto: "https://dev.to/sai_ram_0000",
    substack: "https://sairam0000.substack.com",
    resume: "/resume",
  },
  githubUser: "sairam0424",
} as const;

/** Headline metrics for the above-the-fold impact strip (all real and public: no
 *  employer usage or performance figures).
 *  The repo count is DERIVED from the content layer (publicProjects.length), not hand-typed,
 *  so it can never drift from the actual published projects — structurally pinning the
 *  one banner number the audit flagged as un-sourced. */
export const impactMetrics: {
  value: string;
  label: string;
  sub: string;
  href: string;
}[] = [
  {
    value: "Top 500",
    label: "finalist",
    sub: "Scaler x Wispr Flow",
    href: "/about",
  },
  {
    value: "250–300",
    label: "students mentored",
    sub: "DSA",
    href: "/about",
  },
  {
    value: `${publicProjects.length}`,
    label: "open-source repos",
    sub: "AI infrastructure",
    href: "/projects",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "Go", "TypeScript"] },
  {
    group: "GenAI",
    items: [
      "LLM Agent Orchestration",
      "Multi-Agent Systems",
      "RAG",
      "Prompt Engineering",
      "crewAI",
      "Vector DBs & Embeddings",
    ],
  },
  {
    group: "Backend & Distributed",
    items: [
      "FastAPI",
      "gRPC",
      "REST",
      "GraphQL",
      "Microservices",
      "Event-Driven",
    ],
  },
  {
    group: "Data & Messaging",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "ChromaDB",
      "Apache Kafka",
      "Redis Streams",
      "SSE",
      "WebSockets",
    ],
  },
  {
    group: "Cloud & Ops",
    items: [
      "AWS",
      "Docker",
      "Kubernetes",
      "CI/CD",
      "OpenTelemetry",
      "Prometheus",
      "Grafana",
    ],
  },
  { group: "Frontend", items: ["React", "Angular", "Next.js", "Tailwind CSS"] },
];

export const achievements = [
  {
    title: "Scaler x Wispr Flow hackathon",
    detail: "BolDiary · Top 500 finalist · 1 lakh+ registrations",
  },
  { title: "iQOO Builders Cup 2026", detail: "Kaan · Top 100 of 1 lakh+ entrants" },
  { title: "Google Code Jam 2023", detail: "Rank 3,687" },
  { title: "Meta Hacker Cup 2022", detail: "4,048 / 70,000+" },
  { title: "Institute Rank 1", detail: "GeeksforGeeks & InterviewBit" },
  {
    title: "Mentored 250–300 students",
    detail: "Data Structures & Algorithms",
  },
];

/** The single canonical résumé PDF (lives in /public/resume). */
export const resumeVariants = [
  {
    label: "Sairam Resume",
    file: "/resume/Sairam_Resume_1.pdf",
    tag: "Backend & GenAI",
  },
];
