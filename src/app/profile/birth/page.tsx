"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";

export default function BirthProfilePage() {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [placeName, setPlaceName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ place: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/profile/birth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time: time || null,
          placeName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "შენახვა ვერ მოხერხდა");
      setResult({ place: data.place });
    } catch (err) {
      setError(err instanceof Error ? err.message : "შეცდომა");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6">
      <Logo size="sm" />

      <div className="glass-card w-full p-6">
        <h1
          className="mb-1 font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
          style={{ color: "var(--n-cream)" }}
        >
          დაბადების მონაცემები
        </h1>
        <p className="mb-6 text-sm" style={{ color: "var(--n-text-dim)" }}>
          ნათელას შენი პერსონალური რუკა სჭირდება.
        </p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm" style={{ color: "var(--n-text-dim)" }}>
            დაბადების თარიღი
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-natela"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm" style={{ color: "var(--n-text-dim)" }}>
            დაბადების დრო (არასავალდებულო)
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="input-natela"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm" style={{ color: "var(--n-text-dim)" }}>
            დაბადების ადგილი
            <input
              type="text"
              required
              placeholder="მაგ. თბილისი, საქართველო"
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              className="input-natela"
            />
          </label>

          {error && (
            <p className="text-sm" style={{ color: "var(--n-error)" }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-gold">
            {loading ? "ვითვლი რუკას..." : "შენახვა"}
          </button>
        </form>
      </div>

      {result && (
        <div
          className="glass-card w-full p-5 text-sm"
          style={{ borderColor: "var(--n-border-strong)" }}
        >
          <p style={{ color: "var(--n-gold)" }}>მონაცემები შენახულია</p>
          <p className="mt-1" style={{ color: "var(--n-text-dim)" }}>
            {result.place}
          </p>
          <button
            onClick={() => router.push("/readings/new")}
            className="btn-gold-outline mt-4 w-full"
          >
            გაგრძელება
          </button>
        </div>
      )}
    </main>
  );
}
