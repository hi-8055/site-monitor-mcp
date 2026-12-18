# Site Monitor MCP

An MCP server that lets an AI assistant monitor websites. TypeScript, Cloudflare Workers, D1, cron checks every 15 minutes.

Tools: `add_site`, `list_sites`, `check_site`, `get_failures`.

## Run locally
    npm ci
    echo "MCP_TOKEN=dev-token" > .dev.vars
    npm run db:local
    npm run dev
Endpoint: http://localhost:8787/mcp with header `Authorization: Bearer dev-token`.
Try it with `npx @modelcontextprotocol/inspector` (transport: Streamable HTTP).

## Deploy
    npx wrangler login
    npx wrangler d1 create site-monitor      # put the database_id in wrangler.jsonc
    npm run deploy
    npx wrangler secret put MCP_TOKEN        # use a long random value

For automatic deploys, add the secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID
and the repository variable DEPLOY=true in GitHub.

## Limits
20 sites, 7 days of history, one shared token. No alerts yet.
