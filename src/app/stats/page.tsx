import { allProjects, publicProjects, allNotes, allArticles } from "@/lib/content";
import { profile, impactMetrics } from "@/lib/profile";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";

const totalCommits = allProjects.reduce((sum, p) => sum + (p.commits ?? 0), 0);

const stats = [
  {
    value: publicProjects.length.toString(),
    label: "Open-source repos",
    sub: "published projects",
  },
  {
    value: totalCommits.toLocaleString(),
    label: "Total commits",
    sub: "across all repos",
  },
  // The two non-repo headline metrics, from the one source in profile.ts.
  ...impactMetrics.slice(0, 2).map(({ value, label, sub }) => ({ value, label, sub })),
  {
    value: (allArticles.length + allNotes.length).toString(),
    label: "Articles & notes",
    sub: "published writing",
  },
  { value: profile.company, label: "Current company", sub: profile.tenure },
];

export default function StatsPage() {
  return (
    <main className="flex-1">
      <Section label="// numbers" title="By the numbers" titleAs="h1">
        <p className="mb-10 max-w-2xl text-fg-muted">
          A snapshot of open-source work, production systems, and engineering
          output.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s, i) => (
            <Reveal key={`${s.label}-${s.sub}`} delay={(i % 3) * 0.06}>
              <div className="card-surface flex flex-col gap-1 p-6">
                {/* Literal spaces: give Pagefind's static-HTML excerpt extraction word
                    boundaries between these three adjacent spans (e.g. "5,327Total
                    commitsacross all repos" with no spaces) — invisible visually,
                    Flexbox ignores whitespace-only text nodes for layout. */}
                <span className="font-mono text-3xl font-bold text-accent">
                  {s.value}
                </span>{" "}
                <span className="font-medium text-fg">{s.label}</span>{" "}
                <span className="font-mono text-xs text-fg-subtle">
                  {s.sub}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </main>
  );
}
