"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { GalleryItem } from "@/components/GalleryGrid";

type Prestation = {
  id: number;
  name: string;
  priceCents: number;
  durationMinutes: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const SHAPES = [
  { value: "AMANDE", label: "Amande" },
  { value: "BALLERINE", label: "Ballerine" },
  { value: "CARRE", label: "Carrée" },
  { value: "STILETTO", label: "Stiletto" },
  { value: "RONDE", label: "Ronde" },
];

const inputClass =
  "mt-1 w-full rounded-xl border border-blush-200 bg-white px-4 py-3 outline-none transition focus:border-blush-500 focus:ring-2 focus:ring-blush-200";

function formatPrice(priceCents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
    priceCents / 100,
  );
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

export default function BookingForm({
  prestations,
  gallery,
}: {
  prestations: Prestation[];
  gallery: GalleryItem[];
}) {
  const [prestationId, setPrestationId] = useState<number | null>(null);
  const [galleryItemId, setGalleryItemId] = useState<number | null>(null);
  const [shape, setShape] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [slot, setSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [contact, setContact] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    notes: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const [inspirationUrl, setInspirationUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const photos = gallery.filter((item) => item.mediaType === "PHOTO");

  async function loadSlots(nextPrestationId: number | null, nextDate: string) {
    setSlot(null);
    setSlots([]);
    if (!nextPrestationId || !nextDate) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `${API_URL}/api/slots?prestationId=${nextPrestationId}&date=${nextDate}`,
      );
      setSlots(res.ok ? await res.json() : []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function choosePrestation(id: number) {
    setPrestationId(id);
    loadSlots(id, date);
  }

  function chooseDate(value: string) {
    setDate(value);
    loadSlots(prestationId, value);
  }

  function chooseModel(item: GalleryItem) {
    if (galleryItemId === item.id) {
      setGalleryItemId(null);
    } else {
      setGalleryItemId(item.id);
      setShape(item.shape);
    }
  }

  function updateContact(field: keyof typeof contact, value: string) {
    setContact((previous) => ({ ...previous, [field]: value }));
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("La photo est trop lourde (5 Mo maximum).");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch(`${API_URL}/api/uploads`, { method: "POST", body: data });
      if (!res.ok) {
        setUploadError(
          res.status === 415
            ? "Format non accepté (JPG, PNG ou WebP)."
            : "L'envoi de la photo a échoué.",
        );
        return;
      }
      const json: { url: string } = await res.json();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
      setInspirationUrl(json.url);
    } catch {
      setUploadError("Impossible de joindre le serveur.");
    } finally {
      setUploading(false);
    }
  }

  function removeInspiration() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setInspirationUrl(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prestationId || !slot) return;
    setStatus("sending");
    setErrorMessage("");
    try {
      const res = await fetch(`${API_URL}/api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prestationId,
          galleryItemId,
          nailShape: shape,
          inspirationUrl,
          clientName: contact.clientName,
          clientEmail: contact.clientEmail,
          clientPhone: contact.clientPhone,
          notes: contact.notes || null,
          startAt: slot,
        }),
      });
      if (res.status === 409) {
        setErrorMessage("Ce créneau vient d'être pris. Choisissez une autre heure.");
        setStatus("error");
        await loadSlots(prestationId, date);
        return;
      }
      if (!res.ok) {
        setErrorMessage("Votre demande n'a pas pu être envoyée. Vérifiez les champs.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setErrorMessage("Impossible de joindre le serveur. Réessayez dans un instant.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-10 rounded-3xl border border-blush-200 bg-white p-10 text-center shadow-lg shadow-blush-100"
      >
        <p className="font-display text-3xl">Demande enregistrée</p>
        <p className="mt-3 font-light text-ink/70">
          Merci ! Je reviens vers vous très vite pour confirmer votre rendez-vous.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-10">
      <div>
        <h3 className="font-display text-2xl">1. Votre prestation</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {prestations.map((p) => (
            <button
              type="button"
              key={p.id}
              onClick={() => choosePrestation(p.id)}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                prestationId === p.id
                  ? "border-blush-500 bg-blush-50"
                  : "border-blush-100 bg-white hover:border-blush-300"
              }`}
            >
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-ink/50">
                {p.durationMinutes} min · {formatPrice(p.priceCents)}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-display text-2xl">2. Votre modèle (facultatif)</h3>
        <p className="mt-1 text-sm font-light text-ink/60">
          Choisissez une réalisation qui vous plaît, et la forme souhaitée.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => chooseModel(item)}
              className={`relative aspect-square overflow-hidden rounded-xl border-4 transition ${
                galleryItemId === item.id ? "border-blush-500" : "border-transparent"
              }`}
            >
              <Image
                src={item.mediaUrl}
                alt={item.title}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {SHAPES.map((s) => (
            <button
              type="button"
              key={s.value}
              onClick={() => setShape(shape === s.value ? null : s.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                shape === s.value
                  ? "bg-blush-500 text-white"
                  : "border border-blush-200 bg-white text-blush-700 hover:bg-blush-50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          <p className="text-sm font-medium">Ou envoyez votre propre inspiration</p>
          {previewUrl ? (
            <div className="mt-3 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Votre inspiration"
                className="h-24 w-24 rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={removeInspiration}
                className="text-sm text-blush-700 underline"
              >
                Retirer
              </button>
            </div>
          ) : (
            <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blush-200 bg-blush-50/50 px-6 py-8 text-center transition hover:border-blush-400 hover:bg-blush-50">
              <span className="font-medium text-blush-700">
                {uploading ? "Envoi en cours..." : "Choisir une photo"}
              </span>
              <span className="mt-1 text-xs text-ink/50">JPG, PNG ou WebP, 5 Mo maximum</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                disabled={uploading}
                className="hidden"
              />
            </label>
          )}
          {uploadError && <p className="mt-2 text-sm text-blush-700">{uploadError}</p>}
        </div>
      </div>

      <div>
        <h3 className="font-display text-2xl">3. Date et heure</h3>
        <input
          type="date"
          value={date}
          onChange={(event) => chooseDate(event.target.value)}
          className={inputClass}
        />
        {prestationId && date ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {loadingSlots && <p className="text-sm text-ink/50">Recherche des créneaux...</p>}
            {!loadingSlots && slots.length === 0 && (
              <p className="text-sm text-ink/50">Aucun créneau disponible ce jour-là.</p>
            )}
            {slots.map((iso) => (
              <motion.button
                type="button"
                key={iso}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSlot(iso)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  slot === iso
                    ? "bg-blush-500 text-white"
                    : "border border-blush-200 bg-white text-blush-700 hover:bg-blush-50"
                }`}
              >
                {formatTime(iso)}
              </motion.button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink/50">
            Choisissez d&apos;abord une prestation et une date.
          </p>
        )}
      </div>

      <div>
        <h3 className="font-display text-2xl">4. Vos coordonnées</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Nom et prénom
            <input
              required
              maxLength={100}
              value={contact.clientName}
              onChange={(event) => updateContact("clientName", event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium">
            Téléphone
            <input
              required
              type="tel"
              maxLength={30}
              value={contact.clientPhone}
              onChange={(event) => updateContact("clientPhone", event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            E-mail
            <input
              required
              type="email"
              maxLength={150}
              value={contact.clientEmail}
              onChange={(event) => updateContact("clientEmail", event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Précisions (couleurs, idées...)
            <textarea
              rows={3}
              maxLength={500}
              value={contact.notes}
              onChange={(event) => updateContact("notes", event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {status === "error" && <p className="text-center text-sm text-blush-700">{errorMessage}</p>}

      <motion.button
        type="submit"
        disabled={!prestationId || !slot || uploading || status === "sending"}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="w-full rounded-full bg-blush-500 px-8 py-4 font-medium text-white shadow-lg shadow-blush-300/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "sending" ? "Envoi..." : "Envoyer ma demande"}
      </motion.button>
    </form>
  );
}