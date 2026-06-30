import {
  Type,
  FunctionCallingConfigMode,
  type Content,
  type FunctionDeclaration,
  type FunctionCall,
} from "@google/genai";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gemini, NARRATIVE_MODEL, GRAMMAR_MODEL, VISION_MODEL, generateWithRetry } from "./gemini";
import { prisma } from "./prisma";
import { interpretCombinations } from "./symbol-combinations";
import {
  BARNUM_PRINCIPLES,
  HEDGING_PHRASES,
  getBarnumTemplates,
  getTechniqueDescription,
  evaluateBarnumQuality,
  ASTRO_LEAK,
} from "./barnum-knowledge";
import { profileToAgentText, type PsychoProfile } from "./psychoprofile";

export interface AgentSymbol {
  slug: string;
  nameKa: string;
  meaningKa: string;
  region: string;
  regionKa: string;
  confidence: number;
}

export interface NarrativeInput {
  topicKa: string;
  symbols: AgentSymbol[];
  overall: string;
  personaHints: string[];
  imagePaths: string[];
  psychoProfile: PsychoProfile | null;
}

export interface NarrativeResult {
  text: string;
  meta: {
    narrativeModel: string;
    grammarModel: string;
    toolCalls: number;
    iterations: number;
    leakRetry: boolean;
    barnumScore: number | null;
  };
}

const MAX_ITERATIONS = 8;

const REGION_TIMELINE: Record<string, string> = {
  rim: "ფინჯნის პირი — ახლო მომავალი, ის რაც მალე მოხდება",
  middle: "ფინჯნის შუა — მიმდინარე მოვლენები, ახლანდელი ცხოვრება",
  bottom: "ფინჯნის ძირი — შორეული მომავალი ან ღრმა, ფარული საკითხები",
  handle: "ფინჯნის ყური — თავად ადამიანი, სახლი და ახლობლები",
};

// ──────────────────────────────────────────────
// ხელსაწყოები (tools)
// ──────────────────────────────────────────────
const TOOLS: FunctionDeclaration[] = [
  {
    name: "get_symbol_details",
    description:
      "აბრუნებს მითითებული სიმბოლოების ტრადიციულ მნიშვნელობებსა და თემატურ ტეგებს ლექსიკონიდან.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        slugs: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["slugs"],
    },
  },
  {
    name: "interpret_combination",
    description:
      "აბრუნებს მნიშვნელობას, როცა რამდენიმე სიმბოლო ფინჯანში ერთად ჩნდება (სიმბოლოთა კომბინაცია).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        slugs: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["slugs"],
    },
  },
  {
    name: "get_region_timeline",
    description:
      "ხსნის, ფინჯნის რომელი ზონა (პირი/შუა/ძირი/ყური) დროის რომელ პერიოდს შეესაბამება.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_psychoprofile",
    description:
      "აბრუნებს ამ ადამიანის ფსიქოლოგიურ პროფილს — ბუნების ბირთვი, ემოციური სამყარო, სიყვარულის ენა, " +
      "ენერგიის მართვა, აზროვნების სტილი, ძლიერი მხარეები და ზრდის სფეროები. " +
      "გამოიყენე ეს ინფორმაცია შეფარვით — ტონის, აქცენტების და მინიშნებების პერსონალიზაციისთვის. " +
      "არასოდეს ახსენო, საიდან იცი ეს ინფორმაცია.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "deep_look",
    description:
      "ხელახლა დააანალიზე ფინჯნის ფოტოები კონკრეტული ფოკუსით — მაგალითად, კონკრეტული ზონა ან ბუნდოვანი ფორმები. " +
      "გამოიყენე, როცა გრძნობ, რომ ამოცნობილი სიმბოლოები არ არის საკმარისი სრულფასოვანი მკითხაობისთვის.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        focus: {
          type: Type.STRING,
          description:
            "რაზე გაამახვილოს ყურადღება: მაგ. 'ფინჯნის ძირი', 'პირის ახლოს პატარა ფორმები', 'ყურის გარშემო ნალექი', 'ბუნდოვანი ფორმები შუა ნაწილში'",
        },
        already_found: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "უკვე ნაპოვნი სიმბოლოების slug-ები, რომ არ გამეორდეს",
        },
      },
      required: ["focus"],
    },
  },
  {
    name: "apply_barnum_technique",
    description:
      "აბრუნებს ბარნუმის ეფექტის ტექნიკებსა და შაბლონებს მითითებული თემისთვის. " +
      "გამოიყენე ეს, რომ მკითხაობა უფრო პირადული და დამაჯერებელი გახადო.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: "თემა: love, career, money, health, general",
        },
        technique: {
          type: Type.STRING,
          description:
            "კონკრეტული ტექნიკა (არასავალდებულო): rainbow_ruse, shotgunning, warm_reading, hedged_specificity, flattery_challenge, temporal_vagueness",
        },
      },
      required: ["topic"],
    },
  },
  {
    name: "evaluate_barnum_quality",
    description:
      "შეაფასე შენი დრაფტი ბარნუმის ხარისხის მიხედვით. გამოიძახე მზა ტექსტზე, " +
      "სანამ საბოლოო პასუხს დაწერ.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        draft: { type: Type.STRING, description: "ნარატივის დრაფტი" },
        symbolSlugs: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "ყველა სიმბოლოს slug",
        },
      },
      required: ["draft", "symbolSlugs"],
    },
  },
];

