"use client"


import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { projects } from "../../data/projects";

export default function Projects() {
  return (
    <section id="projects" className="py-28 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <div className="flex flex-wrap justify-between items-end gap-6 mb-16">
          <div>
            <p className="text-violet-600 text-sm font-medium mb-5">
              SELECTED WORK
            </p>

            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight">
              Things I've built.
            </h2>
          </div>

          <p className="text-gray-500 max-w-sm">
            A selection of products and engineering projects
            I've worked on.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <motion.article
              key={project.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border border-gray-100 rounded-3xl p-8 md:p-10 flex flex-col min-h-[330px] hover:shadow-xl hover:shadow-black/5 transition"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm text-violet-600 font-medium">
                  {project.category}
                </span>

                <span className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center">
                  <ArrowUpRight size={18} />
                </span>
              </div>

              <div className="mt-auto pt-16">
                <h3 className="text-3xl font-semibold mb-4">
                  {project.name}
                </h3>

                <p className="text-gray-500 leading-relaxed mb-7">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs bg-gray-100 rounded-full px-3 py-2"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {project.link !== "#" && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 mt-6 text-sm font-medium hover:text-violet-600"
                  >
                    View project <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
