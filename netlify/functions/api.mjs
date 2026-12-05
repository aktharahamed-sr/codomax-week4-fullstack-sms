import os from "node:os";
import path from "node:path";
import serverless from "serverless-http";
import { createApp } from "../../backend/src/app.js";
import { createJsonFileRepo, createMysqlRepo } from "../../backend/src/repositories/studentRepo.js";

let cachedHandler;

async function getHandler() {
  if (cachedHandler) return cachedHandler;

  const repo =
    process.env.DB_HOST || process.env.MYSQL_URL || process.env.DATABASE_URL
      ? await createMysqlRepo()
      : createJsonFileRepo(path.join(os.tmpdir(), "codomax-students.json"));

  const app = createApp(repo);
  cachedHandler = serverless(app);
  return cachedHandler;
}

export async function handler(event, context) {
  if (event.path && event.path.startsWith("/.netlify/functions/api")) {
    event.path = "/api" + event.path.slice("/.netlify/functions/api".length);
  }
  if (event.rawUrl) {
    event.rawUrl = event.rawUrl.replace("/.netlify/functions/api", "/api");
  }
  const fn = await getHandler();
  return fn(event, context);
}
