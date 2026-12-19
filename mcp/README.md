# MinKYC MCP server

Lets any MCP-capable AI agent (Claude Desktop, Cursor, OpenCode, Claude Code...) read MinKYC context and query identity status.

**Read-only by design** - no tool signs transactions, creates on-chain state, or moves funds.

| Tool | What it does |
| --- | --- |
| `minkyc_overview` | What MinKYC is, the ZK flow, component map, devnet program ID |
| `minkyc_cli_reference` | CLI commands and when to use them |
| `minkyc_identity_status` | Runs the read-only `identity status` CLI command |
| `minkyc_support` | GitHub Sponsors, Ko-fi, crypto addresses, x402 |

## Setup

```bash
cd mcp
npm install
npm run build   # or: npm run dev (tsx, no build)
```

## Client configuration

Most MCP clients take a stdio server command:

```json
{
  "mcpServers": {
    "minkyc": {
      "command": "node",
      "args": ["/absolute/path/to/MinKYC/mcp/dist/index.js"]
    }
  }
}
```

`minkyc_identity_status` shells out to the repo's CLI, so it needs the repo's own dependencies installed and a devnet wallet configured (see the root README quick start). The other tools work standalone.

## Publishing to MCP directories

Once the repo is public (it is), list the server where agents look for tools:

- Official MCP registry - <https://registry.modelcontextprotocol.io>
- mcp.so, Glama (<https://glama.ai/mcp/servers>), Smithery (<https://smithery.ai>), mcpmarket.com

Each registry accepts a public repo or a `server.json` through its own site or CLI; follow the registry's current instructions. A good listing needs: a clear description, the install command (`node mcp/dist/index.js`), and the tool list above.
