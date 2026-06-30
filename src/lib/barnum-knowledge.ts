// ბარნუმის ეფექტის ცოდნის ბაზა — მკითხაობის აგენტისთვის
// ყველა ტექსტი ქართულად, რომ აგენტმა პირდაპირ გამოიყენოს.

// ──────────────────────────────────────────────
// ასტრო-გაჟონვის regex (ნარატივ-აგენტიდან რეექსპორტი)
// ──────────────────────────────────────────────
export const ASTRO_LEAK =
  /ზოდიაქ|ასტროლ|ასცენდენტ|ჰოროსკოპ|ნატალ|პლანეტ|მზის ნიშან|მთვარის ნიშან/;

// ──────────────────────────────────────────────
// A. ბარნუმის პრინციპები / ტექნიკები
// ──────────────────────────────────────────────
export interface BarnumPrinciple {
  id: string;
  nameKa: string;
  descriptionKa: string;
  promptStrategy: string;
}

export const BARNUM_PRINCIPLES: BarnumPrinciple[] = [
  {
    id: "rainbow_ruse",
    nameKa: "ცისარტყელას ხერხი",
    descriptionKa:
      "დააკავშირე ერთ წინადადებაში საპირისპირო თვისებები — ადამიანი ყოველთვის ამოიცნობს ერთ-ერთს. " +
      'მაგალითად: "ერთგული ხარ, თუმცა ზოგჯერ საკუთარ სივრცეს ეძებ."',
    promptStrategy:
      'გამოიყენე კონტრასტული კავშირები: "თუმცა", "მეორე მხრივ", "მაგრამ ამავდროულად". ' +
      "ყოველ აბზაცში მინიმუმ ერთი ასეთი წყვილი ჩადე.",
  },
  {
    id: "shotgunning",
    nameKa: "ნისვრის ხერხი",
    descriptionKa:
      "გააკეთე 4-5 სხვადასხვა თემაზე დაკვირვება — ადამიანი თავად ამოარჩევს, რაც ეხმიანება. " +
      "რაც მეტ თემას შეეხები, მით მეტი მოხვედრის შანსია.",
    promptStrategy:
      "მკითხაობაში შეურიე სხვადასხვა სფერო: ურთიერთობა, საქმე, შინაგანი მდგომარეობა, " +
      "ოჯახი, პირადი ზრდა. ერთ თემაზე არ გაჩერდე.",
  },
  {
    id: "warm_reading",
    nameKa: "თბილი წაკითხვა",
    descriptionKa:
      "მომხმარებლის მიერ არჩეული თემა (სიყვარული, კარიერა, ფული, ჯანმრთელობა) უკვე გეუბნება, " +
      "რა აწუხებს. ეს ინფორმაცია გამოიყენე, რომ მკითხაობა ზუსტი ჩანდეს.",
    promptStrategy:
      "თემის არჩევანზე დაეყრდენი: თუ სიყვარულია — ისაუბრე კავშირებზე, ნდობაზე, სიახლოვეზე. " +
      "თუ კარიერაა — ისაუბრე ამბიციებზე, გადაწყვეტილებებზე, ცვლილებებზე.",
  },
  {
    id: "hedged_specificity",
    nameKa: "ფრთხილი კონკრეტულობა",
    descriptionKa:
      'განცხადებები, რომლებიც კონკრეტულად ჟღერს, მაგრამ "გაქცევის გზა" აქვს. ' +
      '"თითქოს ვიღაც...", "შესაძლოა..." — თუ არ დაემთხვა, "შესაძლოა" გიხსნის.',
    promptStrategy:
      "ყოველ მნიშვნელოვან მტკიცებას წინ დაურთე ფრთხილი ფრაზა: " +
      '"ვხედავ ნიშნებს...", "შესაძლოა...", "თითქოს...". არასოდეს "აუცილებლად" ან "ნამდვილად".',
  },
  {
    id: "flattery_challenge",
    nameKa: "შექება და გამოწვევა",
    descriptionKa:
      "70% დადებითი და დამაფიქრებელი, 30% რბილი გამოწვევა ან ზრდის სფერო. " +
      "მხოლოდ შექება საეჭვოა, მხოლოდ კრიტიკა — მტკივნეული. ბალანსი ქმნის ნდობას.",
    promptStrategy:
      "ყოველ 2-3 დადებით დაკვირვებაზე დაამატე ერთი რბილი გამოწვევა: " +
      '"ერთი რამ არის, რასაც ფინჯანი გირჩევს..." ან "ნალექი ერთ სფეროს გამოყოფს, სადაც ყურადღება გჭირდება..."',
  },
  {
    id: "temporal_vagueness",
    nameKa: "დროის ბუნდოვანება",
    descriptionKa:
      'არასოდეს ახსენო კონკრეტული თარიღი ან ვადა. "მალე", "ნელ-ნელა", "ახლო მომავალში" — ' +
      "ფინჯნის ზონები (პირი/შუა/ძირი) არის ერთადერთი დროის ჩარჩო.",
    promptStrategy:
      "დროის ჩვენება მხოლოდ ფინჯნის ზონებით: პირი=ახლო მომავალი, შუა=მიმდინარე, " +
      "ძირი=შორეული/ღრმა. არასოდეს რიცხვი, თვე ან წელი.",
  },
];

