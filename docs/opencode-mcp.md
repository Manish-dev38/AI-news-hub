# OpenCode MCP configuration

Deploy and test the MCP server first. Then add the remote server to OpenCode's global config at `~/.config/opencode/opencode.json` (V1) or `opencode.json(c)` with the `plugins`-era V2 config. Use the currently supported `mcp.servers` shape:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ai-news-hub": {
      "type": "remote",
      "url": "https://<your-deployed-host>/mcp",
      "enabled": true,
      "headers": {
        "Authorization": "Bearer {env:MCP_AUTH_SECRET}"
      }
    }
  }
}
```

For a CLI-first setup on OpenCode V1:

```bash
opencode mcp add ai-news-hub --global --url https://<your-deployed-host>/mcp
```

Then set `MCP_AUTH_SECRET` in your shell environment so the header template resolves. Do not inline the secret into the config file.

## Required environment variables

- `MCP_AUTH_SECRET` — same value as the server's secret.
- `DATABASE_URL` — server-side only; never exposed through a tool.

## Testing the connection

1. `curl https://<your-deployed-host>/health` → `{ "status": "ok", ... }`.
2. `curl -H "Authorization: Bearer $MCP_AUTH_SECRET" https://<your-deployed-host>/mcp` → MCP Streamable HTTP response.
3. In OpenCode, run `/mcps`, select `ai-news-hub`, and confirm it reports connected.
4. Ask the agent to call `get_latest_news` with `{ "limit": 5 }`.

## Example tool calls

- `get_latest_news` — `{ "limit": 10, "cursor": "<from previous response>" }`
- `search_news` — `{ "q": "Gemini", "limit": 10 }`
- `get_article_verification` — `{ "articleId": "<uuid>" }`
- `get_verification_report` — `{ "articleId": "<uuid>" }`
- `get_source_credibility` — `{ "sourceId": "<uuid>" }`
- `save_article` — `{ "articleId": "<uuid>", "collection": "reading" }`

`<your-deployed-host>` is intentionally a placeholder. This project does not claim a remote MCP connection works until you deploy it and complete the checks above.
