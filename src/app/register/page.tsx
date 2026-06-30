"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "რეგისტრაცია ვერ მოხერხდა");
      }
      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (signInRes?.error) throw new Error("ავტომატური შესვლა ვერ მოხერხდა");
      router.push("/profile/birth");
    } catch (err) {
      setError(err instanceof Error ? err.message : "შეცდომა");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6">
      <Logo size="md" />

      <div className="glass-card w-full p-6">
        <h1
          className="mb-6 text-center font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
          style={{ color: "var(--n-cream)" }}
        >
          რეგისტრაცია
        </h1>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            required
            placeholder="ელფოსტა"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-natela"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="პაროლი (მინ. 6 სიმბოლო)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-natela"
          />
          {error && (
            <p className="text-sm" style={{ color: "var(--n-error)" }}>
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-gold">
            {loading ? "..." : "ანგარიშის შექმნა"}
          </button>
        </form>
      </div>

      <p className="text-sm" style={{ color: "var(--n-text-dim)" }}>
        უკვე გაქვს ანგარიში?{" "}
        <Link href="/login" style={{ color: "var(--n-gold)" }}>
          შესვლა
        </Link>
      </p>
    </main>
  );
}
