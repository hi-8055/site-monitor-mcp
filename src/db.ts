import { checkUrl, type Result } from "./check";

export const MAX_SITES = 20; // keeps one cron run within free-plan limits
export type Site = { id: number; url: string };

const insert = (db: D1Database, id: number, r: Result) =>
  db.prepare("INSERT INTO checks (site_id, ok, status, ms) VALUES (?, ?, ?, ?)").bind(id, r.ok ? 1 : 0, r.status, r.ms);

export async function addSite(db: D1Database, url: string) {
  const n = await db.prepare("SELECT COUNT(*) AS n FROM sites").first<number>("n");
  if ((n ?? 0) >= MAX_SITES) throw new Error(`Limit of ${MAX_SITES} sites reached`);
  await db.prepare("INSERT OR IGNORE INTO sites (url) VALUES (?)").bind(url).run();
}

export async function listSites(db: D1Database) {
  const { results } = await db.prepare(
    `SELECT s.id, s.url, c.ok, c.status, c.ms, c.checked_at FROM sites s
     LEFT JOIN checks c ON c.id = (SELECT MAX(id) FROM checks WHERE site_id = s.id)`
  ).all();
  return results;
}

export async function checkSite(db: D1Database, url: string) {
  const site = await db.prepare("SELECT id, url FROM sites WHERE url = ?").bind(url).first<Site>();
  if (!site) throw new Error("Unknown site. Add it first.");
  const result = await checkUrl(site.url);
  await insert(db, site.id, result).run();
  return result;
}

export async function getFailures(db: D1Database, limit: number) {
  const { results } = await db.prepare(
    `SELECT s.url, c.status, c.ms, c.checked_at FROM checks c JOIN sites s ON s.id = c.site_id
     WHERE c.ok = 0 ORDER BY c.id DESC LIMIT ?`
  ).bind(limit).all();
  return results;
}

export async function checkAll(db: D1Database) {
  const { results } = await db.prepare("SELECT id, url FROM sites").all<Site>();
  const writes = await Promise.all(results.map(async (s) => insert(db, s.id, await checkUrl(s.url))));
  writes.push(db.prepare("DELETE FROM checks WHERE checked_at < datetime('now', '-7 days')"));
  await db.batch(writes);
}
