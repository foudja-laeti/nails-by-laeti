"use client";

import { motion } from "motion/react";

const links = [
  { href: "#tarifs", label: "Tarifs" },
  { href: "#galerie", label: "Réalisations" },
  { href: "#rdv", label: "Rendez-vous" },
];

export default function Navbar() {
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-50 border-b border-blush-100 bg-white/70 backdrop-blur-md"
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#" className="font-display text-2xl">
          Nails <span className="italic text-blush-500">by Laeti</span>
        </a>

        <ul className="hidden items-center gap-8 text-sm font-medium sm:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition hover:text-blush-500">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#rdv"
          className="rounded-full bg-blush-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-blush-600"
        >
          Réserver
        </a>
      </nav>
    </motion.header>
  );
}