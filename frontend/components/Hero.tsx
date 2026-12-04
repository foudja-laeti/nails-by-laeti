"use client";

import { motion } from "motion/react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blush-50 via-white to-blush-100">
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blush-200/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-blush-300/40 blur-3xl" />

      <div className="relative mx-auto flex min-h-[90vh] max-w-4xl flex-col items-center justify-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-sm uppercase tracking-[0.3em] text-blush-600"
        >
          Nail artist
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-6 font-display text-5xl leading-tight sm:text-7xl"
        >
          Des ongles qui <span className="italic text-blush-500">vous ressemblent</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-6 max-w-xl text-lg font-light text-ink/70"
        >
          Pose gel, construction gel et gainage. Choisissez votre modèle et réservez votre moment en quelques clics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-10 flex flex-col gap-4 sm:flex-row"
        >
          <motion.a
            href="#rdv"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-full bg-blush-500 px-8 py-3 font-medium text-white shadow-lg shadow-blush-300/50"
          >
            Prendre rendez-vous
          </motion.a>
          <motion.a
            href="#tarifs"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-full border border-blush-300 bg-white/70 px-8 py-3 font-medium text-blush-700"
          >
            Voir les tarifs
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}