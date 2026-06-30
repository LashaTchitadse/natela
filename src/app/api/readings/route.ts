import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { runReadingPipeline } from "@/lib/reading-pipeline";

export const runtime = "nodejs";

const TOPICS = ["love", "career", "money", "health", "general"] as const;
type Topic = (typeof TOPICS)[number];

const MAX_IMAGES = 3;
const MAX_BYTES = 8 * 1024 * 1024; // 8MB / სურათი
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

const DELAY = parseInt(process.env.READING_DELAY_SECONDS ?? "180", 10);
const DAILY_LIMIT = parseInt(process.env.DAILY_READING_LIMIT ?? "1", 10);

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

function extFor(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const profile = await prisma.birthProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    return NextResponse.json(
      { error: "ჯერ შეავსეთ დაბადების მონაცემები" },
      { status: 409 },
    );
  }

  // დღიური ლიმიტი
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCount = await prisma.reading.count({
    where: { userId: session.user.id, createdAt: { gte: startOfDay } },
  });
  if (todayCount >= DAILY_LIMIT) {
    return NextResponse.json(
      { error: "დღევანდელი მკითხაობების ლიმიტი ამოწურულია, სცადეთ ხვალ" },
      { status: 429 },
    );
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

  const topic = "general"; // ყველა თემას ერთად ფარავს

  const files = form
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    return NextResponse.json(
      { error: "ატვირთეთ ფინჯნის მინიმუმ ერთი ფოტო" },
      { status: 400 },
    );
  }
  if (files.length > MAX_IMAGES) {
    return NextResponse.json(
      { error: `მაქსიმუმ ${MAX_IMAGES} ფოტო` },
      { status: 400 },
    );
  }
  for (const f of files) {
    if (!ALLOWED.has(f.type)) {
      return NextResponse.json(
        { error: "დაშვებულია მხოლოდ JPG, PNG ან WEBP" },
        { status: 400 },
      );
    }
    if (f.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "ფოტო ძალიან დიდია (მაქს. 8MB)" },
        { status: 400 },
      );
    }
  }

  const reading = await prisma.reading.create({
    data: {
      userId: session.user.id,
      topic: topic as Topic,
      status: "pending",
      deliverDelaySeconds: DELAY,
      readyAt: new Date(Date.now() + DELAY * 1000),
    },
  });

  const dir = path.join(UPLOAD_DIR, reading.id);
  await mkdir(dir, { recursive: true });

  let idx = 0;
  for (const f of files) {
    const buf = Buffer.from(await f.arrayBuffer());
    const filename = `${idx}.${extFor(f.type)}`;
    const filePath = path.join(dir, filename);
    await writeFile(filePath, buf);
    await prisma.readingImage.create({
      data: { readingId: reading.id, filePath, angle: `angle-${idx}` },
    });
    idx++;
  }

  // fire-and-forget — long-running node server-ზე იმავე პროცესში მუშავდება
  void runReadingPipeline(reading.id);

  return NextResponse.json(
    { id: reading.id, deliverDelaySeconds: DELAY },
    { status: 201 },
  );
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }
  const readings = await prisma.reading.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, topic: true, status: true, createdAt: true },
  });
  return NextResponse.json({ readings });
}
