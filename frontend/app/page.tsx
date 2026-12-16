import { Suspense } from "react";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import GalleryGrid, { type GalleryItem } from "@/components/GalleryGrid";
import BookingForm from "@/components/BookingForm";

type Prestation = {
  id: number;
  name: string;
  priceCents: number;
  durationMinutes: number;
};

const API_URL = process.env.API_URL ?? "http://localhost:8080";

async function getPrestations(): Promise<Prestation[]> {
  const res = await fetch(`${API_URL}/api/prestations`);
  if (!res.ok) {
    throw new Error("Impossible de charger les prestations");
  }
  return res.json();
}

async function getGallery(): Promise<GalleryItem[]> {
  const res = await fetch(`${API_URL}/api/gallery`);
  if (!res.ok) {
    throw new Error("Impossible de charger la galerie");
  }
  return res.json();
}

function formatPrice(priceCents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(priceCents / 100);
}

async function PrestationList() {
  const prestations = await getPrestations();

  return (
    <ul className="mx-auto mt-14 max-w-2xl divide-y divide-gold-400/40 border-y border-gold-400/40">
      {prestations.map((p) => (
        <li key={p.id} className="flex items-baseline justify-between gap-6 py-6">
          <div>
            <p className="font-display text-2xl font-medium">{p.name}</p>
            <p className="mt-1 text-sm font-light text-ink/60">{p.durationMinutes} min</p>
          </div>
          <p className="font-display text-3xl text-blush-600">{formatPrice(p.priceCents)}</p>
        </li>
      ))}
    </ul>
  );
}

async function GalleryList() {
  const items = await getGallery();
  return <GalleryGrid items={items} />;
}

async function BookingSection() {
  const [prestations, gallery] = await Promise.all([getPrestations(), getGallery()]);
  return <BookingForm prestations={prestations} gallery={gallery} />;
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center">
      <h2 className="font-display text-5xl font-medium">{title}</h2>
      <div className="mx-auto mt-6 h-px w-16 bg-gold-400" />
      <p className="mt-5 font-light text-ink/65">{subtitle}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />

      <section id="tarifs" className="mx-auto max-w-4xl px-6 py-28">
        <SectionTitle title="Mes prestations" subtitle="Des tarifs clairs, sans surprise." />
        <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
          <PrestationList />
        </Suspense>
      </section>

      <section id="galerie" className="bg-blush-50 py-28">
        <div className="mx-auto max-w-5xl px-6">
          <SectionTitle title="Mes réalisations" subtitle="Choisissez votre forme, laissez-vous inspirer." />
          <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
            <GalleryList />
          </Suspense>
        </div>
      </section>

      <section id="rdv" className="mx-auto max-w-3xl px-6 py-28">
        <SectionTitle
          title="Prendre rendez-vous"
          subtitle="Choisissez votre créneau, je confirme votre demande rapidement."
        />
        <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
          <BookingSection />
        </Suspense>
      </section>
    </main>
  );
}