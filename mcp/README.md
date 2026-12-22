# Datastock MCP server

A free, read-only [Model Context Protocol](https://modelcontextprotocol.io) server for the sourced US state data at [datastock.dev](https://datastock.dev). No sign-in or API key.

**Endpoint:** `https://mcp.datastock.dev/mcp` (Streamable HTTP)

Listed in the official MCP Registry as `dev.datastock/datastock`.

## Tools

- `list_shelves`: every shelf with its fields and check dates
- `lookup`: one state's values on a shelf, each with its official source link and checked date
- `compare_states`: one field across several states, or all 50 plus DC
- `recent_changes`: values that changed at a recheck, with old value, new value, date and source

## Shelves

Nurse license transfer, teacher license transfer, LLC fees and deadlines, new-resident car and driver license rules, and sales tax holidays. Values that could not be confirmed on an official page come back as null with status `not_confirmed`.

## Connect

```json
{ "mcpServers": { "datastock": { "type": "http", "url": "https://mcp.datastock.dev/mcp" } } }
```

`worker.js` is the full server: a single Cloudflare Worker with no dependencies. Data license: see the main README.
