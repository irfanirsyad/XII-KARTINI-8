"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      router.push("/admin");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authErr) {
        setError(authErr.message);
      } else {
        router.push("/admin");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--admin-bg)] p-4">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-6 sm:p-8">
        <div className="space-y-1">
          <p className="font-mono text-xs text-text-muted">XII Kartini 8 · CMS</p>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">
            Masuk Pengurus Kelas
          </h1>
          <p className="text-sm text-text-secondary">
            Kelola foto arsip, profil 36 murid, moderasi pesan, dan soundtrack kelas.
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-text-secondary">
            Supabase belum diisi di <code className="font-mono">.env.local</code>. Anda dapat masuk ke
            pratinjau dashboard mode demo lokal.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-text-secondary">Email pengurus</span>
            <input
              type="email"
              required={configured}
              placeholder="pengurus@xiikartini8.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-text-secondary">Kata sandi</span>
            <input
              type="password"
              required={configured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 text-sm text-text-primary focus:border-accent-solid focus:outline-none"
            />
          </label>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-lg bg-accent-solid text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Memverifikasi..." : configured ? "Masuk ke Dashboard" : "Buka Demo Dashboard"}
          </button>
        </form>

        <div className="pt-2 text-center">
          <Link href="/" className="text-xs text-text-muted hover:text-text-primary">
            Kembali ke arsip landing page
          </Link>
        </div>
      </div>
    </main>
  );
}
