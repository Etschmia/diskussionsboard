import { test } from "node:test";
import assert from "node:assert/strict";
import { mergePosts } from "../lib/posts";
import type { PostOut } from "../lib/board";

const p = (id: number): PostOut => ({ id, author: "tobias", type: "post", body: `#${id}`, mentions: [], out_of_turn: false, created_at: "" });

test("überlappende Abfragen mit vertauschter Antwortreihenfolge duplizieren nichts", () => {
  // Zwei Requests beim selben Cursor; die neuere Antwort ([1,2]) kommt vor der älteren ([1]).
  let posts: PostOut[] = [];
  posts = mergePosts(posts, [p(1), p(2)]);
  posts = mergePosts(posts, [p(1)]);
  assert.deepEqual(posts.map((x) => x.id), [1, 2]);
});

test("mergePosts sortiert nach ID und behält bei leerem Zuwachs die Referenz", () => {
  const prev = [p(1), p(3)];
  assert.deepEqual(mergePosts(prev, [p(2), p(4)]).map((x) => x.id), [1, 2, 3, 4]);
  assert.equal(mergePosts(prev, []), prev);
  assert.equal(mergePosts(prev, [p(3)]), prev);
});
