import { projects } from "@/data/projects";
import { skills } from "@/data/skills";

const stack = ["Next.js", "React", "Node.js", "Python", "PyTorch", "LangChain", "Firebase", "MongoDB"];

export default function Stats() {
  const tools = skills.reduce((n, g) => n + g.items.length, 0);
  const ai = skills.find((g) => g.category.startsWith("AI"))?.items.length ?? 0;

  return (
    <section className="bg-ink px-4 pt-[calc(3rem*var(--space))] text-white sm:px-6 md:px-10 md:pt-[calc(4rem*var(--space))]">
      <p className="text-center text-sm text-white/70">
        <span className="text-white">Built with a modern stack</span>, shipped for real users
      </p>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-lg font-semibold tracking-tight text-white/60 md:text-2xl">
        {stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <div className="mx-auto mt-14 max-w-5xl bg-card text-fg">
        <div className="grid items-center gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:p-8">
          <div>
            <p className="display text-[clamp(4rem,14vw,9rem)] font-semibold">{projects.length}+</p>
            <p className="mt-2 text-xl font-medium tracking-tight md:text-2xl">Products built &amp; launched</p>
          </div>
          <div className="relative flex items-center justify-center gap-3 bg-ink p-8 text-white">
            {["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((c) => (
              <span key={c} className={`absolute size-1.5 bg-white ${c}`} />
            ))}
            <p className="display text-5xl font-semibold md:text-6xl">{ai}</p>
            <p className="max-w-[9rem] text-sm leading-snug text-white/70">
              AI &amp; ML tools in the toolkit, out of {tools} total
            </p>
          </div>
        </div>
        <div className="barcode h-40 bg-ink md:h-64" aria-hidden="true" />
      </div>
      <div className="h-[calc(3rem*var(--space))] md:h-[calc(4rem*var(--space))]" />
    </section>
  );
}