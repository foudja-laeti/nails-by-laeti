"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL, UnauthorizedError, adminFetch } from "@/components/admin/api";
import type { GalleryEntry } from "@/components/admin/types";
import { mediaSrc } from "@/components/media";

const SHAPE_OPTIONS = [
  { value: "AMANDE", label: "Amande" },
  { value: "BALLERINE", label: "Ballerine" },
  { value: "CARRE", label: "Carrée" },
  { value: "STILETTO", label: "Stiletto" },
  { value: "RONDE", label: "Ronde" },
];

const MB = 1024 * 1024;

const inputClass =
  "mt-1 w-full rounded-xl border border-blush-200 bg-white px-4 py-3 outline-none transition focus:border-blush-500 focus:ring-2 focus:ring-blush-200";

function shapeLabel(value: string): string {
  return SHAPE_OPTIONS.find((s) => s.value === value)?.label ?? value;
}

export default function GalleryManager({
  token,
  onLogout,
}: {
  token: string;
  onLogout: (message?: string) => void;
}) {
  const [items, setItems] = useState<GalleryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [shape, setShape] = useState("AMANDE");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editShape, setEditShape] = useState("AMANDE");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/gallery`);
      if (!res.ok) {
        setError("Impossible de charger les réalisations.");
        return;
      }
      setItems(await res.json());
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleFailure(e: unknown) {
    if (e instanceof UnauthorizedError) {
      onLogout("Votre session a expiré. Reconnectez-vous.");
      return;
    }
    setError("Impossible de joindre le serveur.");
  }

  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null;
    setMessage("");
    if (!chosen) {
      setFile(null);
      return;
    }
    const isVideo = chosen.type.startsWith("video/");
    const isImage = chosen.type.startsWith("image/");
    if (!isVideo && !isImage) {
      setError("Choisissez une photo ou une vidéo.");
      setFile(null);
      return;
    }
    const limit = isVideo ? 50 * MB : 10 * MB;
    if (chosen.size > limit) {
      setError(`Fichier trop lourd (${limit / MB} Mo maximum).`);
      setFile(null);
      return;
    }
    setError("");
    setFile(chosen);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !title.trim()) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("title", title.trim());
      data.append("shape", shape);
      const res = await adminFetch("/api/admin/gallery", token, { method: "POST", body: data });
      if (res.status === 415) {
        setError("Format non accepté (photo JPG, PNG, WebP ou vidéo MP4).");
        return;
      }
      if (res.status === 413) {
        setError("Fichier trop lourd.");
        return;
      }
      if (!res.ok) {
        setError("L'ajout a échoué.");
        return;
      }
      setFile(null);
      setTitle("");
      if (fileInput.current) fileInput.current.value = "";
      setMessage("Réalisation ajoutée.");
      await load();
    } catch (e) {
      handleFailure(e);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item: GalleryEntry) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditShape(item.shape);
    setMessage("");
  }

  async function saveEdit(item: GalleryEntry) {
    if (!editTitle.trim()) return;
    setBusyId(item.id);
    setError("");
    try {
      const res = await adminFetch(`/api/admin/gallery/${item.id}`, token, {
        method: "PUT",
        body: { title: editTitle.trim(), category: item.category, shape: editShape },
      });
      if (!res.ok) {
        setError("La modification a échoué.");
        return;
      }
      setEditingId(null);
      setMessage("Modifié.");
      await load();
    } catch (e) {
      handleFailure(e);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: GalleryEntry) {
    if (!window.confirm(`Supprimer « ${item.title} » de la galerie ?`)) return;
    setBusyId(item.id);
    setError("");
    try {
      const res = await adminFetch(`/api/admin/gallery/${item.id}`, token, { method: "DELETE" });
      if (!res.ok) {
        setError("La suppression a échoué.");
        return;
      }
      setMessage("Supprimée.");
      await load();
    } catch (e) {
      handleFailure(e);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gold-400/40 bg-white p-6 shadow-sm"
      >
        <h2 className="font-display text-3xl font-medium">Ajouter une réalisation</h2>

        <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blush-200 bg-blush-50/50 px-6 py-8 text-center transition hover:border-blush-400 hover:bg-blush-50">
          <span className="font-medium text-blush-700">
            {file ? file.name : "Choisir une photo ou une vidéo"}
          </span>
          <span className="mt-1 text-xs text-ink/50">
            Photo JPG, PNG ou WebP (10 Mo max) · Vidéo MP4 (50 Mo max)
          </span>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
            onChange={chooseFile}
            className="hidden"
          />
        </label>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Titre
            <input
              required
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium">
            Forme
            <select
              value={shape}
              onChange={(event) => setShape(event.target.value)}
              className={inputClass}
            >
              {SHAPE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={!file || !title.trim() || saving}
          className="mt-6 rounded-full bg-blush-500 px-8 py-3 font-medium text-white transition hover:bg-blush-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Envoi en cours..." : "Ajouter à la galerie"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-6 text-sm text-blush-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-6 text-sm text-ink/70">
          {message}
        </p>
      )}

      <h2 className="mt-12 font-display text-3xl font-medium">
        Mes réalisations ({items.length})
      </h2>

      {loading ? (
        <p className="mt-6 text-ink/60">Chargement...</p>
      ) : items.length === 0 ? (
        <p className="mt-6 text-ink/60">Aucune réalisation pour le moment.</p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-2xl border border-gold-400/40 bg-white shadow-sm"
            >
              <div className="aspect-square bg-blush-100">
                {item.mediaType === "VIDEO" ? (
                  <video
                    src={mediaSrc(item.mediaUrl)}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onMouseEnter={(event) => {
                      void event.currentTarget.play().catch(() => {});
                    }}
                    onMouseLeave={(event) => event.currentTarget.pause()}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaSrc(item.mediaUrl)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="p-4">
                {editingId === item.id ? (
                  <div className="space-y-3">
                    <input
                      value={editTitle}
                      maxLength={150}
                      onChange={(event) => setEditTitle(event.target.value)}
                      aria-label="Titre"
                      className={inputClass}
                    />
                    <select
                      value={editShape}
                      onChange={(event) => setEditShape(event.target.value)}
                      aria-label="Forme"
                      className={inputClass}
                    >
                      {SHAPE_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-3">
                      <button
                        disabled={busyId === item.id || !editTitle.trim()}
                        onClick={() => saveEdit(item)}
                        className="rounded-full bg-blush-500 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                      >
                        Enregistrer
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-sm underline">
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-xs text-ink/60">
                      {shapeLabel(item.shape)} · {item.mediaType === "VIDEO" ? "Vidéo" : "Photo"}
                    </p>
                    <div className="mt-4 flex gap-4 text-sm">
                      <button onClick={() => startEdit(item)} className="underline">
                        Modifier
                      </button>
                      <button
                        disabled={busyId === item.id}
                        onClick={() => remove(item)}
                        className="text-blush-700 underline disabled:opacity-50"
                      >
                        Supprimer
                      </button>
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}