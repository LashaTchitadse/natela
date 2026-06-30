/**
 * ნატალური რუკიდან ღრმა ფსიქოპროფილის გენერაცია.
 * აგენტი ამას იყენებს შეფარვით — მკითხაობას პერსონალურს ხდის
 * ისე, რომ ასტროლოგიას არ ახსენებს.
 */
import type { NatalChart, PlanetPlacement } from "./astro";

// ──────────────────────────────────────────────
// ელემენტები და მოდალობები
// ──────────────────────────────────────────────
const ELEMENT: Record<string, string> = {
  Aries: "fire", Taurus: "earth", Gemini: "air", Cancer: "water",
  Leo: "fire", Virgo: "earth", Libra: "air", Scorpio: "water",
  Sagittarius: "fire", Capricorn: "earth", Aquarius: "air", Pisces: "water",
};

const MODALITY: Record<string, string> = {
  Aries: "cardinal", Taurus: "fixed", Gemini: "mutable", Cancer: "cardinal",
  Leo: "fixed", Virgo: "mutable", Libra: "cardinal", Scorpio: "fixed",
  Sagittarius: "mutable", Capricorn: "cardinal", Aquarius: "fixed", Pisces: "mutable",
};

const ELEMENT_TRAITS: Record<string, string> = {
  fire: "ენერგიული, იმპულსური, ინსპირაციული, მოქმედებაზე ორიენტირებული",
  earth: "პრაქტიკული, საიმედო, მოთმინებით მიმავალი, მატერიალურ სამყაროსთან კავშირში",
  air: "ინტელექტუალური, კომუნიკაბელური, იდეებით მოტივირებული, სოციალური",
  water: "ემოციური, ინტუიციური, ემპათიური, შინაგან სამყაროში ჩაღრმავებული",
};

const MODALITY_TRAITS: Record<string, string> = {
  cardinal: "ინიციატორი, ლიდერი, ახალ დასაწყისებზე ორიენტირებული",
  fixed: "მტკიცე, ერთგული, სტაბილურობის მაძიებელი, ძნელად ცვალებადი",
  mutable: "მოქნილი, ადაპტირებადი, ცვლილებებთან ადვილად მისადაგებადი",
};

// ──────────────────────────────────────────────
// პლანეტების მნიშვნელობა ნიშნებში (ფსიქოლოგიური)
// ──────────────────────────────────────────────
const VENUS_IN_SIGN: Record<string, string> = {
  Aries: "სიყვარულში თავგამოდებული და იმპულსური, სწრაფად ეტყვება ცეცხლი",
  Taurus: "სიყვარულში ერთგული და სენსუალური, ფიზიკურ სიახლოვეს აფასებს",
  Gemini: "სიყვარულში ცნობისმოყვარე, ვერბალური ფლირტი და ინტელექტუალური კავშირი აინტერესებს",
  Cancer: "სიყვარულში მზრუნველი და მფარველი, ემოციურ უსაფრთხოებას ეძებს",
  Leo: "სიყვარულში გულუხვი და რომანტიკული, ყურადღებას და აღიარებას ითხოვს",
  Virgo: "სიყვარულში ყურადღებიანი და მზრუნველი, პატარა საქმეებით გამოხატავს სიყვარულს",
  Libra: "სიყვარულში ჰარმონიული და რომანტიკული, პარტნიორობის იდეალისტი",
  Scorpio: "სიყვარულში ინტენსიური და ღრმა, ტოტალურ ერთგულებას ითხოვს",
  Sagittarius: "სიყვარულში თავისუფალი სულისკვეთებით, თავგადასავლებს ეძებს პარტნიორთან",
  Capricorn: "სიყვარულში სერიოზული და ერთგული, ნელა ენდობა მაგრამ ღრმად უყვარს",
  Aquarius: "სიყვარულში დამოუკიდებელი, არაკონვენციური კავშირებს ანიჭებს უპირატესობას",
  Pisces: "სიყვარულში რომანტიკოსი და თავგანწირული, იდეალიზაცია ახასიათებს",
};

