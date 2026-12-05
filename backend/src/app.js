import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { validateStudentPayload } from "./validators/studentValidator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(repo) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", async (_req, res) => {
    try {
      await repo.ping();
      res.json({ status: "ok", storageMode: repo.mode });
    } catch (err) {
      res.status(500).json({ status: "error", message: err.message });
    }
  });

  app.get("/api/students", async (req, res, next) => {
    try {
      const q = String(req.query.q || "").trim();
      const department = String(req.query.department || "").trim();
      const students = await repo.findAll({ q, department });
      res.json({ count: students.length, data: students });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/students/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const student = await repo.findById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ data: student });
    } catch (err) {
      return next(err);
    }
  });

  app.post("/api/students", async (req, res, next) => {
    try {
      const check = validateStudentPayload(req.body || {});
      if (!check.isValid) {
        return res.status(400).json({ error: check.errors[0], details: check.errors });
      }
      const created = await repo.create(check.data);
      return res.status(201).json({ message: "Student registered successfully.", data: created });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY" || err.code === "DUPLICATE_ENTRY") {
        return res.status(409).json({ error: "Roll number or email already exists." });
      }
      return next(err);
    }
  });

  app.put("/api/students/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const check = validateStudentPayload(req.body || {});
      if (!check.isValid) {
        return res.status(400).json({ error: check.errors[0], details: check.errors });
      }
      const updated = await repo.update(id, check.data);
      if (!updated) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ message: "Student updated successfully.", data: updated });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY" || err.code === "DUPLICATE_ENTRY") {
        return res.status(409).json({ error: "Roll number or email already exists." });
      }
      return next(err);
    }
  });

  app.delete("/api/students/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid student ID." });
      }
      const deleted = await repo.remove(id);
      if (!deleted) {
        return res.status(404).json({ error: "Student not found." });
      }
      return res.json({ message: "Student deleted successfully." });
    } catch (err) {
      return next(err);
    }
  });

  // Serve built React frontend in production / unified deployment
  const frontendDist = path.resolve(__dirname, "../../frontend/dist");
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
