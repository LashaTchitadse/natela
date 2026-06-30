import Link from "next/link";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import Logo from "@/components/Logo";

export default async function Home() {
  const session = await auth();
  const profile = session?.user?.id
    ? await prisma.birthProfile.findUnique({
        where: { userId: session.user.id },
      })
    : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-10 p-6 text-center">
      {/* Hero */}
      <div className="flex flex-col items-center gap-4">
        <Logo size="lg" />
        <p
          className="font-[family-name:var(--font-noto-serif-georgian)] text-lg"
          style={{ color: "var(--n-cream)" }}
        >
          შენს ფინჯანში ჩავიხედავ
        </p>
        <div className="ornament w-48">
          <span style={{ color: "var(--n-gold-dim)" }}>&#10022;</span>
        </div>
      </div>

      {/* Actions */}
      {!session ? (
        <div className="flex flex-col gap-4">
          <Link href="/register" className="btn-gold text-center">
            დაიწყე
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium"
            style={{ color: "var(--n-gold)" }}
          >
            უკვე გაქვს ანგარიში? შესვლა
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {!profile ? (
            <Link href="/profile/birth" className="btn-gold text-center">
              შეავსე დაბადების მონაცემები
            </Link>
          ) : (
            <Link href="/readings/new" className="btn-gold text-center">
              ახალი მკითხაობა
            </Link>
          )}
          <Link
            href="/readings"
            className="btn-gold-outline text-center"
          >
            ჩემი მკითხაობები
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="text-sm"
              style={{ color: "var(--n-text-dim)" }}
            >
              გასვლა ({session.user?.email})
            </button>
          </form>
        </div>
      )}

      <p className="text-xs" style={{ color: "var(--n-text-faint)" }}>
        გასართობი მიზნით
      </p>
    </main>
  );
}
