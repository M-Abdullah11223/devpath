"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);

    const { error: signInError } = await createClient().auth.signInWithPassword({
      email: form.get("email"),
      password: form.get("password"),
    });

    if (signInError) {
      setError("Wrong email or password.");
      setBusy(false);
      return;
    }

    window.location.assign("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_80%_0%,rgba(46,158,79,0.25),transparent_55%)] px-4 py-10">
      <form onSubmit={handleSubmit} className="hero-glass card-glass w-full max-w-md rounded-3xl p-6 md:p-8">
        <div className="hero-glass-content">
          <h1 className="text-3xl font-semibold">
            Admin <span className="text-accent">login</span>
          </h1>

          <label className="mt-6 block text-sm text-white" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-foreground outline-none focus:border-accent"
          />

          <label className="mt-4 block text-sm text-white" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-foreground outline-none focus:border-accent"
          />

          {error && <p className="mt-4 text-red-300">{error}</p>}

          <button type="submit" disabled={busy} className="btn mt-6 w-full">
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>
    </main>
  );
}
