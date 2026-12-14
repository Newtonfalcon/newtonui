import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="bg-ink px-4 pb-8 text-xs text-white/40 sm:px-6 md:px-10">
      © {profile.name}. All rights reserved.
    </footer>
  );
}