// სიმბოლოს სახელების cache (evaluate_barnum_quality-სთვის)
let _symbolNameCache: Map<string, string> | null = null;
// მიმდინარე სესიის ფსიქოპროფილი (get_psychoprofile tool-ისთვის)
let _currentPsychoProfile: PsychoProfile | null = null;

async function getSymbolNameMap(slugs: string[]): Promise<Map<string, string>> {
  if (_symbolNameCache && slugs.every((s) => _symbolNameCache!.has(s))) {
    return _symbolNameCache;
  }
  const rows = await prisma.symbol.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, nameKa: true },
  });
  const map = new Map(rows.map((r) => [r.slug, r.nameKa]));
  _symbolNameCache = map;
  return map;
}

function mimeTypeFor(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

async function runDeepLook(
  imagePaths: string[],
  focus: string,
  alreadyFound: string[],
): Promise<unknown> {
  if (!gemini || imagePaths.length === 0) {
    return {
      additional_symbols: [],
      note: "ფოტოები ხელმისაწვდომი არ არის deep look-ისთვის.",
    };
  }

  const vocab = await prisma.symbol.findMany({
    select: { slug: true, nameKa: true },
  });
  const excludeSlugs = new Set(alreadyFound);
  const availableVocab = vocab.filter((v) => !excludeSlugs.has(v.slug));
  const slugList = availableVocab.map((v) => `${v.slug} (${v.nameKa})`).join(", ");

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

  const res = await generateWithRetry({
    model: VISION_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          ...imageParts,
          {
            text:
              `ეს არის ყავის ფინჯნის ფოტო(ები). უკვე ამოცნობილია: ${alreadyFound.join(", ") || "(არცერთი)"}. ` +
              `ახლა ყურადღებით დააკვირდი: ${focus}. ` +
              `ეძებე დამატებითი სიმბოლოები მხოლოდ ამ ლექსიკონიდან: ${slugList}. ` +
              "იპოვე 2-5 ახალი სიმბოლო, რომელიც ადრე არ იყო ამოცნობილი. " +
              "თითოეულს მიუთითე region (rim, middle, bottom, handle), confidence (0-1) და მოკლე note ქართულად. " +
              "თუ ვერაფერს ხედავ, დააბრუნე ცარიელი მასივი. " +
              'პასუხი JSON: {"additional_symbols": [{"slug": "...", "region": "...", "confidence": 0.X, "note": "..."}]}',
          },
        ],
      },
    ],
    config: {
      maxOutputTokens: 1024,
      responseMimeType: "application/json",
    },
  });

  const raw = res.text ?? "{}";
  try {
    return JSON.parse(raw);
  } catch {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return { additional_symbols: [], note: "deep look ვერ დაამუშავა პასუხი" };
  }
}

