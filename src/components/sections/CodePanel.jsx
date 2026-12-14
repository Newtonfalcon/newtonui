"use client";

import { useEffect, useState } from "react";

const lines = [
  "// newton.config.js",
  "const newton = {",
  '  name: "Newton Oyagha",',
  '  role: "Software Developer & AI/ML Engineer",',
  '  stack: ["Next.js", "Python", "LLMs"],',
  '  location: "Nigeria",',
  "  openToWork: true,",
  "};",
  "",
  "function build(idea) {",
  "  const plan = think(idea);",
  "  return ship(plan);",
  "}",
];

const token = /("[^"]*"|\/\/.*|\b(?:const|function|return|true)\b)/g;

function Line({ text }) {
  return text.split(token).map((part, i) => {
    if (!part) return null;
    let cls = "text-white/85";
    if (part.startsWith("//")) cls = "text-white/35";
    else if (part.startsWith('"')) cls = "text-emerald-400";
    else if (/^(const|function|return|true)$/.test(part)) cls = "text-pink-400";
    return <span key={i} className={cls}>{part}</span>;
  });
}

export default function CodePanel() {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= lines.length) {
          clearInterval(id);
          return n;
        }
        return reduce ? lines.length : n + 1;
      });
    }, 160);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-sm bg-ink font-mono text-[11px] leading-6 sm:text-sm sm:leading-7">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="ml-3 text-xs text-white/40">newton.config.js</span>
      </div>
      <pre className="min-h-[19rem] overflow-x-auto px-4 py-5 sm:min-h-[22rem] sm:px-6" aria-label="Code sample about Newton">
        {lines.slice(0, shown).map((l, i) => (
          <div key={i} className="flex gap-4">
            <span className="w-5 shrink-0 select-none text-right text-white/20">{i + 1}</span>
            <code>
              <Line text={l} />
              {i === shown - 1 && <span className="caret ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 bg-violet" />}
            </code>
          </div>
        ))}
      </pre>
      <div className="absolute bottom-4 right-4 hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-black sm:flex">
        <span className="size-2 rounded-full bg-green-500" /> Available for projects
      </div>
    </div>
  );
}