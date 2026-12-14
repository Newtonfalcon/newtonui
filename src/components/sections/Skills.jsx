"use client"
import { skills } from "../../data/skills";

export default function Skills() {
  return (
    <section id="skills" className="py-28 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <p className="text-violet-600 text-sm font-medium mb-5">
          EXPERTISE
        </p>

        <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mb-16">
          My technical toolkit.
        </h2>

        <div className="grid md:grid-cols-2 gap-x-20">
          {skills.map((group) => (
            <div
              key={group.category}
              className="py-8 border-t border-gray-200"
            >
              <h3 className="text-xl font-semibold mb-6">
                {group.category}
              </h3>

              <div className="flex flex-wrap gap-3">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="border border-gray-200 rounded-full px-5 py-3 text-sm hover:bg-black hover:text-white transition cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
