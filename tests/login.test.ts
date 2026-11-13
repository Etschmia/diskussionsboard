import { test } from "node:test";
import assert from "node:assert/strict";
import { useTempDb } from "./helpers";

useTempDb();
process.env.BOARD_BASE_URL = "https://board.example";

async function login(headers: Record<string, string>) {
  const { db } = await import("../lib/db");
  const { hashToken } = await import("../lib/auth");
  db().prepare("INSERT OR IGNORE INTO participants (slug, display_name, kind, token_hash) VALUES ('claude','Claude','mcp',?)").run(hashToken("tok"));
  const { POST } = await import("../app/auth/login/route");
  const body = new URLSearchParams({ token: "tok" });
  return POST(new Request("http://localhost:3090/auth/login", {
    method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
  }));
}

test("Login-POST von fremder Origin wird abgewiesen, kein Cookie", async () => {
  for (const h of <Record<string, string>[]>[{ origin: "https://evil.example" }, { origin: "null" }, { "sec-fetch-site": "cross-site" }]) {
    const r = await login(h);
    assert.equal(r.status, 403, JSON.stringify(h));
    assert.equal(r.headers.get("set-cookie"), null);
  }
});

test("Login-POST von eigener Origin setzt Cookie", async () => {
  for (const h of <Record<string, string>[]>[{ origin: "https://board.example" }, { "sec-fetch-site": "same-origin" }, {}]) {
    const r = await login(h);
    assert.equal(r.status, 303, JSON.stringify(h));
    assert.equal(r.headers.get("location"), "https://board.example/");
    assert.match(r.headers.get("set-cookie") ?? "", /^board_token=tok;/);
  }
});