// ──────────────────────────────────────────────
// B. ბარნუმის შაბლონები თემების მიხედვით
// ──────────────────────────────────────────────
export interface BarnumTemplate {
  technique: string;
  templateKa: string;
  tonalRange: string[];
}

export const BARNUM_TEMPLATES: Record<string, BarnumTemplate[]> = {
  love: [
    {
      technique: "rainbow_ruse",
      templateKa:
        "ფინჯანში {symbol} რომ ვხედავ, ეს მეუბნება, რომ სიყვარულში ერთგული ხარ, თუმცა ზოგჯერ საკუთარ სივრცეს ეძებ — და ეს ნორმალურია.",
      tonalRange: ["warm", "reassuring"],
    },
    {
      technique: "hedged_specificity",
      templateKa:
        "შესაძლოა, ახლო მომავალში ვიღაცამ მოულოდნელად მიიქციოს შენი ყურადღება — ან უკვე არსებული კავშირი ახალი კუთხით გაგახილოს თვალები.",
      tonalRange: ["mysterious", "encouraging"],
    },
    {
      technique: "flattery_challenge",
      templateKa:
        "შენი გული ღიაა და ბევრს გრძნობ, მაგრამ {symbol} მინიშნებს, რომ ზოგჯერ ნდობის გაცემა გიჭირს — ფინჯანი გეუბნება, ახლა სწორი დროა.",
      tonalRange: ["warm", "challenging"],
    },
    {
      technique: "shotgunning",
      templateKa:
        "{region}-ში ვხედავ ნიშნებს, რომ ემოციურ სფეროში რაღაც იძვრის — ეს შეიძლება ახალი ნაცნობობა იყოს, ძველი კავშირის გაღრმავება, ან საკუთარ თავთან მორიგება.",
      tonalRange: ["open", "warm"],
    },
    {
      technique: "warm_reading",
      templateKa:
        "რომ სიყვარულის თემა აირჩიე, ეს თავისთავად მეუბნება, რომ გული რაღაცას ეძებს — {symbol} ამ ძიებას ადასტურებს.",
      tonalRange: ["perceptive", "warm"],
    },
  ],
  career: [
    {
      technique: "rainbow_ruse",
      templateKa:
        "{symbol} მეუბნება, რომ ამბიციური ხარ და დიდი მიზნები გაქვს, თუმცა ამავდროულად ხანდახან ეჭვი გეპარება, სწორ გზაზე ხარ თუ არა.",
      tonalRange: ["encouraging", "reflective"],
    },
    {
      technique: "hedged_specificity",
      templateKa:
        "თითქოს ახალი შესაძლებლობა იხატება {region}-ში — შეიძლება ეს პროექტი იყოს, წინადადება ან მოულოდნელი შეხვედრა, რომელიც გზას გაგიხსნის.",
      tonalRange: ["mysterious", "hopeful"],
    },
    {
      technique: "flattery_challenge",
      templateKa:
        "შენი ნიჭი აშკარაა და გარშემომყოფებიც ამჩნევენ, მაგრამ ფინჯანი ერთ რამეზე მინიშნებს — ზოგჯერ საკუთარ თავს სრულად ვერ აფასებ.",
      tonalRange: ["warm", "challenging"],
    },
    {
      technique: "shotgunning",
      templateKa:
        "საქმიანობის სფეროში რამდენიმე რამ ვხედავ: შესაძლო ცვლილება, ახალი პასუხისმგებლობა ან ადამიანი, ვისგანაც მნიშვნელოვანს ისწავლი.",
      tonalRange: ["open", "professional"],
    },
    {
      technique: "temporal_vagueness",
      templateKa:
        "{symbol} {region}-ში მეუბნება, რომ გარკვეული ცვლილება მწიფდება — ნელა, მაგრამ თავისი ტემპით მოვა.",
      tonalRange: ["calm", "reassuring"],
    },
  ],
  money: [
    {
      technique: "rainbow_ruse",
      templateKa:
        "ფინანსურად გონივრული ხარ, თუმცა ზოგჯერ იმპულსურ გადაწყვეტილებებსაც იღებ — {symbol} ორივეს ასახავს.",
      tonalRange: ["honest", "warm"],
    },
    {
      technique: "hedged_specificity",
      templateKa:
        "შესაძლოა, მალე რაღაც ფინანსური სიახლე გელოდეს — არ არის აუცილებლად დიდი თანხა, მაგრამ მნიშვნელოვანი ნაბიჯი იქნება.",
      tonalRange: ["hopeful", "grounded"],
    },
    {
      technique: "flattery_challenge",
      templateKa:
        "{symbol} მეუბნება, რომ შრომისმოყვარე ხარ და შენი ძალისხმევა შედეგს მოიტანს, მაგრამ ფინჯანი გირჩევს — ერთი ნაბიჯი უფრო გათვლილი გადადგა.",
      tonalRange: ["encouraging", "advisory"],
    },
    {
      technique: "shotgunning",
      templateKa:
        "მატერიალურ სფეროში რამდენიმე ნიშანი ვხედავ: შესაძლო შემოსავლის ცვლილება, მოულოდნელი ხარჯი ან ინვესტიცია, რომელიც დაფიქრებას მოითხოვს.",
      tonalRange: ["balanced", "open"],
    },
    {
      technique: "temporal_vagueness",
      templateKa:
        "{region}-ში {symbol} ნელ-ნელა იშლება — ფინანსური სურათი ეტაპობრივად ნათლდება, ნუ იჩქარებ.",
      tonalRange: ["calm", "patient"],
    },
  ],
  health: [
    {
      technique: "rainbow_ruse",
      templateKa:
        "ენერგიული ხარ და ბევრი რამის გაკეთება შეგიძლია, თუმცა ზოგჯერ სხეული გეუბნება — შეჩერდი და მოისვენე. {symbol} ამაზე მინიშნებს.",
      tonalRange: ["caring", "gentle"],
    },
    {
      technique: "hedged_specificity",
      templateKa:
        "თითქოს ბოლო პერიოდში ენერგია ცოტა მერყევია — შესაძლოა ძილმა ან სტრესმა იმოქმედა.",
      tonalRange: ["perceptive", "soft"],
    },
    {
      technique: "flattery_challenge",
      templateKa:
        "შენი სხეული ძლიერია და ბევრს უძლებს, მაგრამ {symbol} ერთ რჩევას გაძლევს — საკუთარ თავზე ზრუნვა სხვებზე ზრუნვის წინ დადგა.",
      tonalRange: ["warm", "advisory"],
    },
    {
      technique: "warm_reading",
      templateKa:
        "რომ ჯანმრთელობის თემა აირჩიე, ეს მეუბნება, რომ სხეულს უფრო ყურადღებით უსმენ ახლა — {symbol} ამ ყურადღებას ადასტურებს.",
      tonalRange: ["validating", "warm"],
    },
  ],
  general: [
    {
      technique: "rainbow_ruse",
      templateKa:
        "{symbol} მეუბნება, რომ ბუნებით ღია და კომუნიკაბელური ხარ, თუმცა არის მომენტები, როცა მარტოობა გჭირდება — და ორივე ნორმალურია.",
      tonalRange: ["warm", "validating"],
    },
    {
      technique: "hedged_specificity",
      templateKa:
        "ვხედავ ნიშნებს, რომ შენს ცხოვრებაში რაღაც ნელ-ნელა იცვლება — შესაძლოა ჯერ ვერ ამჩნევ, მაგრამ ფინჯანი მკაფიოდ აჩვენებს.",
      tonalRange: ["mysterious", "gentle"],
    },
    {
      technique: "flattery_challenge",
      templateKa:
        "შენ იმაზე მეტი შეგიძლია, ვიდრე საკუთარ თავს აძლევ — {symbol} ამაზე მინიშნებს. ფინჯანი გეუბნება: ნუ ეშინია უფრო დიდი ნაბიჯის.",
      tonalRange: ["encouraging", "challenging"],
    },
    {
      technique: "shotgunning",
      templateKa:
        "ფინჯანში რამდენიმე მიმართულება ვხედავ: პიროვნული ზრდა, ურთიერთობების ახალი ეტაპი და საქმიანობაში მოულოდნელი მოვლენა.",
      tonalRange: ["open", "comprehensive"],
    },
    {
      technique: "temporal_vagueness",
      templateKa:
        "{symbol} {region}-ში მეუბნება, რომ დროს თავისი ტემპი აქვს — რაც უნდა მოხდეს, მოხდება, მაგრამ შენი მზაობა მნიშვნელოვანია.",
      tonalRange: ["philosophical", "calm"],
    },
    {
      technique: "warm_reading",
      templateKa:
        "ზოგადი თემა რომ აირჩიე, ეს მეუბნება, რომ ცხოვრების რამდენიმე სფეროში ერთდროულად გაქვს კითხვები — ფინჯანი ყველაფერს თავის ადგილზე დაალაგებს.",
      tonalRange: ["reassuring", "comprehensive"],
    },
  ],
};