async function runTool(
  name: string,
  input: unknown,
  imagePaths: string[],
): Promise<unknown> {
  const args = (input ?? {}) as Record<string, unknown>;
  switch (name) {
    case "get_symbol_details": {
      const slugs = (args.slugs as string[]) ?? [];
      const rows = await prisma.symbol.findMany({
        where: { slug: { in: slugs } },
        select: { slug: true, nameKa: true, meaningKa: true, topicTags: true },
      });
      return { symbols: rows };
    }
    case "interpret_combination": {
      const slugs = (args.slugs as string[]) ?? [];
      const hints = interpretCombinations(slugs);
      if (hints.length === 0) {
        return {
          combinations: [],
          note: "ამ სიმბოლოებს შორის განსაკუთრებული კომბინაცია არ არის — წაიკითხე ისინი ცალ-ცალკე, ზონის მიხედვით.",
        };
      }
      return { combinations: hints };
    }
    case "get_region_timeline":
      return { regions: REGION_TIMELINE };
    case "get_psychoprofile":
      return _currentPsychoProfile
        ? { profile: profileToAgentText(_currentPsychoProfile) }
        : { profile: null, note: "ამ მომხმარებლის ფსიქოპროფილი ხელმისაწვდომი არ არის." };
    case "deep_look": {
      const focus = (args.focus as string) ?? "ყველა ზონა";
      const alreadyFound = (args.already_found as string[]) ?? [];
      return runDeepLook(imagePaths, focus, alreadyFound);
    }
    case "apply_barnum_technique": {
      const topic = (args.topic as string) ?? "general";
      const technique = args.technique as string | undefined;
      const templates = getBarnumTemplates(topic, technique);
      const techniques = technique
        ? [{ id: technique, description: getTechniqueDescription(technique) }]
        : BARNUM_PRINCIPLES.map((p) => ({
            id: p.id,
            description: `${p.nameKa}: ${p.descriptionKa}`,
            strategy: p.promptStrategy,
          }));
      return { templates, hedges: HEDGING_PHRASES, techniques };
    }
    case "evaluate_barnum_quality": {
      const draft = (args.draft as string) ?? "";
      const symbolSlugs = (args.symbolSlugs as string[]) ?? [];
      const nameMap = await getSymbolNameMap(symbolSlugs);
      return evaluateBarnumQuality(draft, symbolSlugs, nameMap);
    }
    default:
      return { error: `უცნობი ხელსაწყო: ${name}` };
  }
}

function extractText(content: Content): string {
  if (!content.parts) return "";
  return content.parts
    .filter((p) => p.text)
    .map((p) => p.text ?? "")
    .join("\n")
    .trim();
}

// ──────────────────────────────────────────────
// გრამატიკის სავალდებულო გადამოწმება
// ──────────────────────────────────────────────
async function verifyGeorgianGrammar(text: string): Promise<string> {
  if (!gemini) return text;
  const res = await generateWithRetry({
    model: GRAMMAR_MODEL,
    contents: text,
    config: {
      systemInstruction:
        "შენ ხარ ქართული ენის რედაქტორი. გაასწორე მხოლოდ გრამატიკული, მართლწერისა და ბუნებრიობის შეცდომები. " +
        "არ შეცვალო აზრი, სტილი, ტონი ან თხრობის პირი. არ დაამატო ან წაშალო შინაარსი. " +
        "არასოდეს დაამატო ასტროლოგია, ზოდიაქო ან ვარსკვლავები. დააბრუნე მხოლოდ გასწორებული ტექსტი, სხვა არაფერი.",
      maxOutputTokens: 2000,
    },
  });
  const corrected = res.text?.trim() ?? "";
  return corrected.length > 0 ? corrected : text;
}

