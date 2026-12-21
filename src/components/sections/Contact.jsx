import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";

export default function Contact() {
  return (
    <section id="contact" className="bg-ink px-4 py-[calc(5rem*var(--space))] text-white sm:px-6 md:px-10 md:py-[calc(7rem*var(--space))]">
      <h2 className="display max-w-5xl text-[clamp(2.4rem,8vw,7rem)] font-semibold">
        Have an idea? <span className="text-white/40">Let’s build it.</span>
      </h2>
      <a
        href={`mailto:${profile.email}`}
        className="mt-10 inline-flex items-center gap-3 bg-white px-6 py-4 text-sm font-medium text-black transition hover:bg-accent hover:text-accent-fg"
      >
        Start a conversation <ArrowUpRight size={18} />
      </a>
      <div className="mt-20 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm text-white/60">
        <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
        <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
        <a href={`mailto:${profile.email}`} className="hover:text-white">Email</a>
      </div>
    </section>
  );
}