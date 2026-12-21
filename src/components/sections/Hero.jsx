import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import CodePanel from "./CodePanel";

export default function Hero() {
  return (
    <section className="px-4 pt-20 sm:px-6 md:px-10 md:pt-10">
      <div className="relative">
        {/* Headline: stacked below lg, split either side of the portrait on lg+ */}
        <h1 className="display relative z-0 text-[clamp(2.6rem,13vw,5rem)] font-semibold uppercase lg:absolute lg:inset-x-0 lg:top-2 lg:flex lg:justify-between lg:text-[clamp(3rem,9.2cqw,9rem)]">
          <span className="block">Coding the</span>
          <span className="block">future</span>
        </h1>

        <a
          href={`mailto:${profile.email}`}
          className="mt-6 inline-flex items-center gap-2 bg-accent px-5 py-4 text-sm font-medium text-accent-fg transition hover:bg-ink hover:text-white lg:hidden"
        >
          {profile.email} <ArrowUpRight size={16} />
        </a>

        {/* Portrait overlaps the top of the code panel */}
        <div
          className="relative z-20 mx-auto -mb-[34%] mt-4 w-[82%] max-w-[560px] sm:w-[62%] lg:-mb-[23%] lg:mt-0 lg:w-[46%]"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, #000 72%, transparent 100%)",
          }}
        >
          <Image
            src="/newton.png"
            alt={`Portrait of ${profile.name}`}
            width={1005}
            height={1565}
            priority
            sizes="(min-width: 1024px) 46vw, (min-width: 640px) 62vw, 82vw"
            className="h-auto w-full"
          />
        </div>

        <div className="relative z-10">
          <a
            href={`mailto:${profile.email}`}
            className="absolute bottom-full left-0 z-30 mb-5 hidden items-center gap-2 bg-accent px-5 py-4 text-sm font-medium text-accent-fg transition hover:bg-ink hover:text-white lg:inline-flex"
          >
            {profile.email} <ArrowUpRight size={16} />
          </a>
          <CodePanel />
        </div>
      </div>
    </section>
  );
}