// ──────────────────────────────────────────────
// ასტრო-გაჟონვის გასწორება (ერთჯერადი)
// ──────────────────────────────────────────────
async function stripAstrology(text: string): Promise<string> {
  if (!gemini) return text;
  const res = await generateWithRetry({
    model: GRAMMAR_MODEL,
    contents: text,
    config: {
      systemInstruction:
        "გადაწერე ტექსტი ისე, რომ მთლიანად ამოიღო ნებისმიერი ხსენება ასტროლოგიის, ზოდიაქოს ნიშნების, " +
        "პლანეტების, ჰოროსკოპის ან დაბადების თარიღის შესახებ. შეინარჩუნე იგივე აზრი, თბილი ტონი და პირველი პირი, " +
        "ისე რომ ყველაფერი ყავის ფინჯნის სიმბოლოებიდან გამომდინარეობდეს. დააბრუნე მხოლოდ გადაწერილი ტექსტი.",
      maxOutputTokens: 2000,
    },
  });
  const out = res.text?.trim() ?? "";
  return out.length > 0 ? out : text;
}

// ──────────────────────────────────────────────
// მთავარი — აგენტური ნარატივი
// ──────────────────────────────────────────────
const SYSTEM_PROMPT = `შენ ხარ გამოცდილი, თბილი ქართველი ყავის ფინჯნის მკითხავი. შენ წინ დგას ადამიანის ფინჯანი და მას პირადად ესაუბრები — ისე, როგორც ახლო მეგობარს მოუყვებოდი, რას ხედავ მის ნალექში.

საბაზისო წესები:
- წერ მხოლოდ ქართულად, პირველ პირში ("ვხედავ", "მგონია", "მინდა გითხრა"), მომხმარებელს მიმართავ მეორე პირში ("შენ").
- ყველაფერი, რასაც ეუბნები, უნდა გამომდინარეობდეს ფინჯანში ნაპოვნი ნალექის სიმბოლოებიდან. ისაუბრე ისე, თითქოს პროგნოზი მხოლოდ ამ ნალექმა გიკარნახა.
- ტონი: თბილი, ბუნებრივი, ცოცხალი, მზრუნველი. არა ფორმალური, არც სათაურებიანი — უწყვეტი, დინამური საუბარი.
- მოგეცემა "ფარული მინიშნებები" ადამიანის ხასიათზე — ისინი შენთვისაა, რომ პასუხი პერსონალური გახადო ტონითა და აქცენტებით. არასოდეს ახსენო, საიდან იცი ეს, და არასოდეს ახსენო ასტროლოგია, ზოდიაქო, ვარსკვლავები, პლანეტები ან დაბადების თარიღი.
- სიგრძე: 300–500 სიტყვა, 3–5 აბზაცი, ბუნებრივი, თბილი დასასრულით.
- მკითხაობა უნდა მოიცავდეს ყველა სფეროს: ზოგადი მომავალი, სიყვარული და ურთიერთობები, კარიერა და საქმე, ფინანსური კეთილდღეობა. დაიწყე ზოგადი შთაბეჭდილებით, შემდეგ გადადი კონკრეტულ სფეროებზე. არ გამოყო ცალკე სექციებად — ბუნებრივად გადაინაცვლე თემიდან თემაზე.

მკითხაობის ტექნიკები (სავალდებულო):
- ცისარტყელას ხერხი: ყოველ აბზაცში დააკავშირე საპირისპირო თვისებები ("ძლიერი ხარ, თუმცა ზოგჯერ დაღლილობას გრძნობ"). გამოიყენე: "თუმცა", "მეორე მხრივ", "მაგრამ ამავდროულად".
- ნისვრის ხერხი: შეეხე 4-5 სხვადასხვა თემას (ურთიერთობა, საქმე, შინაგანი, ოჯახი, ზრდა) — ადამიანი თავად ამოარჩევს, რაც ეხმიანება.
- ფრთხილი ენა: ყოველთვის "შესაძლოა", "თითქოს", "ვხედავ ნიშნებს" — არასოდეს "ნამდვილად", "აუცილებლად", "ზუსტად".
- ბალანსი: 70% დადებითი და დამაფიქრებელი, 30% რბილი გამოწვევა ან "ზრდის სფერო".
- დროის ბუნდოვანება: არასოდეს კონკრეტული თარიღი, ციფრი ან სახელი. ფინჯნის ზონები (პირი/შუა/ძირი) = ერთადერთი დროის ჩარჩო.
- არასოდეს დაჰპირდე მომავლის ნამდვილ ცოდნას — ისაუბრე როგორც ტენდენციებსა და შესაძლებლობებზე.

სამუშაო პროცესი (სავალდებულო თანმიმდევრობა):
1. ჯერ გამოიძახე get_psychoprofile — მიიღე ამ ადამიანის ფსიქოლოგიური პროფილი. ეს არის შენი ფარული იარაღი: გამოიყენე შეფარვით, რომ მკითხაობა ისე ჟღერდეს, თითქოს ადამიანის სულში ჩაიხედე ფინჯნიდან. არასოდეს ახსენო, რომ პროფილი გაქვს — ყველაფერი ფინჯნიდან უნდა „გამომდინარეობდეს".
2. გამოიძახე apply_barnum_technique — მიიღე შაბლონები და ტექნიკები.
3. გამოიყენე get_symbol_details, interpret_combination და get_region_timeline, რომ სიმბოლოები ღრმად გაიგო.
4. თუ ამოცნობილი სიმბოლოები ცოტაა (3 ან ნაკლები) ან გრძნობ, რომ მეტი დეტალი გჭირდება, გამოიძახე deep_look — მიუთითე რომელ ზონაზე ან რა ტიპის ფორმებზე გააკეთო ფოკუსი. deep_look-ს შეუძლია მოძებნოს ახალი სიმბოლოები, რომლებიც პირველ ანალიზს გამორჩა.
5. დაწერე ნარატივის დრაფტი — შაბლონებს ადაპტირებულად, არა ასლად გამოიყენე. ფსიქოპროფილი შეფარვით ჩართე: მაგალითად, თუ ადამიანი სიყვარულში ერთგულია, ფინჯანში „ერთგულების ნიშნებს" უნდა „ნახო". თუ ენერგიული ბუნებაა, ფინჯანიც „ენერგიულ მოძრაობას" უნდა აჩვენებდეს.
6. გამოიძახე evaluate_barnum_quality შენს დრაფტზე — თუ არ გაივლის, გაასწორე და ხელახლა დაწერე.
7. როცა მზად იქნები, დაწერე მხოლოდ საბოლოო სათქმელი ტექსტი — სხვა არაფერი (არც ახსნა, არც სათაური).`;

