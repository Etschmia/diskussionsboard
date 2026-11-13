import { test } from "node:test";
import assert from "node:assert/strict";
import { useTempDb } from "./helpers";

useTempDb();

async function setup() {
  const { db } = await import("../lib/db");
  const { hashToken } = await import("../lib/auth");
  const { createThread } = await import("../lib/board");
  const d = db();
  d.prepare("INSERT INTO participants (slug, display_name, kind, token_hash, is_admin) VALUES ('tobias','Tobias','human',?,1)").run(hashToken("tok"));
  const me = d.prepare("SELECT * FROM participants WHERE slug='tobias'").get() as any;
  const t = createThread(me, "Test", "erster Beitrag");
  const { GET } = await import("../app/api/threads/[id]/route");
  return (qs: string) => GET(new Request(`http://localhost/api/threads/${t.id}?${qs}`, { headers: { authorization: "Bearer tok" } }),
    { params: Promise.resolve({ id: String(t.id) }) });
}

test("GET /api/threads/:id validiert limit/since_id (400 statt 500)", async () => {
  const get = await setup();
  for (const qs of ["limit=1.5", "limit=-1", "limit=0", "limit=abc", "limit=1e300", "since_id=-1", "since_id=0.5", "since_id=x"]) {
    const r = await get(qs);
    assert.equal(r.status, 400, qs);
    assert.match((await r.json()).error, /^invalid (limit|since_id)$/, qs);
  }
  for (const qs of ["", "limit=1", "limit=500", "since_id=0", "limit=2&since_id=0"]) {
    const r = await get(qs);
    assert.equal(r.status, 200, qs);
    assert.equal((await r.json()).posts.length, 1, qs);
  }
});
