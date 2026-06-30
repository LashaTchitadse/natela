import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const { id } = await params;
  const reading = await prisma.reading.findUnique({
    where: { id },
    include: { artifact: true },
  });
  if (!reading || reading.userId !== session.user.id) {
    return NextResponse.json({ error: "ვერ მოიძებნა" }, { status: 404 });
  }

  const now = Date.now();
  const readyAtMs = reading.readyAt?.getTime() ?? now;
  const delayPassed = now >= readyAtMs;
  const secondsRemaining = Math.max(0, Math.ceil((readyAtMs - now) / 1000));

  // გამოაშკარავება მხოლოდ მაშინ, როცა AI დაასრულა და ხელოვნური დაყოვნებაც გავიდა
  const revealed = reading.status === "ready" && delayPassed;

  if (reading.status === "failed") {
    return NextResponse.json({
      id: reading.id,
      status: "failed",
      error: reading.error,
    });
  }

  if (reading.status === "needs_photos") {
    return NextResponse.json({
      id: reading.id,
      status: "needs_photos",
      error: reading.error,
    });
  }

  if (!revealed) {
    return NextResponse.json({
      id: reading.id,
      status: "processing",
      secondsRemaining,
    });
  }

  return NextResponse.json({
    id: reading.id,
    status: "ready",
    topic: reading.topic,
    createdAt: reading.createdAt,
    narrative: reading.artifact?.narrativeText ?? "",
    matchedSymbols: reading.artifact?.matchedSymbols ?? [],
  });
}
