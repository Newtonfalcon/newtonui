import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section id="work" className="bg-mist px-4 py-16 sm:px-6 md:px-10 md:py-24">
      <div className="flex items-end justify-between border-b border-dashed border-black/20 pb-6 text-sm font-medium">
        <h2>Selected work</h2>
        <span>{projects.length} projects</span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {projects.map((p) => {
          const live = p.link !== "#";
          const Tag = live ? "a" : "div";
          return (
            <Tag
              key={p.name}
              {...(live ? { href: p.link, target: "_blank", rel: "noreferrer" } : {})}
              className="group flex min-h-80 flex-col justify-between bg-white p-6 transition-colors hover:bg-ink hover:text-white"
            >
              <div className="flex items-start justify-between gap-4 text-sm">
                <span className="text-black/50 group-hover:text-white/60">{p.category}</span>
                {live ? (
                  <ArrowUpRight size={20} />
                ) : (
                  <span className="rounded-full bg-mist px-3 py-1 text-xs text-black/60">In progress</span>
                )}
              </div>
              <div>
                <h3 className="display text-4xl font-semibold">{p.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-black/60 group-hover:text-white/70">{p.description}</p>
                <p className="mt-5 text-xs text-black/50 group-hover:text-white/60">{p.technologies.join(", ")}</p>
              </div>
            </Tag>
          );
        })}
      </div>
    </section>
  );
}