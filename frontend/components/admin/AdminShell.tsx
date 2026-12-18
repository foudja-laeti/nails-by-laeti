"use client";

import { useState } from "react";
import AppointmentsDashboard from "@/components/admin/AppointmentsDashboard";
import GalleryManager from "@/components/admin/GalleryManager";

type Tab = "appointments" | "gallery";

const TABS: { value: Tab; label: string }[] = [
  { value: "appointments", label: "Demandes" },
  { value: "gallery", label: "Réalisations" },
];

export default function AdminShell({
  token,
  onLogout,
}: {
  token: string;
  onLogout: (message?: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("appointments");

  return (
    <div className="min-h-screen bg-pearl">
      <header className="sticky top-0 z-20 border-b border-gold-400/40 bg-pearl/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <p className="font-display text-2xl font-medium">Nails by Laeti · Administration</p>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" className="underline">
              Voir le site
            </a>
            <button
              onClick={() => onLogout()}
              className="rounded-full border border-blush-300 px-4 py-1.5 font-medium text-blush-700 hover:bg-blush-50"
            >
              Déconnexion
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-4xl gap-6 px-6">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              aria-current={tab === t.value ? "page" : undefined}
              className={`border-b-2 pb-3 text-sm font-medium transition ${
                tab === t.value
                  ? "border-blush-500 text-blush-700"
                  : "border-transparent text-ink/60 hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <div hidden={tab !== "appointments"}>
        <AppointmentsDashboard token={token} onLogout={onLogout} />
      </div>
      {tab === "gallery" && <GalleryManager token={token} onLogout={onLogout} />}
    </div>
  );
}