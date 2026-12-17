"use client";

import { useState } from "react";
import { API_URL } from "@/components/admin/api";

const inputClass =
  "mt-1 w-full rounded-xl border border-blush-200 bg-white px-4 py-3 outline-none transition focus:border-blush-500 focus:ring-2 focus:ring-blush-200";

export default function LoginForm({
  onLogin,
  notice,
}: {
  onLogin: (token: string) => void;
  notice: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.status === 401) {
        setError("E-mail ou mot de passe incorrect.");
        return;
      }
      if (!res.ok) {
        setError("Connexion impossible pour le moment.");
        return;
      }
      const data: { token: string } = await res.json();
      onLogin(data.token);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-pearl px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl border border-gold-400/40 bg-white p-10 shadow-xl shadow-blush-700/10"
      >
        <h1 className="font-display text-4xl font-medium">Espace admin</h1>
        <div className="mt-5 h-px w-12 bg-gold-400" />
        <p className="mt-5 text-sm font-light text-ink/65">Nails by Laeti</p>

        {notice && <p className="mt-5 rounded-xl bg-blush-50 p-3 text-sm text-blush-700">{notice}</p>}

        <label className="mt-6 block text-sm font-medium">
          E-mail
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Mot de passe
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        </label>

        {error && <p className="mt-4 text-sm text-blush-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-full bg-blush-500 px-6 py-3 font-medium text-white transition hover:bg-blush-600 disabled:opacity-50"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <a href="/" className="mt-6 block text-center text-sm text-ink/60 underline">
          Retour au site
        </a>
      </form>
    </main>
  );
}