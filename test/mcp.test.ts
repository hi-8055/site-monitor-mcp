import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { unstable_dev } from "wrangler";

let worker: Awaited<ReturnType<typeof unstable_dev>>;
beforeAll(async () => {
  worker = await unstable_dev("src/index.ts", { vars: { MCP_TOKEN: "test" }, experimental: { disableExperimentalWarning: true } });
}, 60_000);
afterAll(async () => { await worker?.stop(); });

async function call(name: string, args: object = {}, token = "test") {
  return worker.fetch("/mcp", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
}

describe("MCP server + D1 (integration)", () => {
  it("rejects a wrong token", async () => expect((await call("list_sites", {}, "no")).status).toBe(401));
  it("adds a site and lists it", async () => {
    await (await call("add_site", { url: "https://example.com" })).text();
    expect(await (await call("list_sites")).text()).toContain("example.com");
  });
});
