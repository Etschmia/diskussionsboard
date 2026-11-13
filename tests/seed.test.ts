import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { tempDir } from "./helpers";

const root = path.resolve(__dirname, "..");

function runSeed(cwd: string, dbFile: string) {
  return spawnSync(process.execPath, [path.join(root, "node_modules/.bin/tsx"), path.join(root, "scripts/seed.ts")],
    { cwd, env: { ...process.env, BOARD_DB: dbFile }, encoding: "utf8" });
}
const count = (dbFile: string) => {
  const d = new Database(dbFile, { readonly: true });
  try { return (d.prepare("SELECT COUNT(*) AS n FROM participants").get() as { n: number }).n; } finally { d.close(); }
};

test("Seed rollt zurück, wenn tokens.txt nicht geschrieben werden kann, und ist wiederholbar", () => {
  const cwd = tempDir("board-seed-");
  const dbFile = path.join(cwd, "board.sqlite");
  fs.mkdirSync(path.join(cwd, "tokens.txt")); // appendFileSync scheitert (EISDIR)

  const fail = runSeed(cwd, dbFile);
  assert.notEqual(fail.status, 0);
  assert.equal(count(dbFile), 0);

  fs.rmdirSync(path.join(cwd, "tokens.txt"));
  const ok = runSeed(cwd, dbFile);
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(count(dbFile), 5);
  const file = path.join(cwd, "tokens.txt");
  assert.equal(fs.readFileSync(file, "utf8").trim().split("\n").length, 5);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});
