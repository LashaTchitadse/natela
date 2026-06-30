"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewReadingForm() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files ? Array.from(e.target.files).slice(0, 3) : [];
    setFiles(list);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (files.length === 0) {
      setError("ატვირთეთ ფინჯნის მინიმუმ ერთი ფოტო");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      const res = await fetch("/api/readings", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ვერ შეიქმნა");
      router.push(`/readings/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "შეცდომა");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div>
        <p className="mb-3 text-sm" style={{ color: "var(--n-text-dim)" }}>
          ატვირთე ფინჯნის ფოტო (1–3 კუთხე)
        </p>
        <label
          className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl p-8 text-center transition"
          style={{
            border: "2px dashed var(--n-border-strong)",
            color: "var(--n-text-dim)",
          }}
        >
          {/* ფინჯნის SVG icon */}
          <svg width="48" height="48" viewBox="0 0 72 72" fill="none">
            <path
              d="M16 30 h40 l-4 26 a4 4 0 01-4 4 h-24 a4 4 0 01-4-4 Z"
              stroke="var(--n-gold-dim)"
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M56 34 a8 8 0 010 16 h-2"
              stroke="var(--n-gold-dim)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-sm">
            {files.length > 0
              ? `არჩეულია ${files.length} ფოტო`
              : "დააჭირე ფოტოს ასარჩევად"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={onFilesChange}
            className="hidden"
          />
        </label>
        {files.length > 0 && (
          <div className="mt-4 flex gap-3 justify-center">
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

      {error && (
        <p className="text-sm" style={{ color: "var(--n-error)" }}>
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className="btn-gold">
        {loading ? "ფინჯანი იხსნება..." : "ფინჯნის გახსნა"}
      </button>
      <p className="text-center text-xs" style={{ color: "var(--n-text-faint)" }}>
        გასართობი მიზნით
      </p>
    </form>
  );
}
