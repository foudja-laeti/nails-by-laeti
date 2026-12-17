"use client";

import { useCallback, useEffect, useState } from "react";
import AppointmentsDashboard from "@/components/admin/AppointmentsDashboard";
import LoginForm from "@/components/admin/LoginForm";

const TOKEN_KEY = "nails-admin-token";

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export default function AdminApp() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setToken(readToken());
    setReady(true);
  }, []);

  const handleLogin = useCallback((newToken: string) => {
    try {
      sessionStorage.setItem(TOKEN_KEY, newToken);
    } catch {
      // le jeton reste en mémoire pour cette session
    }
    setToken(newToken);
    setNotice("");
  }, []);

  const handleLogout = useCallback((message?: string) => {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // rien à faire
    }
    setToken(null);
    setNotice(message ?? "");
  }, []);

  if (!ready) {
    return <div className="min-h-screen bg-pearl" />;
  }

  if (!token) {
    return <LoginForm onLogin={handleLogin} notice={notice} />;
  }

  return <AppointmentsDashboard token={token} onLogout={handleLogout} />;
}