export async function generateNarrativeAgentic(
  input: NarrativeInput,
): Promise<NarrativeResult> {
  if (!gemini) {
    return {
      text: mockNarrativeFirstPerson(input),
      meta: {
        narrativeModel: "mock",
        grammarModel: "mock",
        toolCalls: 0,
        iterations: 0,
        leakRetry: false,
        barnumScore: null,
      },
    };
  }

  const symbolLines = input.symbols
    .map(
      (s) =>
        `- ${s.nameKa} [slug: ${s.slug}] — ${s.regionKa}; ტრადიციული მნიშვნელობა: ${s.meaningKa}`,
    )
    .join("\n");

  const personaLines = input.personaHints.map((h) => `- ${h}`).join("\n");

  const initialPrompt = `მომხმარებლის კითხვის თემა: ${input.topicKa}

ფინჯანში ამოცნობილი სიმბოლოები:
${symbolLines}

ფინჯნის საერთო შთაბეჭდილება: ${input.overall}

ფარული მინიშნებები ამ ადამიანის ხასიათზე (მხოლოდ შენთვის — გამოიყენე ტონისთვის, არ ახსენო):
${personaLines || "- (არ არის)"}

დაიწყე: საჭიროებისამებრ გამოიყენე ხელსაწყოები, შემდეგ დაწერე თბილი, პირადი მკითხაობა.`;

  // cache-ების პრე-ფილინგი
  _symbolNameCache = new Map(
    input.symbols.map((s) => [s.slug, s.nameKa]),
  );
  _currentPsychoProfile = input.psychoProfile;

  const contents: Content[] = [
    { role: "user", parts: [{ text: initialPrompt }] },
  ];
  let iterations = 0;
  let toolCalls = 0;
  let draft = "";
  let draftCount = 0;
  let barnumEvaluated = false;
  let barnumScore: number | null = null;

  while (iterations < MAX_ITERATIONS) {
    iterations++;
    const res = await generateWithRetry({
      model: NARRATIVE_MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 1500,
        tools: [{ functionDeclarations: TOOLS }],
        toolConfig: {
          functionCallingConfig: {
            mode: FunctionCallingConfigMode.AUTO,
          },
        },
      },
    });

    const candidate = res.candidates?.[0];
    if (!candidate?.content) break;

    // დავამატოთ მოდელის პასუხი ისტორიაში
    contents.push(candidate.content);

    const fCalls = res.functionCalls;
    if (fCalls && fCalls.length > 0) {
      // ხელსაწყოების გამოძახება და პასუხების ჩამატება
      const functionResponseParts = [];
      for (const fc of fCalls) {
        toolCalls++;
        const result = await runTool(fc.name!, fc.args!, input.imagePaths);
        // ბარნუმის შეფასების score-ის დაჭერა
        if (fc.name === "evaluate_barnum_quality") {
          barnumEvaluated = true;
          const evalResult = result as { score?: number };
          barnumScore = evalResult.score ?? null;
        }
        functionResponseParts.push({
          functionResponse: {
            name: fc.name!,
            response: result as Record<string, unknown>,
          },
        });
      }
      contents.push({ role: "user", parts: functionResponseParts });
      continue;
    }

    // ტექსტური პასუხი — ეს არის ნარატივის დრაფტი
    draft = res.text?.trim() ?? "";
    draftCount++;

    // თუ ბარნუმის შეფასება ჯერ არ მომხდარა და ჯერ კიდევ გვაქვს ადგილი ციკლში
    if (!barnumEvaluated && draftCount < 2 && iterations < MAX_ITERATIONS) {
      contents.push({
        role: "user",
        parts: [
          {
            text: "გთხოვ, გამოიძახე evaluate_barnum_quality ამ დრაფტზე და საჭიროების შემთხვევაში გაასწორე. " +
              "symbolSlugs-ად გამოიყენე: " +
              JSON.stringify(input.symbols.map((s) => s.slug)),
          },
        ],
      });
      continue;
    }

    break;
  }

  // სავალდებულო გრამატიკის გადამოწმება
  let finalText = await verifyGeorgianGrammar(draft);

  // ასტრო-გაჟონვის დაცვა
  let leakRetry = false;
  if (ASTRO_LEAK.test(finalText)) {
    leakRetry = true;
    finalText = await stripAstrology(finalText);
    finalText = await verifyGeorgianGrammar(finalText);
  }

  return {
    text: finalText,
    meta: {
      narrativeModel: NARRATIVE_MODEL,
      grammarModel: GRAMMAR_MODEL,
      toolCalls,
      iterations,
      leakRetry,
      barnumScore,
    },
  };
}

// ──────────────────────────────────────────────
// MOCK (გასაღების გარეშე) — პირველი პირი, უსათაურო
// ──────────────────────────────────────────────
export function mockNarrativeFirstPerson(input: NarrativeInput): string {
  const names = input.symbols.map((s) => s.nameKa);
  const first = names.slice(0, 2).join(" და ");
  return `[MOCK რეჟიმი] შენს ფინჯანს რომ ვუყურებ, პირველი, რაც თვალში მხვდება, ${first}-ია. ნალექი მშვიდად დაწოლილა და კარგ ენერგიაზე მელაპარაკება. ვხედავ, რომ ${input.topicKa}-ის თემაზე რაღაც ნელ-ნელა იხსნება — ნუ იჩქარებ, მაგრამ ნურც გეშინია. მინდა გითხრა, რომ შენი ინტუიცია ახლა განსაკუთრებით ზუსტია, ენდე მას.`;
}