// ──────────────────────────────────────────────
// C. ფრთხილი ფრაზები (hedging phrases)
// ──────────────────────────────────────────────
export const HEDGING_PHRASES: string[] = [
  "ვხედავ ნიშნებს",
  "შესაძლოა",
  "ფინჯანი მინიშნებს",
  "თითქოს",
  "მგონია, რომ",
  "ნალექი მეუბნება",
  "ჩანს, რომ",
  "ტენდენცია ისეთია",
  "როგორც ჩანს",
  "შეიძლება ითქვას",
  "მინიშნება ისეთია",
  "ვგრძნობ, რომ",
];

// ──────────────────────────────────────────────
// D. Helper ფუნქციები
// ──────────────────────────────────────────────

export function getBarnumTemplates(
  topic: string,
  technique?: string,
): BarnumTemplate[] {
  const templates = BARNUM_TEMPLATES[topic] ?? BARNUM_TEMPLATES.general;
  if (!technique) return templates;
  return templates.filter((t) => t.technique === technique);
}

export function getRandomHedge(): string {
  return HEDGING_PHRASES[Math.floor(Math.random() * HEDGING_PHRASES.length)];
}

export function getTechniqueDescription(id: string): string {
  const p = BARNUM_PRINCIPLES.find((bp) => bp.id === id);
  return p ? `${p.nameKa}: ${p.descriptionKa}` : "";
}

