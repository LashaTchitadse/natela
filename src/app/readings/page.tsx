import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Logo from "@/components/Logo";

const STATUS_KA: Record<string, { label: string; color: string }> = {
  pending: { label: "ემზადება", color: "var(--n-text-dim)" },
  processing: { label: "ემზადება", color: "var(--n-gold-dim)" },
  ready: { label: "მზადაა", color: "var(--n-gold)" },
  failed: { label: "ვერ მოხერხდა", color: "var(--n-error)" },
  needs_photos: { label: "ფოტო სჭირდება", color: "var(--n-rose)" },
};

export default async function ReadingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const readings = await prisma.reading.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, topic: true, status: true, createdAt: true },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 p-6 pt-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" showText={false} />
          <h1
            className="font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
            style={{ color: "var(--n-cream)" }}
          >
            ჩემი მკითხაობები
          </h1>
        </div>
        <Link href="/" className="text-sm" style={{ color: "var(--n-text-dim)" }}>
          მთავარი
        </Link>
      </div>

      {readings.length === 0 ? (
        <div
          className="flex flex-col items-center gap-5 py-16 text-center"
          style={{ color: "var(--n-text-dim)" }}
        >
          <Logo size="md" showText={false} />
          <p>ჯერ არცერთი მკითხაობა არ გაქვს</p>
          <Link href="/readings/new" className="btn-gold">
            პირველი მკითხაობა
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {readings.map((r) => {
            const status = STATUS_KA[r.status] ?? {
              label: r.status,
              color: "var(--n-text-dim)",
            };
            return (
              <li key={r.id}>
                <Link
                  href={`/readings/${r.id}`}
                  className="glass-card flex items-center justify-between p-4 transition hover:border-[var(--n-border-strong)]"
                >
                  <div>
                    <p style={{ color: "var(--n-cream)" }}>
                      მკითხაობა
                    </p>
                    <p className="text-xs" style={{ color: "var(--n-text-dim)" }}>
                      {new Date(r.createdAt).toLocaleDateString("ka-GE", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <span className="text-xs font-medium" style={{ color: status.color }}>
                    {status.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
