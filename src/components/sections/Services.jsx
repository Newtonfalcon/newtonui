"use client";

import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { useUIStore } from "@/engine/store";
import { services } from "@/data/services";

function Visual({ word }) {
  return (
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-surface">
      <span className="absolute left-[12%] top-[14%] size-10 rounded-full bg-accent" />
      <span className="absolute bottom-[16%] right-[14%] size-14 rounded-full border-[10px] border-accent/30" />
      <span className="absolute right-[18%] top-[18%] size-4 rounded-full bg-ink" />
      <span className="relative bg-ink px-6 py-3 text-5xl font-semibold tracking-tight text-white shadow-xl md:text-6xl">
        {word}
      </span>
    </div>
  );
}

export default function Services() {
  const contactVisible = useUIStore((state) => state.preferences.sections.contact.visible);
  return (
    <section id="services" className="px-4 py-[calc(4rem*var(--space))] sm:px-6 md:px-10 md:py-[calc(6rem*var(--space))]">
      <div className="flex items-end justify-between border-b border-dashed border-fg/20 pb-6 text-sm font-medium">
        <h2>Services</h2>
        <span>What I do</span>
      </div>

      <ul>
        {services.map((s) => (
          <li
            key={s.title}
            className="grid gap-6 border-b border-dashed border-fg/20 py-8 md:grid-cols-[1fr_1fr_1.3fr] md:gap-10 md:py-10"
          >
            <div className="flex flex-col justify-between gap-8">
              <h3 className="text-lg font-medium uppercase tracking-tight">{s.title}</h3>
              <a
                href={contactVisible ? "#contact" : `mailto:${profile.email}`}
                className="inline-flex w-fit items-center gap-2 bg-accent px-5 py-3 text-xs font-medium uppercase text-accent-fg transition hover:bg-ink hover:text-white"
              >
                Contact me <ArrowUpRight size={14} />
              </a>
            </div>
            <div className="flex flex-col justify-between gap-6">
              <p className="max-w-xs leading-relaxed">{s.description}</p>
              <p className="text-sm text-fg/50">{s.tags.join(", ")}</p>
            </div>
            <Visual word={s.word} />
          </li>
        ))}
      </ul>
    </section>
  );
}