// ──────────────────────────────────────────────
// E. ბარნუმის ხარისხის შემფასებელი (დეტერმინისტული)
// ──────────────────────────────────────────────
export interface BarnumQualityReport {
  score: number;
  passed: boolean;
  issues: string[];
  suggestions: string[];
}

export function evaluateBarnumQuality(
  draft: string,
  symbolSlugs: string[],
  symbolNames: Map<string, string>,
): BarnumQualityReport {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let totalPoints = 0;
  const maxPoints = 6;

  // 1. სიმბოლოების დაფარვა
  let mentionedCount = 0;
  for (const slug of symbolSlugs) {
    const name = symbolNames.get(slug);
    if (name && draft.includes(name)) mentionedCount++;
  }
  const symbolCoverage =
    symbolSlugs.length > 0 ? mentionedCount / symbolSlugs.length : 1;
  if (symbolCoverage >= 0.6) {
    totalPoints++;
  } else {
    issues.push(
      `სიმბოლოების მხოლოდ ${Math.round(symbolCoverage * 100)}% არის ნახსენები (მინიმუმ 60% სჭირდება)`,
    );
    suggestions.push("მეტი სიმბოლო ჩართე ნარატივში, თითოეულს მიეცი მნიშვნელობა.");
  }

  // 2. ფრთხილი ფრაზების სიხშირე
  let hedgeCount = 0;
  for (const phrase of HEDGING_PHRASES) {
    if (draft.includes(phrase)) hedgeCount++;
  }
  if (hedgeCount >= 3) {
    totalPoints++;
  } else {
    issues.push(`მხოლოდ ${hedgeCount} ფრთხილი ფრაზა ნაპოვნია (მინიმუმ 3 სჭირდება)`);
    suggestions.push(
      'დაამატე ფრთხილი ფრაზები: "შესაძლოა", "თითქოს", "ვხედავ ნიშნებს" და ა.შ.',
    );
  }

  // 3. ასტრო გაჟონვა
  if (ASTRO_LEAK.test(draft)) {
    issues.push("ასტროლოგიური ტერმინი ნაპოვნია ტექსტში — ამოიღე!");
    suggestions.push(
      "წაშალე ასტროლოგიურ ტერმინები და ჩაანაცვლე ფინჯნიდან გამომდინარე ენით.",
    );
  } else {
    totalPoints++;
  }

  // 4. კონკრეტულობის შემოწმება (ციფრები, თარიღები)
  const specificityPattern = /\b\d{1,2}\s*(იანვ|თებ|მარტ|აპრ|მაის|ივნ|ივლ|აგვ|სექტ|ოქტ|ნოემ|დეკ)/;
  const hasSpecificDates = specificityPattern.test(draft);
  const hasSpecificNumbers = /\b\d{4,}\b/.test(draft); // 4+ digit numbers (years, amounts)
  if (!hasSpecificDates && !hasSpecificNumbers) {
    totalPoints++;
  } else {
    issues.push("კონკრეტული თარიღი ან რიცხვი ნაპოვნია — ბარნუმის ეფექტი ბუნდოვანებას მოითხოვს.");
    suggestions.push('ამოიღე კონკრეტული რიცხვები და ჩაანაცვლე "მალე", "ნელ-ნელა" ტიპის ფრაზებით.');
  }

  // 5. სიგრძე (300-500 სიტყვა)
  const wordCount = draft.split(/\s+/).filter((w) => w.length > 0).length;
  if (wordCount >= 270 && wordCount <= 550) {
    // ცოტა ტოლერანტობა
    totalPoints++;
  } else {
    issues.push(`სიგრძე: ${wordCount} სიტყვა (სასურველი: 300-500)`);
    suggestions.push(
      wordCount < 270
        ? "ნარატივი მოკლეა — დაამატე დაკვირვებები სიმბოლოებზე და მეტი სფერო დაფარე."
        : "ნარატივი გრძელია — შეამოკლე, შეინარჩუნე მხოლოდ ძლიერი დაკვირვებები.",
    );
  }

  // 6. კონტრასტის არსებობა (rainbow ruse markers)
  const contrastMarkers = ["თუმცა", "მეორე მხრივ", "მაგრამ ამავდროულად", "მაგრამ", "ამავდროულად"];
  const hasContrast = contrastMarkers.some((m) => draft.includes(m));
  if (hasContrast) {
    totalPoints++;
  } else {
    issues.push("კონტრასტული (ცისარტყელას) ხერხი არ გამოყენებულა.");
    suggestions.push(
      'დაამატე საპირისპირო თვისებების წყვილი: "ძლიერი ხარ, თუმცა ზოგჯერ..."',
    );
  }

  const score = Math.round((totalPoints / maxPoints) * 100);
  return {
    score,
    passed: score >= 70,
    issues,
    suggestions,
  };
}