const MARS_IN_SIGN: Record<string, string> = {
  Aries: "ენერგიას პირდაპირ და იმპულსურად ხარჯავს, კონკურენტუნარიანი",
  Taurus: "ნელა მაგრამ დაუოკებლად მოქმედებს, მოთმინებით აღწევს მიზანს",
  Gemini: "ენერგიას სიტყვებითა და იდეებით ხარჯავს, მრავალ საქმეს ერთდროულად აკეთებს",
  Cancer: "ენერგიას ახლობლების დაცვაზე მიმართავს, პასიურ-აგრესიული შეიძლება იყოს",
  Leo: "ენერგიას შემოქმედებითად და თეატრალურად ხარჯავს, ლიდერობა ხასიათშია",
  Virgo: "ენერგიას მეთოდურად და ეფექტურად ხარჯავს, დეტალებზე მუშაობს",
  Libra: "ენერგიას დიპლომატიურად მართავს, კონფლიქტს თავს არიდებს",
  Scorpio: "ენერგიას ინტენსიურად და სტრატეგიულად ხარჯავს, უკიდურესად მიზანდასახული",
  Sagittarius: "ენერგიას თავგადასავლებსა და ფილოსოფიურ ძიებაში ხარჯავს",
  Capricorn: "ენერგიას დისციპლინირებულად და გრძელვადიან მიზნებზე მიმართავს",
  Aquarius: "ენერგიას არაკონვენციურად ხარჯავს, სოციალურ საქმეებს ანიჭებს უპირატესობას",
  Pisces: "ენერგიას ინტუიციურად მართავს, შემოქმედებითი მაგრამ ზოგჯერ გაბნეული",
};

const MERCURY_IN_SIGN: Record<string, string> = {
  Aries: "სწრაფად ფიქრობს და პირდაპირ ლაპარაკობს, მოუთმენელი მსმენელია",
  Taurus: "ნელა მაგრამ საფუძვლიანად ფიქრობს, პრაქტიკულ გადაწყვეტილებებს იღებს",
  Gemini: "სწრაფი გონება, ბრწყინვალე კომუნიკატორი, ბევრი ინტერესი აქვს ერთდროულად",
  Cancer: "ინტუიციურად ფიქრობს, ემოციებით იღებს გადაწყვეტილებებს, კარგი მსმენელია",
  Leo: "თავდაჯერებულად გამოხატავს აზრს, შემოქმედებითი მოაზროვნეა",
  Virgo: "ანალიტიკური და დეტალებზე ორიენტირებული, კრიტიკული აზროვნებით",
  Libra: "დიპლომატიური კომუნიკატორი, ორივე მხარეს ხედავს, ზოგჯერ გადაწყვეტილება უჭირს",
  Scorpio: "ღრმად და სტრატეგიულად ფიქრობს, ფარულ მოტივებს ამჩნევს",
  Sagittarius: "ფართოდ მოაზროვნე, ფილოსოფიური, ზოგჯერ ტაქტიანობა აკლია",
  Capricorn: "სტრუქტურული მოაზროვნე, პრაქტიკული და მიზანმიმართული",
  Aquarius: "ორიგინალური მოაზროვნე, ინოვაციური იდეების გენერატორი",
  Pisces: "ინტუიციური მოაზროვნე, პოეტური, ზოგჯერ ბუნდოვანი კომუნიკაცია",
};

// ──────────────────────────────────────────────
// სახლების მნიშვნელობა (თუ დაბადების დრო ცნობილია)
// ──────────────────────────────────────────────
const HOUSE_MEANING: Record<number, string> = {
  1: "თვითგამოხატვა, იდენტობა, პირველი შთაბეჭდილება",
  2: "ფინანსები, მატერიალური ღირებულებები, თვითშეფასება",
  3: "კომუნიკაცია, სწავლა, ყოველდღიური გარემო",
  4: "ოჯახი, სახლი, ფესვები, ემოციური საფუძველი",
  5: "შემოქმედება, რომანტიკა, გართობა, თვითგამოხატვა",
  6: "ყოველდღიური რუტინა, ჯანმრთელობა, სამსახური",
  7: "პარტნიორობა, ურთიერთობები, თანამშრომლობა",
  8: "ტრანსფორმაცია, ფარული რესურსები, ღრმა კავშირები",
  9: "ფილოსოფია, მოგზაურობა, უმაღლესი განათლება",
  10: "კარიერა, საზოგადოებრივი იმიჯი, ცხოვრებისეული მიზანი",
  11: "მეგობრები, საზოგადოება, მომავლის ხედვა",
  12: "ქვეცნობიერი, სულიერი სამყარო, ფარული შინაგანი ცხოვრება",
};

