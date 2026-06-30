"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("ელფოსტა ან პაროლი არასწორია");
      return;
    }
    router.push("/");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6">
      <Logo size="md" />

      <div className="glass-card w-full p-6">
        <h1
          className="mb-6 text-center font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
          style={{ color: "var(--n-cream)" }}
        >
          შესვლა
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
            placeholder="პაროლი"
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
            {loading ? "..." : "შესვლა"}
          </button>
        </form>
      </div>

      <p className="text-sm" style={{ color: "var(--n-text-dim)" }}>
        არ გაქვს ანგარიში?{" "}
        <Link href="/register" style={{ color: "var(--n-gold)" }}>
          რეგისტრაცია
        </Link>
      </p>
    </main>
  );
}
