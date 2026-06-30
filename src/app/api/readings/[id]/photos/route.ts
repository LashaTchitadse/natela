import { NextResponse } from "next/server";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { runReadingPipeline } from "@/lib/reading-pipeline";

export const runtime = "nodejs";

const MAX_IMAGES = 3;
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const DELAY = parseInt(process.env.READING_DELAY_SECONDS ?? "180", 10);

function extFor(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

/**
 * POST /api/readings/[id]/photos
 * ფოტოების ხელახლა ატვირთვა needs_photos სტატუსის reading-ისთვის.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const { id } = await params;
  const reading = await prisma.reading.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!reading || reading.userId !== session.user.id) {
    return NextResponse.json({ error: "ვერ მოიძებნა" }, { status: 404 });
  }

  if (reading.status !== "needs_photos") {
    return NextResponse.json(
      { error: "ფოტოების ხელახლა ატვირთვა შეუძლებელია ამ სტატუსში" },
      { status: 409 },
    );
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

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

  // ძველი ფოტოების წაშლა
  await prisma.readingImage.deleteMany({ where: { readingId: id } });
  const dir = path.join(UPLOAD_DIR, id);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  // ახალი ფოტოების შენახვა
  let idx = 0;
  for (const f of files) {
    const buf = Buffer.from(await f.arrayBuffer());
    const filename = `${idx}.${extFor(f.type)}`;
    const filePath = path.join(dir, filename);
    await writeFile(filePath, buf);
    await prisma.readingImage.create({
      data: { readingId: id, filePath, angle: `angle-${idx}` },
    });
    idx++;
  }

  // ძველი artifact-ის წაშლა (თუ არსებობს)
  await prisma.readingArtifact.deleteMany({ where: { readingId: id } });

  // სტატუსის განახლება და pipeline-ის ხელახლა გაშვება
  await prisma.reading.update({
    where: { id },
    data: {
      status: "pending",
      error: null,
      readyAt: new Date(Date.now() + DELAY * 1000),
    },
  });

  void runReadingPipeline(id);

  return NextResponse.json({ id, status: "processing" });
}
