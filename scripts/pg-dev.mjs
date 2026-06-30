// ლოკალური dev PostgreSQL — embedded-postgres (user-space, სისტემაში არაფერს ცვლის).
// მონაცემები ინახება ./.pgdata-ში (gitignored). გასაშვებად: npm run db:dev
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";

const dataDir = "./.pgdata";
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "mkitxavi",
  password: "mkitxavi",
  port: 5433,
  persistent: true,
});

const fresh = !existsSync(dataDir);
if (fresh) {
  console.log("[db] data dir-ის ინიციალიზაცია...");
  await pg.initialise();
}
await pg.start();
console.log("[db] PostgreSQL გაშვებულია პორტზე 5433");

try {
  await pg.createDatabase("mkitxavi");
  console.log("[db] ბაზა 'mkitxavi' შეიქმნა");
} catch {
  console.log("[db] ბაზა 'mkitxavi' უკვე არსებობს (ok)");
}
console.log("[db] READY");

const shutdown = async () => {
  console.log("\n[db] გაჩერება...");
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
setInterval(() => {}, 1 << 30); // keep-alive