// ──────────────────────────────────────────────
// ფსიქოპროფილის ინტერფეისი
// ──────────────────────────────────────────────
export interface PsychoProfile {
  /** ელემენტების ბალანსი — რა დომინირებს */
  dominantElement: { name: string; traits: string; percentage: number };
  /** მოდალობის ბალანსი */
  dominantModality: { name: string; traits: string; percentage: number };
  /** ბირთვი: მზის ნიშნით */
  coreIdentity: string;
  /** ემოციური სამყარო: მთვარის ნიშნით */
  emotionalWorld: string;
  /** სოციალური ნიღაბი: ასცენდენტით */
  socialMask: string | null;
  /** სიყვარულის ენა: ვენერას მიხედვით */
  loveStyle: string | null;
  /** ენერგიის მართვა: მარსის მიხედვით */
  energyStyle: string | null;
  /** აზროვნების სტილი: მერკურის მიხედვით */
  thinkingStyle: string | null;
  /** ცხოვრებისეული აქცენტები: პლანეტა → სახლი */
  lifeAccents: string[];
  /** ძლიერი მხარეები (დეტერმინისტული) */
  strengths: string[];
  /** ზრდის სფეროები (ნაზად ფორმულირებული) */
  growthAreas: string[];
}

// ──────────────────────────────────────────────
// ელემენტ/მოდალობის ანალიზი
// ──────────────────────────────────────────────
function analyzeDistribution(
  planets: PlanetPlacement[],
  mapping: Record<string, string>,
): { dominant: string; counts: Record<string, number>; total: number } {
  const counts: Record<string, number> = {};
  // პლანეტების წონა: მზე/მთვარე მეტი, დანარჩენი თანაბარი
  const weights: Record<string, number> = {
    sun: 3, moon: 3, mercury: 2, venus: 2, mars: 2,
    jupiter: 1, saturn: 1, uranus: 1, neptune: 1, pluto: 1,
  };
  let total = 0;
  for (const p of planets) {
    const cat = mapping[p.sign];
    if (!cat) continue;
    const w = weights[p.key] ?? 1;
    counts[cat] = (counts[cat] ?? 0) + w;
    total += w;
  }
  let dominant = "";
  let maxCount = 0;
  for (const [k, v] of Object.entries(counts)) {
    if (v > maxCount) { dominant = k; maxCount = v; }
  }
  return { dominant, counts, total };
}

// ──────────────────────────────────────────────
// ძლიერი მხარეები / ზრდის სფეროები (ელემენტზე დაფუძნებული)
// ──────────────────────────────────────────────
const ELEMENT_STRENGTHS: Record<string, string[]> = {
  fire: ["ინიციატივა და ლიდერობა", "ოპტიმიზმი და ენთუზიაზმი", "გამბედაობა"],
  earth: ["პრაქტიკულობა და საქმიანობა", "მოთმინება და სანდოობა", "ფინანსური ინტუიცია"],
  air: ["კომუნიკაცია და ნეტვორკინგი", "ანალიტიკური აზროვნება", "ადაპტაციის უნარი"],
  water: ["ემპათია და ინტუიცია", "ემოციური სიღრმე", "შემოქმედებითი წარმოსახვა"],
};

const ELEMENT_GROWTH: Record<string, string[]> = {
  fire: ["მოთმინების განვითარება", "სხვების მოსმენის უნარი"],
  earth: ["სპონტანურობის მიღება", "ემოციურ გახსნილობაზე მუშაობა"],
  air: ["ემოციური ჩაღრმავება", "დაწყებულის დასრულება"],
  water: ["ობიექტური დისტანციის დაცვა", "გადაწყვეტილებებში ლოგიკის ჩართვა"],
};

