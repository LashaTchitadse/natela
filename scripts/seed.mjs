// ფინჯნის სიმბოლოთა ლექსიკონის seed (idempotent — upsert by slug).
// გასაშვებად: npm run db:seed (საჭიროა გაშვებული npm run db:dev)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * კონტროლირებადი ლექსიკონი. slug = vision-მოდელის ვოკაბულარი.
 * topicTags: love | career | money | health | general
 * keywords: ინგლისური სინონიმები fuzzy-დამატებითი დამთხვევისთვის.
 */
const SYMBOLS = [
  { slug: "bird", nameKa: "ფრინველი", meaningKa: "სასიხარულო ამბავი ან წერილი მოდის; შესაძლოა მოგზაურობა ან თავისუფლების განცდა.", topicTags: ["general", "career"], keywords: ["bird", "sparrow", "dove"] },
  { slug: "snake", nameKa: "გველი", meaningKa: "ფრთხილად იყავი ფარულ მტერთან ან ცდუნებასთან; შესაძლოა სიბრძნეც და გარდაქმნა.", topicTags: ["general", "love"], keywords: ["snake", "serpent"] },
  { slug: "heart", nameKa: "გული", meaningKa: "სიყვარული, ემოციური კავშირი ან ახალი რომანტიკული გრძნობა.", topicTags: ["love"], keywords: ["heart"] },
  { slug: "ring", nameKa: "ბეჭედი", meaningKa: "ქორწინება, ნიშნობა ან მტკიცე ვალდებულება; სრულქმნილი ციკლი.", topicTags: ["love"], keywords: ["ring", "circle band"] },
  { slug: "tree", nameKa: "ხე", meaningKa: "ზრდა, სტაბილურობა და ოჯახური ფესვები; ნანატრის თანდათანობით ახდენა.", topicTags: ["general", "health", "career"], keywords: ["tree"] },
  { slug: "anchor", nameKa: "ღუზა", meaningKa: "სტაბილურობა, წარმატება საქმეში ან სიყვარულში; საიმედო საფუძველი.", topicTags: ["career", "love"], keywords: ["anchor"] },
  { slug: "key", nameKa: "გასაღები", meaningKa: "ახალი შესაძლებლობა იღება; გადაწყვეტა პრობლემისა, ცოდნა და კარის გაღება.", topicTags: ["career", "general"], keywords: ["key"] },
  { slug: "fish", nameKa: "თევზი", meaningKa: "კეთილდღეობა, იღბალი და ფინანსური სიუხვე; ნაყოფიერი პერიოდი.", topicTags: ["money", "general"], keywords: ["fish"] },
  { slug: "star", nameKa: "ვარსკვლავი", meaningKa: "იმედი, წარმატება და ოცნების ახდენა; ხელისშემწყობი ბედი.", topicTags: ["general", "career"], keywords: ["star"] },
  { slug: "mountain", nameKa: "მთა", meaningKa: "დიდი მიზანი ან დაბრკოლება, რომელიც გადასალახია; მაღალი მისწრაფება.", topicTags: ["career", "general"], keywords: ["mountain", "peak"] },
  { slug: "road", nameKa: "გზა", meaningKa: "ცხოვრებისეული არჩევანი ან მოგზაურობა; ახალი მიმართულება გელის.", topicTags: ["general", "career"], keywords: ["road", "path", "line"] },
  { slug: "dog", nameKa: "ძაღლი", meaningKa: "ერთგული მეგობარი ან მფარველი; ნდობა და მხარდაჭერა გარშემო.", topicTags: ["love", "general"], keywords: ["dog"] },
  { slug: "house", nameKa: "სახლი", meaningKa: "უსაფრთხოება, ოჯახი და სტაბილური საფუძველი; შესაძლო ცვლილება საცხოვრებელში.", topicTags: ["general", "love"], keywords: ["house", "home"] },
  { slug: "flower", nameKa: "ყვავილი", meaningKa: "სიყვარული, აღიარება და ბედნიერების აყვავება; ლამაზი პერიოდი.", topicTags: ["love", "health"], keywords: ["flower", "rose"] },
  { slug: "butterfly", nameKa: "პეპელა", meaningKa: "გარდაქმნა, სიმსუბუქე და სულიერი განახლება; ცვლილება უკეთესობისკენ.", topicTags: ["general", "health"], keywords: ["butterfly"] },
  { slug: "cross", nameKa: "ჯვარი", meaningKa: "გამოცდა ან მსხვერპლი; რწმენა და დაცვა რთულ დროს.", topicTags: ["general", "health"], keywords: ["cross"] },
  { slug: "circle", nameKa: "წრე", meaningKa: "სისრულე, წარმატებული დასასრული ან ციკლის შეკვრა; ერთიანობა.", topicTags: ["general", "love"], keywords: ["circle", "round"] },
  { slug: "ladder", nameKa: "კიბე", meaningKa: "თანდათანობითი წინსვლა, დაწინაურება და მიღწევა ნაბიჯ-ნაბიჯ.", topicTags: ["career"], keywords: ["ladder", "stairs"] },
  { slug: "bridge", nameKa: "ხიდი", meaningKa: "გადასვლა ახალ ეტაპზე; დაბრკოლების გადალახვა და კავშირის დამყარება.", topicTags: ["general", "career"], keywords: ["bridge"] },
  { slug: "crown", nameKa: "გვირგვინი", meaningKa: "წარმატება, აღიარება და ტრიუმფი; ღირსეული შედეგი ან ლიდერობა.", topicTags: ["career", "general"], keywords: ["crown"] },
  { slug: "hand", nameKa: "ხელი", meaningKa: "მეგობრობა, დახმარება ან შეთანხმება; ვინმე ხელს გიწვდის.", topicTags: ["general", "love"], keywords: ["hand"] },
  { slug: "eye", nameKa: "თვალი", meaningKa: "სიფხიზლე და ინტუიცია; ვიღაც გადარდებს ან გადარდიანებს — იყავი ყურადღებით.", topicTags: ["general"], keywords: ["eye"] },
  { slug: "moon", nameKa: "მთვარე", meaningKa: "რომანტიკა, ოცნება და ფარული გრძნობები; ცვალებადი ემოციური პერიოდი.", topicTags: ["love"], keywords: ["moon", "crescent"] },
  { slug: "sun", nameKa: "მზე", meaningKa: "ბედნიერება, ენერგია და წარმატება; ნათელი, ხელსაყრელი პერიოდი.", topicTags: ["general", "health", "career"], keywords: ["sun"] },
  { slug: "scissors", nameKa: "მაკრატელი", meaningKa: "გაყოფა, კამათი ან კავშირის გაწყვეტა; გადაწყვეტილების მიღების დრო.", topicTags: ["love", "general"], keywords: ["scissors"] },
  { slug: "knife", nameKa: "დანა", meaningKa: "კონფლიქტი, წყვეტა ან გაფრთხილება; ფრთხილად ურთიერთობებში.", topicTags: ["love", "general"], keywords: ["knife", "blade"] },
  { slug: "book", nameKa: "წიგნი", meaningKa: "ცოდნა, ახალი ინფორმაცია ან გამოცხადება; სწავლა და აღმოჩენა.", topicTags: ["career", "general"], keywords: ["book"] },
  { slug: "letter", nameKa: "წერილი", meaningKa: "ამბავი ან ცნობა მოდის; მნიშვნელოვანი შეტყობინება გელის.", topicTags: ["general", "career"], keywords: ["letter", "envelope"] },
  { slug: "coin", nameKa: "მონეტა", meaningKa: "ფული, მოგება ან ფინანსური გაუმჯობესება; მოულოდნელი შემოსავალი.", topicTags: ["money"], keywords: ["coin", "money", "money bag"] },
  { slug: "clock", nameKa: "საათი", meaningKa: "დროის მნიშვნელობა; გადაწყვეტილების ვადა ან მოლოდინის დასასრული.", topicTags: ["general", "career"], keywords: ["clock", "watch"] },
  { slug: "wings", nameKa: "ფრთები", meaningKa: "ცნობა, გათავისუფლება ან ამაღლება; სიახლე გიფრინავს.", topicTags: ["general"], keywords: ["wings"] },
  { slug: "arrow", nameKa: "ისარი", meaningKa: "მიზანდასახულობა და მიმართულება; უარყოფითი ცნობა ან მკვეთრი სიტყვა.", topicTags: ["career", "general"], keywords: ["arrow"] },
  { slug: "spider", nameKa: "ობობა", meaningKa: "შრომისმოყვარეობა და ჯილდო; ფული ან წარმატება მონდომების შედეგად.", topicTags: ["money", "career"], keywords: ["spider"] },
  { slug: "owl", nameKa: "ბუ", meaningKa: "სიბრძნე, გაფრთხილება ან ცუდი ამბავი; ფრთხილად ახალ წამოწყებაში.", topicTags: ["general"], keywords: ["owl"] },
  { slug: "horse", nameKa: "ცხენი", meaningKa: "ენერგია, მოგზაურობა ან სასურველი ამბავი; ერთგული პარტნიორი.", topicTags: ["career", "love"], keywords: ["horse"] },
  { slug: "cat", nameKa: "კატა", meaningKa: "ეჭვი, ფარული ინტრიგა ან ცბიერება გარშემო; ენდე ინტუიციას.", topicTags: ["general", "love"], keywords: ["cat"] },
  { slug: "fshape-triangle", nameKa: "სამკუთხედი", meaningKa: "მოულოდნელი იღბალი და წარმატება; ხელსაყრელი შემთხვევითობა.", topicTags: ["general", "money"], keywords: ["triangle"] },
  { slug: "fshape-square", nameKa: "კვადრატი", meaningKa: "შეზღუდვა ან დაცვა; საჭიროა მოთმინება და სტრუქტურა.", topicTags: ["general", "career"], keywords: ["square"] },
  { slug: "dots", nameKa: "წერტილები", meaningKa: "ფული ან მცირე, მაგრამ სასიამოვნო მოვლენების სერია.", topicTags: ["money"], keywords: ["dots", "points", "specks"] },
  { slug: "leaf", nameKa: "ფოთოლი", meaningKa: "ახალი დასაწყისი, განახლება და კარგი ჯანმრთელობა; ბუნებრივი ზრდა.", topicTags: ["health", "general"], keywords: ["leaf"] },
];

async function main() {
  let count = 0;
  for (const s of SYMBOLS) {
    await prisma.symbol.upsert({
      where: { slug: s.slug },
      create: s,
      update: {
        nameKa: s.nameKa,
        meaningKa: s.meaningKa,
        topicTags: s.topicTags,
        keywords: s.keywords,
      },
    });
    count++;
  }
  console.log(`[seed] ${count} სიმბოლო ჩაიწერა/განახლდა`);
}

main()
  .catch((e) => {
    console.error("[seed] შეცდომა:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
