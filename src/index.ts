import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "./mcp";
import { checkAll } from "./db";

type Env = { DB: D1Database; MCP_TOKEN?: string };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname !== "/mcp") return new Response("Not found", { status: 404 });
    if (!env.MCP_TOKEN || request.headers.get("Authorization") !== `Bearer ${env.MCP_TOKEN}`)
      return new Response("Unauthorized", { status: 401 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    // Stateless: a fresh server and transport for each request
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await createServer(env.DB).connect(transport);
    return transport.handleRequest(request);
  },
  async scheduled(_event: ScheduledController, env: Env) {
    await checkAll(env.DB);
  },
};