// ──────────────────────────────────────────────
// მთავარი ფუნქცია
// ──────────────────────────────────────────────
export function buildPsychoProfile(chart: NatalChart): PsychoProfile {
  const elemDist = analyzeDistribution(chart.planets, ELEMENT);
  const modDist = analyzeDistribution(chart.planets, MODALITY);

  // ელემენტი
  const domElem = elemDist.dominant || "water";
  const elemPct = elemDist.total > 0
    ? Math.round(((elemDist.counts[domElem] ?? 0) / elemDist.total) * 100)
    : 25;

  // მოდალობა
  const domMod = modDist.dominant || "mutable";
  const modPct = modDist.total > 0
    ? Math.round(((modDist.counts[domMod] ?? 0) / modDist.total) * 100)
    : 33;

  // პლანეტები ნიშნებში
  const findPlanet = (key: string) => chart.planets.find((p) => p.key === key);
  const venus = findPlanet("venus");
  const mars = findPlanet("mars");
  const mercury = findPlanet("mercury");

  // ცხოვრებისეული აქცენტები (პლანეტა სახლში)
  const lifeAccents: string[] = [];
  if (chart.hasTime) {
    const keyPlanets = ["sun", "moon", "venus", "mars", "jupiter", "saturn"];
    for (const key of keyPlanets) {
      const p = findPlanet(key);
      if (p?.house && HOUSE_MEANING[p.house]) {
        lifeAccents.push(
          `${p.nameKa} → ${HOUSE_MEANING[p.house]}`,
        );
      }
    }
  }

  // ძლიერი მხარეები
  const strengths = ELEMENT_STRENGTHS[domElem] ?? [];
  const growthAreas = ELEMENT_GROWTH[domElem] ?? [];

  // ბირთვი (მზე)
  const SUN_IDENTITY: Record<string, string> = {
    Aries: "მებრძოლი სული, რომელსაც მოქმედება სჭირდება — უმოქმედობა ყველაზე მეტად აწუხებს",
    Taurus: "მშენებელი ბუნება, რომელიც ღირებულს ხელით ქმნის — სტაბილურობა მისი საფუძველია",
    Gemini: "მარადიული მოხერხებული, რომელიც ინფორმაციით იკვებება — ცნობისმოყვარეობა მამოძრავებელია",
    Cancer: "მფარველი გული, რომელიც ახლობლებზე ზრუნვით იღებს ენერგიას — სახლი მისი ციხესიმაგრეა",
    Leo: "შემოქმედი სული, რომელსაც სჭირდება რომ მისი სინათლე დანახონ — აღიარება აძლიერებს",
    Virgo: "ანალიტიკოსი, რომელიც დეტალებში ხედავს სრულყოფილებას — სამსახური მისი ენაა",
    Libra: "ჰარმონიის მაძიებელი, რომელიც ურთიერთობებში იპოვის თავს — სამართლიანობა უზენაესია",
    Scorpio: "მკვლევარი სული, რომელიც ზედაპირს არ ჯერდება — ტრანსფორმაცია მისი ბუნებაა",
    Sagittarius: "მეძიებელი, რომელიც ახალ ჰორიზონტებს ეტანება — თავისუფლება ყველაფერზე ძვირფასია",
    Capricorn: "მთამსვლელი, რომელიც თანდათან აღწევს მწვერვალს — მოთმინება მისი ძალაა",
    Aquarius: "ვიზიონერი, რომელიც საკუთარ წესებით ცხოვრობს — ინდივიდუალობა არასოდეს ეწირება",
    Pisces: "მეოცნებე, რომელიც სხვების ტკივილს საკუთარივით გრძნობს — ინტუიცია მისი კომპასია",
  };

  // ემოციური (მთვარე)
  const MOON_EMOTION: Record<string, string> = {
    Aries: "ემოციები სწრაფად ენთება და სწრაფად ქრება — გრძნობებში ბავშვური სიწრფელეა",
    Taurus: "ემოციური სტაბილურობა სჭირდება — კომფორტი და უსაფრთხოება ამშვიდებს",
    Gemini: "ემოციებს სიტყვებით ამუშავებს — საუბარი და გაზიარება აუცილებელია",
    Cancer: "ემოციური ტალღები ღრმად მიდის — ოჯახი და ნაცნობი გარემო ტვირთის მხსნელია",
    Leo: "ემოციურ ყურადღებას ითხოვს — არ არის ეგოიზმი, არამედ ემოციური საჭიროება",
    Virgo: "ემოციებს ლოგიკით აწესრიგებს — შფოთვა დეტალებზე ფიქრში გადაედინება",
    Libra: "ემოციურ ჰარმონიას ეძებს — კონფლიქტი ფიზიკურადაც კი ტკივა",
    Scorpio: "ემოციები ღრმა და ინტენსიურია — ნდობის დარღვევა ძნელად იპატიება",
    Sagittarius: "ემოციურ თავისუფლებას ეძებს — ოპტიმიზმი ბუნებრივი თავდაცვაა",
    Capricorn: "ემოციებს შიგნით ინახავს — გარეგნულ სიძლიერეს ინარჩუნებს მაშინაც, როცა რთულია",
    Aquarius: "ემოციებს ინტელექტუალურად ამუშავებს — ემოციური დისტანცია თვითდაცვაა",
    Pisces: "ემოციურ სპონგივით შთანთქავს ყველაფერს — საკუთარი და სხვის გრძნობების საზღვარი ბუნდოვანია",
  };

  return {
    dominantElement: {
      name: domElem,
      traits: ELEMENT_TRAITS[domElem] ?? "",
      percentage: elemPct,
    },
    dominantModality: {
      name: domMod,
      traits: MODALITY_TRAITS[domMod] ?? "",
      percentage: modPct,
    },
    coreIdentity: SUN_IDENTITY[chart.sun.sign] ?? "",
    emotionalWorld: MOON_EMOTION[chart.moon.sign] ?? "",
    socialMask: chart.ascendant
      ? `გარეშე ადამიანებისთვის ის ${
          {
            Aries: "ენერგიული და გადამწყვეტი ჩანს, თითქოს არაფრის ეშინია",
            Taurus: "მშვიდი და მტკიცე ჩანს, საიმედო შთაბეჭდილებას ტოვებს",
            Gemini: "ცოცხალი და საინტერესო ჩანს, ყველასთან ადვილად პოულობს საერთო ენას",
            Cancer: "თბილი და მიმღები ჩანს, ადამიანები ინსტინქტურად ენდობიან",
            Leo: "ქარიზმატული და მიმზიდველი ჩანს, ყურადღებას იზიდავს",
            Virgo: "აკურატული და კომპეტენტური ჩანს, დეტალებზე ყურადღებიანია",
            Libra: "მომხიბვლელი და დახვეწილი ჩანს, ესთეტიკის გრძნობა აშკარაა",
            Scorpio: "იდუმალი და მაგნეტური ჩანს, ღრმა შთაბეჭდილებას ტოვებს",
            Sagittarius: "ღია და ოპტიმისტური ჩანს, თავგადასავლებისთვის მზადმყოფია",
            Capricorn: "სერიოზული და პროფესიონალი ჩანს, პატივისცემას იმსახურებს",
            Aquarius: "უნიკალური და დამოუკიდებელი ჩანს, ჩვეულებრივ ჩარჩოში არ ჯდება",
            Pisces: "ნაზი და მეოცნებე ჩანს, მისტიკური ხიბლი აქვს",
          }[chart.ascendant.sign] ?? ""
        }`
      : null,
    loveStyle: venus ? (VENUS_IN_SIGN[venus.sign] ?? null) : null,
    energyStyle: mars ? (MARS_IN_SIGN[mars.sign] ?? null) : null,
    thinkingStyle: mercury ? (MERCURY_IN_SIGN[mercury.sign] ?? null) : null,
    lifeAccents,
    strengths,
    growthAreas,
  };
}

