"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_URL, UnauthorizedError, adminFetch } from "@/components/admin/api";
import type { AdminAppointment, AppointmentStatus } from "@/components/admin/types";

type Filter = "PENDING" | "CONFIRMED" | "HISTORY" | "ALL";

const POLL_MS = 30_000;

const SHAPE_LABELS: Record<string, string> = {
  AMANDE: "Amande",
  BALLERINE: "Ballerine",
  CARRE: "Carrée",
  STILETTO: "Stiletto",
  RONDE: "Ronde",
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  CANCELLED: "Annulée",
  COMPLETED: "Terminée",
};

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING: "bg-gold-300/50 text-ink",
  CONFIRMED: "bg-blush-500 text-white",
  CANCELLED: "bg-blush-100 text-blush-700",
  COMPLETED: "bg-ink/10 text-ink/70",
};

const EMPTY_MESSAGES: Record<Filter, string> = {
  PENDING: "Aucune demande à traiter pour le moment.",
  CONFIRMED: "Aucun rendez-vous confirmé.",
  HISTORY: "L'historique est vide.",
  ALL: "Aucune demande pour le moment.",
};

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date(iso));
}

function formatPrice(priceCents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
    priceCents / 100,
  );
}

export default function AppointmentsDashboard({
  token,
  onLogout,
}: {
  token: string;
  onLogout: (message?: string) => void;
}) {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [newCount, setNewCount] = useState(0);
  const [updatedAt, setUpdatedAt] = useState("");
  const seenIds = useRef<Set<number> | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/appointments", token);
      if (!res.ok) {
        setError("Impossible de charger les demandes.");
        return;
      }
      const list: AdminAppointment[] = await res.json();
      const seen = seenIds.current;
      if (seen === null) {
        seenIds.current = new Set(list.map((a) => a.id));
      } else {
        const fresh = list.filter((a) => a.status === "PENDING" && !seen.has(a.id));
        if (fresh.length > 0) {
          setNewCount((count) => count + fresh.length);
        }
        list.forEach((a) => seen.add(a.id));
      }
      setAppointments(list);
      setError("");
      setUpdatedAt(
        new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      );
    } catch (e) {
      if (e instanceof UnauthorizedError) {
        onLogout("Votre session a expiré. Reconnectez-vous.");
        return;
      }
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  const counts = useMemo(
    () => ({
      PENDING: appointments.filter((a) => a.status === "PENDING").length,
      CONFIRMED: appointments.filter((a) => a.status === "CONFIRMED").length,
      HISTORY: appointments.filter((a) => a.status === "CANCELLED" || a.status === "COMPLETED")
        .length,
      ALL: appointments.length,
    }),
    [appointments],
  );

  useEffect(() => {
    document.title =
      counts.PENDING > 0
        ? `(${counts.PENDING}) Demandes | Nails by Laeti`
        : "Administration | Nails by Laeti";
  }, [counts.PENDING]);

  const visible = useMemo(() => {
    const matches = (a: AdminAppointment) => {
      if (filter === "ALL") return true;
      if (filter === "HISTORY") return a.status === "CANCELLED" || a.status === "COMPLETED";
      return a.status === filter;
    };
    const upcoming = filter === "PENDING" || filter === "CONFIRMED";
    return appointments
      .filter(matches)
      .sort((x, y) => {
        const diff = new Date(x.startAt).getTime() - new Date(y.startAt).getTime();
        return upcoming ? diff : -diff;
      });
  }, [appointments, filter]);

  async function changeStatus(id: number, status: AppointmentStatus, confirmMessage?: string) {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setBusyId(id);
    try {
      const res = await adminFetch(`/api/admin/appointments/${id}/status`, token, {
        method: "PATCH",
        body: { status },
      });
      if (!res.ok) {
        setError("Action impossible : le statut a peut-être déjà changé.");
        await load();
        return;
      }
      const updated: AdminAppointment = await res.json();
      setAppointments((list) => list.map((a) => (a.id === updated.id ? updated : a)));
      setError("");
    } catch (e) {
      if (e instanceof UnauthorizedError) {
        onLogout("Votre session a expiré. Reconnectez-vous.");
        return;
      }
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { value: Filter; label: string }[] = [
    { value: "PENDING", label: "À traiter" },
    { value: "CONFIRMED", label: "Confirmées" },
    { value: "HISTORY", label: "Historique" },
    { value: "ALL", label: "Toutes" },
  ];

  return (
    <div className="min-h-screen bg-pearl">
      <header className="sticky top-0 z-20 border-b border-gold-400/40 bg-pearl/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <p className="font-display text-2xl font-medium">Nails by Laeti · Administration</p>
          <div className="flex items-center gap-4 text-sm">
            {updatedAt && <span className="text-ink/50">Mis à jour à {updatedAt}</span>}
            <button onClick={load} className="underline">
              Actualiser
            </button>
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
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {newCount > 0 && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-blush-500 px-6 py-4 text-white"
          >
            <p className="font-medium">
              {newCount === 1 ? "1 nouvelle demande reçue" : `${newCount} nouvelles demandes reçues`}
            </p>
            <button
              onClick={() => {
                setFilter("PENDING");
                setNewCount(0);
              }}
              className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-blush-700"
            >
              Voir
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              aria-pressed={filter === tab.value}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                filter === tab.value
                  ? "bg-blush-500 text-white"
                  : "border border-blush-200 bg-white text-blush-700 hover:bg-blush-50"
              }`}
            >
              {tab.label} ({counts[tab.value]})
            </button>
          ))}
        </div>

        {error && <p className="mt-6 text-sm text-blush-700">{error}</p>}

        {loading ? (
          <p className="mt-10 text-ink/60">Chargement...</p>
        ) : visible.length === 0 ? (
          <p className="mt-10 text-ink/60">{EMPTY_MESSAGES[filter]}</p>
        ) : (
          <div className="mt-8 space-y-5">
            {visible.map((a) => (
              <article
                key={a.id}
                className="rounded-2xl border border-gold-400/40 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-medium">{formatDateTime(a.startAt)}</p>
                    <p className="mt-1 text-sm text-ink/60">
                      {a.prestationName} · {formatPrice(a.priceCents)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[a.status]}`}
                  >
                    {STATUS_LABELS[a.status]}
                  </span>
                </div>

                <div className="mt-5 grid gap-1 text-sm sm:grid-cols-3">
                  <p className="font-medium">{a.clientName}</p>
                  <a href={`tel:${a.clientPhone}`} className="underline">
                    {a.clientPhone}
                  </a>
                  <a href={`mailto:${a.clientEmail}`} className="break-all underline">
                    {a.clientEmail}
                  </a>
                </div>

                {(a.nailShape || a.modelUrl || a.inspirationUrl) && (
                  <div className="mt-5 flex flex-wrap items-center gap-5">
                    {a.nailShape && (
                      <span className="rounded-full border border-blush-200 px-4 py-1.5 text-sm">
                        Forme : {SHAPE_LABELS[a.nailShape] ?? a.nailShape}
                      </span>
                    )}
                    {a.modelUrl && (
                      <figure>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={a.modelUrl}
                          alt={a.modelTitle ?? "Modèle choisi"}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                        <figcaption className="mt-1 text-xs text-ink/60">
                          Modèle : {a.modelTitle}
                        </figcaption>
                      </figure>
                    )}
                    {a.inspirationUrl && (
                      <a
                        href={`${API_URL}${a.inspirationUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`${API_URL}${a.inspirationUrl}`}
                          alt="Inspiration envoyée par la cliente"
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                        <span className="mt-1 block text-xs text-ink/60 underline">
                          Photo de la cliente
                        </span>
                      </a>
                    )}
                  </div>
                )}

                {a.notes && (
                  <p className="mt-5 rounded-xl bg-blush-50 p-4 text-sm">{a.notes}</p>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {a.status === "PENDING" && (
                    <>
                      <button
                        disabled={busyId === a.id}
                        onClick={() => changeStatus(a.id, "CONFIRMED")}
                        className="rounded-full bg-blush-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blush-600 disabled:opacity-50"
                      >
                        Confirmer
                      </button>
                      <button
                        disabled={busyId === a.id}
                        onClick={() =>
                          changeStatus(
                            a.id,
                            "CANCELLED",
                            "Refuser cette demande ? Le créneau sera libéré.",
                          )
                        }
                        className="rounded-full border border-blush-300 px-6 py-2.5 text-sm font-medium text-blush-700 transition hover:bg-blush-50 disabled:opacity-50"
                      >
                        Refuser
                      </button>
                    </>
                  )}
                  {a.status === "CONFIRMED" && (
                    <>
                      <button
                        disabled={busyId === a.id}
                        onClick={() => changeStatus(a.id, "COMPLETED")}
                        className="rounded-full bg-blush-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blush-600 disabled:opacity-50"
                      >
                        Marquer comme terminée
                      </button>
                      <button
                        disabled={busyId === a.id}
                        onClick={() =>
                          changeStatus(
                            a.id,
                            "CANCELLED",
                            "Annuler ce rendez-vous ? Le créneau sera libéré.",
                          )
                        }
                        className="rounded-full border border-blush-300 px-6 py-2.5 text-sm font-medium text-blush-700 transition hover:bg-blush-50 disabled:opacity-50"
                      >
                        Annuler le rendez-vous
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}