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
    <ul className="mt-10 grid gap-4 sm:grid-cols-2">
      {prestations.map((p) => (
        <li
          key={p.id}
          className="flex items-center justify-between rounded-2xl border border-blush-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-blush-200/50"
        >
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-ink/50">{p.durationMinutes} min</p>
          </div>
          <p className="font-display text-2xl text-blush-600">{formatPrice(p.priceCents)}</p>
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
export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />

      <section id="tarifs" className="mx-auto max-w-4xl px-6 py-24">
        <h2 className="text-center font-display text-4xl">Mes prestations</h2>
        <p className="mt-3 text-center font-light text-ink/60">Des tarifs clairs, sans surprise.</p>
        <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
          <PrestationList />
        </Suspense>
      </section>

      <section id="galerie" className="bg-blush-50 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center font-display text-4xl">Mes réalisations</h2>
          <p className="mt-3 text-center font-light text-ink/60">Un aperçu de mon univers.</p>
          <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
            <GalleryList />
          </Suspense>
        </div>
      </section>
            <section id="rdv" className="mx-auto max-w-3xl px-6 py-24">
        <h2 className="text-center font-display text-4xl">Prendre rendez-vous</h2>
        <p className="mt-3 text-center font-light text-ink/60">
          Choisissez votre créneau, je confirme votre demande rapidement.
        </p>
        <Suspense fallback={<p className="mt-10 text-center text-ink/50">Chargement...</p>}>
          <BookingSection />
        </Suspense>
      </section>
    </main>
  );
}