/**
 * ფსიქოპროფილს აქცევს ტექსტურ ფორმატში — აგენტისთვის.
 * არც ერთი ასტროლოგიური ტერმინი (ზოდიაქო, ნიშანი, პლანეტა) არ ხმარობს.
 */
export function profileToAgentText(profile: PsychoProfile): string {
  const lines: string[] = [];

  lines.push(`[ბუნების ბირთვი] ${profile.coreIdentity}`);
  lines.push(`[ემოციური სამყარო] ${profile.emotionalWorld}`);
  if (profile.socialMask) {
    lines.push(`[სოციალური ნიღაბი] ${profile.socialMask}`);
  }

  lines.push(
    `[დომინანტი ენერგია] ${profile.dominantElement.traits} (${profile.dominantElement.percentage}% ბუნებიდან)`,
  );
  lines.push(
    `[მოქმედების სტილი] ${profile.dominantModality.traits} (${profile.dominantModality.percentage}%)`,
  );

  if (profile.loveStyle) {
    lines.push(`[სიყვარულის ენა] ${profile.loveStyle}`);
  }
  if (profile.energyStyle) {
    lines.push(`[ენერგიის მართვა] ${profile.energyStyle}`);
  }
  if (profile.thinkingStyle) {
    lines.push(`[აზროვნების სტილი] ${profile.thinkingStyle}`);
  }

  if (profile.lifeAccents.length > 0) {
    lines.push(`[ცხოვრებისეული აქცენტები] ${profile.lifeAccents.join("; ")}`);
  }

  lines.push(`[ძლიერი მხარეები] ${profile.strengths.join(", ")}`);
  lines.push(`[ზრდის სფეროები] ${profile.growthAreas.join(", ")}`);

  return lines.join("\n");
}
