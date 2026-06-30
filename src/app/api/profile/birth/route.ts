import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { geocodePlace } from "@/lib/geocode";
import { computeNatalChart } from "@/lib/astro";

export const runtime = "nodejs";

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "თარიღის ფორმატი: YYYY-MM-DD"),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "დროის ფორმატი: HH:mm")
    .nullable()
    .optional(),
  placeName: z.string().min(2, "მიუთითეთ დაბადების ადგილი"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "არასწორი მონაცემები" },
      { status: 400 },
    );
  }

  const geo = await geocodePlace(parsed.data.placeName);
  if (!geo) {
    return NextResponse.json(
      { error: "დაბადების ადგილი ვერ მოიძებნა, სცადეთ სხვაგვარად" },
      { status: 422 },
    );
  }

  const chart = computeNatalChart({
    date: parsed.data.date,
    time: parsed.data.time ?? null,
    lat: geo.lat,
    lng: geo.lng,
  });

  const profile = await prisma.birthProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      birthDate: new Date(parsed.data.date),
      birthTime: parsed.data.time ?? null,
      birthPlaceName: geo.displayName,
      lat: geo.lat,
      lng: geo.lng,
      timezone: chart.timezone,
      computedChart: chart as unknown as Prisma.InputJsonValue,
    },
    update: {
      birthDate: new Date(parsed.data.date),
      birthTime: parsed.data.time ?? null,
      birthPlaceName: geo.displayName,
      lat: geo.lat,
      lng: geo.lng,
      timezone: chart.timezone,
      computedChart: chart as unknown as Prisma.InputJsonValue,
    },
  });

  return NextResponse.json({
    ok: true,
    place: geo.displayName,
    profileId: profile.id,
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }
  const profile = await prisma.birthProfile.findUnique({
    where: { userId: session.user.id },
  });
  return NextResponse.json({ profile });
}
