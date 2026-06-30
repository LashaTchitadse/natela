import { Fragment } from "react";

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} style={{ color: "var(--n-gold)" }}>
          {p.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export default function Narrative({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="narrative-paper p-6">
      <div
        className="flex flex-col gap-4 font-[family-name:var(--font-noto-serif-georgian)] leading-relaxed"
        style={{ color: "var(--n-text)" }}
      >
        {lines.map((line, i) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith("## ")) {
            return (
              <h2
                key={i}
                className="mt-2 text-lg font-semibold"
                style={{ color: "var(--n-cream)" }}
              >
                {trimmed.slice(3)}
              </h2>
            );
          }
          if (trimmed.startsWith("# ")) {
            return (
              <h1
                key={i}
                className="text-xl font-bold"
                style={{ color: "var(--n-cream)" }}
              >
                {trimmed.slice(2)}
              </h1>
            );
          }
          return <p key={i}>{renderInline(trimmed)}</p>;
        })}
      </div>
    </div>
  );
}
