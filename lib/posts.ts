// Client-seitiges Zusammenführen nachgeladener Beiträge (ThreadView-Polling).
import type { PostOut } from "./board";

/** Neue Beiträge per ID dedupliziert anhängen, aufsteigend sortiert (überlappende/vertauschte Antworten). */
export function mergePosts(prev: PostOut[], incoming: PostOut[]): PostOut[] {
  const seen = new Set(prev.map((p) => p.id));
  const add = incoming.filter((p) => !seen.has(p.id));
  if (!add.length) return prev;
  return [...prev, ...add].sort((a, b) => a.id - b.id);
}
