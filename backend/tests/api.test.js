import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createJsonFileRepo } from "../src/repositories/studentRepo.js";

test("Full Stack SMS API supports list, create, search, update, delete", async () => {
  const tmpFile = path.join(os.tmpdir(), `codomax-sms-test-${Date.now()}.json`);
  const repo = createJsonFileRepo(tmpFile);
  const app = createApp(repo);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const initial = await fetch(`${baseUrl}/api/students`).then((r) => r.json());
    assert.equal(initial.count, 3);

    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nandini Devi M",
        rollNumber: "211423104088",
        email: "nandini.m@example.edu",
        phone: "9876500111",
        department: "AI & DS",
        year: 2,
        cgpa: 9.15,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();

    const search = await fetch(`${baseUrl}/api/students?q=Nandini`).then((r) => r.json());
    assert.equal(search.count, 1);

    const updateRes = await fetch(`${baseUrl}/api/students/${created.data.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nandini Devi M",
        rollNumber: "211423104088",
        email: "nandini.m@example.edu",
        phone: "9876500111",
        department: "AI & DS",
        year: 3,
        cgpa: 9.3,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.data.year, 3);

    const delRes = await fetch(`${baseUrl}/api/students/${created.data.id}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 200);
  } finally {
    server.close();
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
});
