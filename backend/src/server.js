import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createApp } from "./app.js";
import { createJsonFileRepo, createMysqlRepo } from "./repositories/studentRepo.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 5000);

async function start() {
  let repo;
  if (process.env.DB_HOST || process.env.MYSQL_URL || process.env.DATABASE_URL) {
    repo = await createMysqlRepo();
  } else {
    const fallbackFile = path.resolve(__dirname, "../data/students.json");
    repo = createJsonFileRepo(fallbackFile);
  }

  const app = createApp(repo);
  app.listen(PORT, () => {
    console.log(
      `Full Stack Student Management System running on http://localhost:${PORT} (storage: ${repo.mode})`
    );
  });
}

start().catch((err) => {
  console.error("Server failed to start:", err.message);
  process.exit(1);
});
