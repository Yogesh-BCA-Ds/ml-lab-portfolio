/**
 * One-time migration of the original frontend sample projects into the
 * temporary Flask JSON store. Run from the repository root with:
 *   node backend/import_static_projects.mjs
 *
 * It deliberately refuses to overwrite existing API-managed projects.
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { projects } from "../src/data/projects.js";

const outputPath = resolve("backend/data/projects.json");
let current = [];

try {
  current = JSON.parse(await readFile(outputPath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (!Array.isArray(current)) {
  throw new Error("backend/data/projects.json is not a valid project array.");
}

if (current.length > 0) {
  throw new Error("Import stopped: the API already contains projects. Nothing was overwritten.");
}

const migrated = projects.map((project) => ({
  ...project,
  // Existing labels such as "Project template" are not valid API statuses.
  // Keep every imported item private until the admin explicitly publishes it.
  status: "Draft",
}));

await writeFile(outputPath, `${JSON.stringify(migrated, null, 2)}\n`, "utf8");
console.log(`Imported ${migrated.length} projects as Draft. Review and publish them from the admin dashboard.`);
