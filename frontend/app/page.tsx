import { Suspense } from "react";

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

function formatPrice(priceCents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(priceCents / 100);
}

async function PrestationList() {
  const prestations = await getPrestations();

  return (
    <ul className="mt-4 space-y-3">
      {prestations.map((p) => (
        <li key={p.id} className="flex justify-between rounded-lg border p-4">
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-gray-500">{p.durationMinutes} min</p>
          </div>
          <p className="font-semibold">{formatPrice(p.priceCents)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Nails by Laeti</h1>
      <h2 className="mt-8 text-xl font-semibold">Mes prestations</h2>
      <Suspense fallback={<p className="mt-4 text-gray-500">Chargement des prestations...</p>}>
        <PrestationList />
      </Suspense>
    </main>
  );
}