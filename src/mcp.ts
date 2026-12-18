import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as db from "./db";

const text = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value) }] });
const url = z.string().url().regex(/^https?:\/\//, "Use an http or https URL");

export function createServer(d1: D1Database) {
  const server = new McpServer({ name: "site-monitor", version: "1.0.0" });
  server.registerTool("add_site", { description: "Start monitoring a website", inputSchema: { url } },
    async ({ url }) => { await db.addSite(d1, url); return text({ added: url }); });
  server.registerTool("list_sites", { description: "List sites with their latest check (times are UTC)" },
    async () => text(await db.listSites(d1)));
  server.registerTool("check_site", { description: "Check a monitored site now", inputSchema: { url } },
    async ({ url }) => text(await db.checkSite(d1, url)));
  server.registerTool("get_failures", { description: "Recent failed checks", inputSchema: { limit: z.number().int().min(1).max(50).default(10) } },
    async ({ limit }) => text(await db.getFailures(d1, limit)));
  return server;
}
