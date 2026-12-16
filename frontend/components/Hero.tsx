"use client";

import Image from "next/image";
import { MotionConfig, motion } from "motion/react";

const HERO_VIDEO = "/gallery/almond3.mp4";
const HERO_POSTER = "/gallery/almond1.jpeg";

const LINES = ["Des mains", "qui se remarquent"];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative isolate overflow-hidden bg-pearl">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-40 -z-10 h-[40rem] w-[40rem] rounded-full bg-blush-200/60 blur-3xl"
        />

        <div className="mx-auto grid min-h-[92vh] max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="font-display text-6xl font-medium leading-[0.95] tracking-tight sm:text-8xl">
              {LINES.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-3">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.2 + index * 0.18, ease: EASE }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}
              style={{ originX: 0 }}
              className="mt-8 h-px w-24 bg-gold-400"
            />

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.1 }}
              className="mt-8 max-w-md text-lg font-light leading-relaxed text-ink/75"
            >
              Pose gel, construction gel et gainage, sur rendez-vous. Amande, stiletto,
              ballerine, carrée ou ronde : choisissez la forme qui vous ressemble.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.3 }}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
            >
              <motion.a
                href="#rdv"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-full bg-blush-500 px-9 py-4 font-medium text-white shadow-xl shadow-blush-500/30 transition-colors hover:bg-blush-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-600"
              >
                Prendre rendez-vous
              </motion.a>
              <a
                href="#tarifs"
                className="border-b border-gold-400 pb-1 font-medium text-ink transition-colors hover:border-blush-500 hover:text-blush-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush-600"
              >
                Voir les tarifs
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.3, delay: 0.3, ease: EASE }}
            className="relative mx-auto aspect-[3/4] w-full max-w-md"
          >
            <div
              aria-hidden
              className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full border border-gold-400/70"
            />
            <div className="relative h-full w-full overflow-hidden rounded-t-full bg-blush-100 shadow-2xl shadow-blush-700/25">
              <Image
                src={HERO_POSTER}
                alt="Réalisation Nails by Laeti"
                fill
                sizes="(min-width: 1024px) 28rem, 90vw"
                className="object-cover"
              />
              <video
                src={HERO_VIDEO}
                poster={HERO_POSTER}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
              />
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}