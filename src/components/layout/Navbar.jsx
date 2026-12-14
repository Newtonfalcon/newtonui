
import { ArrowUpRight } from "lucide-react";
import { profile } from "../../data/profile";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-black/5">
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">

        <a href="#" className="font-bold text-xl tracking-tight">
          Newton<span className="text-violet-600">.</span>
        </a>

        <div className="hidden md:flex items-center gap-8 text-sm text-gray-500">
          <a href="#about" className="hover:text-black">About</a>
          <a href="#projects" className="hover:text-black">Projects</a>
          <a href="#skills" className="hover:text-black">Skills</a>
        </div>

        <a
          href={`mailto:${profile.email}`}
          className="flex items-center gap-2 bg-black text-white px-5 py-3 rounded-full text-sm hover:bg-violet-700 transition"
        >
          Let's talk <ArrowUpRight size={16} />
        </a>

      </div>
    </nav>
  );
}
