"use client"


import { ArrowUpRight, Code2, BrainCircuit, Rocket } from "lucide-react";
import { motion } from "framer-motion";

const highlights = [
  {
    icon: Code2,
    title: "Software Engineering",
    description: "Building scalable web and mobile applications."
  },
  {
    icon: BrainCircuit,
    title: "Artificial Intelligence",
    description: "Exploring LLMs, RAG, AI agents and machine learning."
  },
  {
    icon: Rocket,
    title: "Product Development",
    description: "Turning ideas into useful digital products."
  }
];

export default function About() {
  return (
    <section id="about" className="py-28 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <div className="grid md:grid-cols-2 gap-16">

          <div>
            <p className="text-violet-600 text-sm font-medium mb-5">
              ABOUT ME
            </p>

            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight">
              Engineering ideas into reality.
            </h2>
          </div>

          <div>
            <p className="text-gray-500 text-lg leading-relaxed mb-8">
              I'm an Electrical Engineering graduate and software
              developer interested in building intelligent systems
              and meaningful digital experiences.

              My work spans web development, mobile applications,
              artificial intelligence and automation.
            </p>

            <a
              href="https://github.com/newtonfalcon"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-medium hover:text-violet-600 transition"
            >
              Explore my GitHub <ArrowUpRight size={18} />
            </a>
          </div>

        </div>

        <div className="grid md:grid-cols-3 gap-5 mt-20">
          {highlights.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
                className="border border-gray-100 rounded-2xl p-8 hover:border-violet-200 hover:-translate-y-1 transition duration-300"
              >
                <Icon className="text-violet-600 mb-8" size={28} />

                <h3 className="text-xl font-semibold mb-3">
                  {item.title}
                </h3>

                <p className="text-gray-500 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
