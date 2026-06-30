"use client";

import { use, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Narrative from "@/components/Narrative";
import Logo from "@/components/Logo";

interface MatchedSymbol {
  slug: string;
  nameKa: string;
  regionKa: string;
  meaningKa: string;
}

interface ReadingState {
  status: "processing" | "ready" | "failed" | "needs_photos";
  secondsRemaining?: number;
  narrative?: string;
  matchedSymbols?: MatchedSymbol[];
  error?: string;
}

const RITUAL_MESSAGES = [
  "ფინჯანს ვაბრუნებ...",
  "ნალექი წყნარდება...",
  "სიმბოლოები იხსნება...",
  "ნახატებს ვკითხულობ...",
  "ამბავი იწერება...",
];

export default function ReadingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [state, setState] = useState<ReadingState | null>(null);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    let active = true;
    async function poll() {
      const res = await fetch(`/api/readings/${id}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = (await res.json()) as ReadingState;
      if (!active) return;
      setState(data);
      if (data.status === "processing") {
        setTimeout(poll, 2000);
      }
    }
    poll();
    return () => {
      active = false;
    };
  }, [id, router]);

  useEffect(() => {
    const t = setInterval(
      () => setMsgIndex((i) => (i + 1) % RITUAL_MESSAGES.length),
      2500,
    );
    return () => clearInterval(t);
  }, []);

  if (!state) {
    return (
      <main
        className="flex min-h-screen items-center justify-center"
        style={{ color: "var(--n-text-dim)" }}
      >
        იტვირთება...
      </main>
    );
  }

  if (state.status === "failed") {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-5 p-6 text-center">
        <Logo size="sm" showText={false} />
        <p style={{ color: "var(--n-text-dim)" }}>მკითხაობა ვერ მოხერხდა.</p>
        <p className="text-xs" style={{ color: "var(--n-text-faint)" }}>
          {state.error}
        </p>
        <Link href="/readings/new" className="btn-gold-outline">
          ხელახლა ცდა
        </Link>
      </main>
    );
  }

  if (state.status === "needs_photos") {
    return (
      <NeedsPhotos
        id={id}
        error={state.error}
        onResubmit={() => setState({ status: "processing" })}
      />
    );
  }

  if (state.status === "processing") {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-8 p-6 text-center">
        {/* ანიმირებული ფინჯანი ორთქლით */}
        <div className="relative flex flex-col items-center">
          <div className="mb-2 flex gap-2">
            <div
              className="steam-line h-6 w-0.5 rounded-full"
              style={{ background: "var(--n-gold-dim)" }}
            />
            <div
              className="steam-line h-6 w-0.5 rounded-full"
              style={{ background: "var(--n-gold-dim)" }}
            />
            <div
              className="steam-line h-6 w-0.5 rounded-full"
              style={{ background: "var(--n-gold-dim)" }}
            />
          </div>
          <svg width="80" height="60" viewBox="0 0 72 56" fill="none">
            <path
              d="M8 4 h48 l-4 30 a4 4 0 01-4 4 h-32 a4 4 0 01-4-4 Z"
              stroke="var(--n-gold)"
              strokeWidth="2"
              fill="none"
              className="spin-slow"
              style={{ transformOrigin: "36px 20px", animation: "none" }}
            />
            <path
              d="M56 10 a10 10 0 010 18 h-2"
              stroke="var(--n-gold-dim)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse
              cx="36"
              cy="44"
              rx="28"
              ry="5"
              stroke="var(--n-gold-dim)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
          {/* Glow ring */}
          <div
            className="absolute inset-0 -m-4 animate-pulse rounded-full"
            style={{ background: "var(--n-gold-glow)" }}
          />
        </div>

        <div>
          <p
            className="font-[family-name:var(--font-noto-serif-georgian)] text-lg"
            style={{ color: "var(--n-cream)" }}
          >
            {RITUAL_MESSAGES[msgIndex]}
          </p>
          {typeof state.secondsRemaining === "number" &&
            state.secondsRemaining > 0 && (
              <p className="mt-2 text-sm" style={{ color: "var(--n-text-dim)" }}>
                {state.secondsRemaining} წამი
              </p>
            )}
        </div>
        <p className="text-xs" style={{ color: "var(--n-text-faint)" }}>
          ნათელა ფინჯანს კითხულობს — ნუ დახურავ გვერდს
        </p>
      </main>
    );
  }

  // ready
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 p-6 pt-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" showText={false} />
          <h1
            className="font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
            style={{ color: "var(--n-cream)" }}
          >
            შენი ფინჯანი
          </h1>
        </div>
        <Link href="/readings" className="text-sm" style={{ color: "var(--n-text-dim)" }}>
          ისტორია
        </Link>
      </div>

      {state.narrative && <Narrative text={state.narrative} />}

      {state.matchedSymbols && state.matchedSymbols.length > 0 && (
        <div className="mt-2">
          <p className="mb-3 text-sm" style={{ color: "var(--n-text-dim)" }}>
            ამოცნობილი სიმბოლოები
          </p>
          <div className="flex flex-wrap gap-2">
            {state.matchedSymbols.map((s, i) => (
              <span
                key={i}
                className="rounded-full px-3 py-1 text-sm"
                style={{
                  border: "1px solid var(--n-border-strong)",
                  color: "var(--n-gold)",
                  background: "var(--n-gold-glow)",
                }}
              >
                {s.nameKa}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="ornament my-2">
        <span style={{ color: "var(--n-gold-dim)" }}>&#10022;</span>
      </div>

      <Link href="/readings/new" className="btn-gold-outline text-center">
        ახალი მკითხაობა
      </Link>
      <p className="text-center text-xs" style={{ color: "var(--n-text-faint)" }}>
        გასართობი მიზნით
      </p>
    </main>
  );
}

// ──────────────────────────────────────────────
// ფოტოების ხელახლა ატვირთვის კომპონენტი
// ──────────────────────────────────────────────
function NeedsPhotos({
  id,
  error,
  onResubmit,
}: {
  id: string;
  error?: string;
  onResubmit: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function onFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files ? Array.from(e.target.files).slice(0, 3) : [];
    setFiles(list);
    setUploadError(null);
  }

  async function handleReupload() {
    if (files.length === 0) {
      setUploadError("ატვირთეთ მინიმუმ ერთი ფოტო");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      const res = await fetch(`/api/readings/${id}/photos`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ვერ ატვირთა");
      onResubmit();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "შეცდომა");
      setUploading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo size="sm" showText={false} />

      <div>
        <p
          className="font-[family-name:var(--font-noto-serif-georgian)] text-lg"
          style={{ color: "var(--n-cream)" }}
        >
          ფინჯანს უკეთესი ფოტო სჭირდება
        </p>
        <p className="mt-2 text-sm" style={{ color: "var(--n-text-dim)" }}>
          {error ??
            "ნალექში საკმარისი სიმბოლოები ვერ ამოიცნო. სცადეთ უკეთესი განათებით ან ახლო კუთხით."}
        </p>
      </div>

      <div className="w-full">
        <label
          className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl p-6 text-center transition"
          style={{
            border: "2px dashed var(--n-border-strong)",
            color: "var(--n-text-dim)",
          }}
        >
          <svg width="40" height="40" viewBox="0 0 72 72" fill="none">
            <path
              d="M16 30 h40 l-4 26 a4 4 0 01-4 4 h-24 a4 4 0 01-4-4 Z"
              stroke="var(--n-gold-dim)"
              strokeWidth="2"
              fill="none"
              opacity="0.5"
            />
          </svg>
          <span className="text-sm">
            {files.length > 0
              ? `არჩეულია ${files.length} ფოტო`
              : "დააჭირე ახალი ფოტოების ასარჩევად"}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={onFilesChange}
            className="hidden"
          />
        </label>
        {files.length > 0 && (
          <div className="mt-3 flex justify-center gap-2">
            {files.map((f, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={URL.createObjectURL(f)}
                alt={`preview-${i}`}
                className="h-20 w-20 rounded-lg object-cover"
                style={{ border: "1px solid var(--n-border)" }}
              />
            ))}
          </div>
        )}
      </div>

      {uploadError && (
        <p className="text-sm" style={{ color: "var(--n-error)" }}>
          {uploadError}
        </p>
      )}

      <button
        onClick={handleReupload}
        disabled={uploading || files.length === 0}
        className="btn-gold w-full"
      >
        {uploading ? "იტვირთება..." : "ახალი ფოტოების გაგზავნა"}
      </button>

      <Link
        href="/readings/new"
        className="text-sm"
        style={{ color: "var(--n-text-dim)" }}
      >
        ახალი მკითხაობის დაწყება
      </Link>
    </main>
  );
}
