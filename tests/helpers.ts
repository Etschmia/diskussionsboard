// Gemeinsame Test-Hilfen: frische SQLite-Datei pro Testprozess (nie die echte data/board.sqlite).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function tempDir(prefix = "board-test-") {
  return fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), prefix));
}

export function useTempDb() {
  const dir = tempDir();
  process.env.BOARD_DB = path.join(dir, "board.sqlite");
  return dir;
}
