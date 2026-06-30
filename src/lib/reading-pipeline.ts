import { readFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { Type } from "@google/genai";
import { prisma } from "./prisma";
import { gemini, AI_ENABLED, VISION_MODEL, generateWithRetry } from "./gemini";
import type { NatalChart } from "./astro";
import { distillPersona } from "./persona";
import { buildPsychoProfile } from "./psychoprofile";
import {
  generateNarrativeAgentic,
  type AgentSymbol,
} from "./narrative-agent";

const TOPIC_KA: Record<string, string> = {
  love: "სიყვარული და ურთიერთობები",
  career: "კარიერა და საქმე",
  money: "ფული და კეთილდღეობა",
  health: "ჯანმრთელობა და ენერგია",
  general: "ზოგადი მომავალი",
};

const REGION_KA: Record<string, string> = {
  rim: "ფინჯნის პირი (ახლო მომავალი)",
  middle: "ფინჯნის შუა (მიმდინარე მოვლენები)",
  bottom: "ფინჯნის ძირი (შორეული ან ღრმა საკითხები)",
  handle: "ფინჯნის ყური (პიროვნება, სახლი, ახლობლები)",
};

export interface VisionSymbol {
  slug: string;
  region: string;
  confidence: number;
  note?: string;
}

export interface VisionResult {
  detected_symbols: VisionSymbol[];
  overall_impression: string;
}

interface MatchedSymbol extends VisionSymbol {
  nameKa: string;
  meaningKa: string;
  regionKa: string;
}

function mimeTypeFor(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

// ──────────────────────────────────────────────
// 1. VISION — სიმბოლოების ამოცნობა
// ──────────────────────────────────────────────
async function analyzeImages(
  imagePaths: string[],
  vocab: { slug: string; nameKa: string }[],
): Promise<VisionResult> {
  if (!AI_ENABLED || !gemini) {
    return mockVision(vocab);
  }

  const slugList = vocab.map((v) => `${v.slug} (${v.nameKa})`).join(", ");

  const imageParts = await Promise.all(
    imagePaths.map(async (p) => {
      const data = await readFile(p);
      return {
        inlineData: {
          mimeType: mimeTypeFor(p),
          data: data.toString("base64"),
        },
      };
    }),
  );

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      detected_symbols: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            slug: { type: Type.STRING },
            region: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            note: { type: Type.STRING },
          },
          required: ["slug", "region", "confidence"],
        },
      },
      overall_impression: { type: Type.STRING },
    },
    required: ["detected_symbols", "overall_impression"],
  };

  const res = await generateWithRetry({
    model: VISION_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          ...imageParts,
          {
            text:
              "ეს არის ყავის ნალექიანი ფინჯნის ფოტო(ები). იმოქმედე ფინჯნის მკითხაობის (tasseography) ტრადიციით. " +
              "ძალიან ყურადღებით დაათვალიერე ნალექის ყველა ზონა — პირი, შუა ნაწილი, ძირი და ყურის გარშემო. " +
              "ამოიცანი 5-12 სიმბოლო მხოლოდ ამ ლექსიკონიდან: " +
              slugList +
              ". იყავი ყურადღებიანი: პატარა ფორმებიც მნიშვნელოვანია, ბუნდოვანი ფორმებიც შეიტანე დაბალი confidence-ით. " +
              "თითოეულს მიუთითე region (rim, middle, bottom ან handle — სად მდებარეობს ფინჯანში) და confidence (0-1). " +
              "slug უნდა იყოს მხოლოდ ლექსიკონიდან.",
          },
        ],
      },
    ],
    config: {
      maxOutputTokens: 2048,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const raw = res.text ?? "{}";
  let parsed: VisionResult;
  try {
    parsed = JSON.parse(raw) as VisionResult;
  } catch {
    // Gemini-ს thinking მოდელებმა შეიძლება ტექსტში markdown გამოურიონ
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("vision: JSON ვერ მოიძებნა პასუხში");
    parsed = JSON.parse(jsonMatch[0]) as VisionResult;
  }
  if (!parsed.detected_symbols || parsed.detected_symbols.length === 0) {
    throw new Error("vision: სიმბოლოები ვერ ამოიცნო");
  }
  return parsed;
}

