"use client"


import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "../../data/profile";

export default function Contact() {
  return (
    <section id="contact" className="py-28 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <p className="text-violet-400 text-sm font-medium mb-6">
          GET IN TOUCH
        </p>

        <h2 className="text-5xl md:text-7xl font-semibold tracking-tight max-w-4xl">
          Have an idea?
          <span className="text-gray-500"> Let's build it.</span>
        </h2>

        <a
          href={`mailto:${profile.email}`}
          className="inline-flex items-center gap-3 mt-12 bg-white text-black px-7 py-4 rounded-full hover:bg-violet-500 hover:text-white transition"
        >
          Start a conversation <ArrowUpRight size={18} />
        </a>

        <div className="flex flex-wrap gap-7 mt-24 pt-8 border-t border-white/10">

          <a href={profile.links.github} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 text-gray-400 hover:text-white">
            {/*<Github size={18} /> GitHub*/}
          </a>

          <a href={profile.links.linkedin} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 text-gray-400 hover:text-white">
            
          </a>

          <a href={`mailto:${profile.email}`}
            className="flex items-center gap-2 text-gray-400 hover:text-white">
            <Mail size={18} /> Email
          </a>

        </div>

        <p className="text-gray-600 text-sm mt-16">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>

      </div>
    </section>
  );
}
