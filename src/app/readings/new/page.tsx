import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import NewReadingForm from "@/components/NewReadingForm";
import Logo from "@/components/Logo";

export default async function NewReadingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await prisma.birthProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) redirect("/profile/birth");

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col gap-6 p-6 pt-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" showText={false} />
          <h1
            className="font-[family-name:var(--font-noto-serif-georgian)] text-xl font-semibold"
            style={{ color: "var(--n-cream)" }}
          >
            ახალი მკითხაობა
          </h1>
        </div>
        <Link href="/" className="text-sm" style={{ color: "var(--n-text-dim)" }}>
          მთავარი
        </Link>
      </div>
      <NewReadingForm />
    </main>
  );
}
