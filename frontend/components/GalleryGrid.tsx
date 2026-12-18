"use client";
import { isUploaded, mediaSrc } from "@/components/media";
import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";

type Shape = "CARRE" | "STILETTO" | "RONDE" | "BALLERINE" | "AMANDE";

export type GalleryItem = {
  id: number;
  title: string;
  mediaUrl: string;
  mediaType: "PHOTO" | "VIDEO";
  category: string;
  shape: Shape;
};

const SHAPE_LABELS: Record<Shape, string> = {
  AMANDE: "Amande",
  BALLERINE: "Ballerine",
  CARRE: "Carrée",
  STILETTO: "Stiletto",
  RONDE: "Ronde",
};

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<Shape | "ALL">("ALL");

  if (items.length === 0) {
    return <p className="mt-10 text-center text-ink/50">Les réalisations arrivent bientôt.</p>;
  }

  const shapes = (Object.keys(SHAPE_LABELS) as Shape[]).filter((shape) =>
    items.some((item) => item.shape === shape),
  );
  const visible = selected === "ALL" ? items : items.filter((item) => item.shape === selected);

  const buttonClass = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-medium transition ${
      active
        ? "bg-blush-500 text-white"
        : "border border-blush-200 bg-white text-blush-700 hover:bg-blush-50"
    }`;

  return (
    <>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => setSelected("ALL")} className={buttonClass(selected === "ALL")}>
          Tout
        </button>
        {shapes.map((shape) => (
          <button
            key={shape}
            onClick={() => setSelected(shape)}
            className={buttonClass(selected === shape)}
          >
            {SHAPE_LABELS[shape]}
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        {visible.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="group relative aspect-square overflow-hidden rounded-2xl bg-blush-100"
          >
            {item.mediaType === "VIDEO" ? (
              <video
                src={mediaSrc(item.mediaUrl)}
                muted
                loop
                playsInline
                autoPlay
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={mediaSrc(item.mediaUrl)}
                unoptimized={isUploaded(item.mediaUrl)}
                alt={item.title}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-110"
              />
            )}
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-blush-700/70 via-transparent to-transparent p-4 opacity-0 transition group-hover:opacity-100">
              <p className="font-medium text-white">{item.title}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </>
  );
}