// ──────────────────────────────────────────────
// 2. სიმბოლოების ლექსიკონთან დაკავშირება
// ──────────────────────────────────────────────
async function matchSymbols(
  vision: VisionResult,
): Promise<MatchedSymbol[]> {
  const slugs = vision.detected_symbols.map((s) => s.slug);
  const dbSymbols = await prisma.symbol.findMany({
    where: { slug: { in: slugs } },
  });
  const bySlug = new Map(dbSymbols.map((s) => [s.slug, s]));

  return vision.detected_symbols
    .map((s) => {
      const db = bySlug.get(s.slug);
      if (!db) return null;
      return {
        ...s,
        nameKa: db.nameKa,
        meaningKa: db.meaningKa,
        regionKa: REGION_KA[s.region] ?? s.region,
      } satisfies MatchedSymbol;
    })
    .filter((x): x is MatchedSymbol => x !== null);
}

// ──────────────────────────────────────────────
// MOCK რეჟიმი (გასაღების გარეშე)
// ──────────────────────────────────────────────
function mockVision(vocab: { slug: string; nameKa: string }[]): VisionResult {
  const regions = ["rim", "middle", "bottom", "handle"];
  const picks = vocab.slice(0, 4);
  return {
    detected_symbols: picks.map((v, i) => ({
      slug: v.slug,
      region: regions[i % regions.length],
      confidence: 0.6 + (i % 3) * 0.1,
    })),
    overall_impression:
      "[MOCK] ფინჯანი მშვიდ, მაგრამ მოძრავ ენერგიას ასახავს.",
  };
}

// ──────────────────────────────────────────────
// ორკესტრაცია
// ──────────────────────────────────────────────
export async function runReadingPipeline(readingId: string): Promise<void> {
  try {
    await prisma.reading.update({
      where: { id: readingId },
      data: { status: "processing" },
    });

    const reading = await prisma.reading.findUnique({
      where: { id: readingId },
      include: { images: true, user: { include: { birthProfile: true } } },
    });
    if (!reading) throw new Error("reading not found");
    if (!reading.user.birthProfile) throw new Error("birth profile not found");

    const chart = reading.user.birthProfile
      .computedChart as unknown as NatalChart;

    const vocab = await prisma.symbol.findMany({
      select: { slug: true, nameKa: true },
    });

    const imagePaths = reading.images.map((i) => i.filePath);
    const vision = await analyzeImages(imagePaths, vocab);
    const matched = await matchSymbols(vision);

    // თუ სიმბოლოები ძალიან ცოტაა და confidence-იც დაბალია — ფოტოები არასაკმარისია
    const highConfSymbols = matched.filter((s) => s.confidence >= 0.4);
    if (highConfSymbols.length < 2) {
      await prisma.reading.update({
        where: { id: readingId },
        data: {
          status: "needs_photos",
          error:
            "ფინჯნის ფოტოებში საკმარისი სიმბოლოები ვერ ამოიცნო. " +
            "გთხოვთ, ატვირთოთ უფრო მკაფიო ფოტოები კარგ განათებაზე.",
        },
      });
      return;
    }

    // ნატალური რუკა → ნეიტრალური პიროვნული მინიშნებები (ასტრო ფონზე, ფარულად)
    const personaHints = distillPersona(chart);
    const psychoProfile = buildPsychoProfile(chart);

    const agentSymbols: AgentSymbol[] = matched.map((m) => ({
      slug: m.slug,
      nameKa: m.nameKa,
      meaningKa: m.meaningKa,
      region: m.region,
      regionKa: m.regionKa,
      confidence: m.confidence,
    }));

    const narrative = await generateNarrativeAgentic({
      topicKa: "ზოგადი მომავალი, სიყვარული და ურთიერთობები, კარიერა და საქმე, ფული და კეთილდღეობა",
      symbols: agentSymbols,
      overall: vision.overall_impression,
      personaHints,
      imagePaths,
      psychoProfile,
    });

    await prisma.readingArtifact.create({
      data: {
        readingId,
        visionJson: vision as unknown as Prisma.InputJsonValue,
        matchedSymbols: matched as unknown as Prisma.InputJsonValue,
        // ასტრო-კონტექსტი ინახება მხოლოდ შიდა მიზნებისთვის (UI-ში არ ჩანს)
        astroContext: {
          sun: chart.sun.signKa,
          moon: chart.moon.signKa,
          ascendant: chart.ascendant?.signKa ?? null,
        },
        narrativeText: narrative.text,
        modelMeta: {
          aiEnabled: AI_ENABLED,
          visionModel: AI_ENABLED ? VISION_MODEL : "mock",
          ...narrative.meta,
        },
      },
    });

    await prisma.reading.update({
      where: { id: readingId },
      data: { status: "ready" },
    });
  } catch (err) {
    await prisma.reading.update({
      where: { id: readingId },
      data: {
        status: "failed",
        error: err instanceof Error ? err.message : "უცნობი შეცდომა",
      },
    });
  }
}
