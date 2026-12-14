"use client"
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { profile } from "../../data/profile";

export default function Hero() {
  return (
    <section className="min-h-[85vh] flex items-center">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 w-full">

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-3 mb-10">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-sm text-gray-500">
              Available for opportunities
            </span>
          </div>

          <p className="text-violet-600 font-medium mb-5">
            Hello, I'm {profile.name}
          </p>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight leading-[1.05] max-w-5xl">
            {profile.tagline}
          </h1>

          <p className="text-gray-500 text-lg leading-relaxed max-w-2xl mt-8">
            {profile.description}
          </p>

          <div className="flex flex-wrap gap-4 mt-10">
            <a
              href="#projects"
              className="bg-black text-white rounded-full px-7 py-4 flex items-center gap-2 hover:bg-violet-700 transition"
            >
              Explore my work <ArrowUpRight size={18} />
            </a>

            <a
              href="#about"
              className="border border-gray-200 rounded-full px-7 py-4 flex items-center gap-2 hover:bg-gray-50 transition"
            >
              Discover more <ArrowDown size={18} />
            </a>
          </div>

        </motion.div>
      </div>
    </section>
  );
}
