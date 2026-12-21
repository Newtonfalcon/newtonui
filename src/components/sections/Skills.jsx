import { ArrowUpRight } from "lucide-react";
import { skills } from "@/data/skills";
import { profile } from "@/data/profile";

function Card({ group }) {
  return (
    <div className="flex flex-col justify-between gap-8 bg-card p-6 shadow-sm shadow-black/5">
      <h3 className="text-lg font-medium tracking-tight">{group.category}</h3>
      <ul className="flex flex-wrap gap-2">
        {group.items.map((i) => (
          <li key={i} className="rounded-full bg-surface px-3 py-1.5 text-xs font-medium">{i}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Skills() {
  const left = skills.filter((_, i) => i % 2 === 0);
  const right = skills.filter((_, i) => i % 2 === 1);
  return (
    <section id="skills" className="bg-surface px-4 pb-[calc(4rem*var(--space))] sm:px-6 md:px-10 md:pb-[calc(6rem*var(--space))]">
      <div className="flex items-end justify-between border-b border-dashed border-fg/20 pb-6 text-sm font-medium">
        <h2>Toolkit</h2>
        <span>What I work with</span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="grid gap-4">{left.map((g) => <Card key={g.category} group={g} />)}</div>

        <div className="order-first flex min-h-80 flex-col justify-end bg-ink p-6 text-white md:order-none">
          <p className="mb-auto flex items-center gap-2 text-xs text-white/70">
            <span className="size-1.5 rounded-full bg-green-500" /> Available for projects
          </p>
          <h3 className="display mt-16 text-4xl font-semibold uppercase">Ready to build something?</h3>
          <p className="mt-3 text-sm text-white/60">Tell me the idea. I’ll tell you how I’d ship it.</p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-6 flex items-center justify-between gap-3 bg-white px-4 py-3 text-sm font-medium text-black transition hover:bg-accent hover:text-accent-fg"
          >
            <span className="truncate">{profile.email}</span> <ArrowUpRight size={16} className="shrink-0" />
          </a>
        </div>

        <div className="grid gap-4">{right.map((g) => <Card key={g.category} group={g} />)}</div>
      </div>
    </section>
  );
}