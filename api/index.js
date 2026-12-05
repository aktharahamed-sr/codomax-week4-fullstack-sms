import os from "node:os";
import path from "node:path";
import { createApp } from "../backend/src/app.js";
import { createJsonFileRepo, createMysqlRepo } from "../backend/src/repositories/studentRepo.js";

let cachedApp;

async function getApp() {
  if (cachedApp) return cachedApp;

  const repo =
    process.env.DB_HOST || process.env.MYSQL_URL || process.env.DATABASE_URL
      ? await createMysqlRepo()
      : createJsonFileRepo(path.join(os.tmpdir(), "codomax-students.json"));

  cachedApp = createApp(repo);
  return cachedApp;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
