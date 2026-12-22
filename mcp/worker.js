// Datastock MCP server: read-only tools over the public data at datastock.dev.
// Speaks MCP over Streamable HTTP (JSON responses) at /mcp. No dependencies.
const BASE = "https://datastock.dev";
const MIRROR = "https://raw.githubusercontent.com/datastockdev/datastock/main";
const SERVER = { name: "datastock", title: "Datastock", version: "1.0.0" };
const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization", "Access-Control-Expose-Headers": "Mcp-Session-Id" };
const cache = new Map();

async function getJSON(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.t < 600000) return hit.v;
  let v = null;
  for (const url of [BASE + path, MIRROR + path]) {
    try { const r = await fetch(url, { cf: { cacheTtl: 600 } }); if (r.ok) { v = await r.json(); break; } } catch (e) {}
  }
  if (v === null) throw new Error("Could not load " + path);
  cache.set(path, { t: Date.now(), v });
  return v;
}

const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
async function shelves() { return (await getJSON("/shelves.json")).shelves; }
async function findShelf(q) {
  const all = await shelves(); const n = norm(q);
  const s = all.find(x => norm(x.slug) === n) || all.find(x => norm(x.slug).includes(n) || norm(x.title).includes(n));
  if (!s) throw new Error(`Unknown shelf "${q}". Shelves: ${all.map(x => x.slug).join(", ")}`);
  return s;
}
async function shelfData(s) { return getJSON(`/${s.slug}/data.json`); }
function findRecord(data, q) {
  const n = norm(q);
  return data.records.find(r => norm(r.id) === n) || data.records.find(r => norm(r.name) === n || norm(r.slug) === n);
}
function findField(s, q) {
  const n = norm(q);
  return s.fields.find(f => norm(f.key) === n) || s.fields.find(f => norm(f.label) === n) || s.fields.find(f => norm(f.label).includes(n) || norm(f.key).includes(n));
}
function cell(rec, f) {
  const v = rec.values[f.key] || {};
  return { field: f.key, label: f.label, value: v.value || null, status: v.value && v.source ? "confirmed" : "not_confirmed", source: v.source || null };
}

const TOOLS = [
  { name: "list_shelves", title: "List Datastock shelves",
    description: "List every Datastock shelf (dataset) with its fields, last check date and next check date. Each shelf covers all 50 US states and DC, and every value cites an official government source.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "lookup", title: "Look up a state fact",
    description: "Get sourced facts for one US state (or DC) from a Datastock shelf, such as nurse or teacher license transfer rules, LLC fees and deadlines, new-resident car and driver license rules, or sales tax holidays. Returns each value with its official source link, confirmation status and the date it was checked. Leave out field to get every field for that state.",
    inputSchema: { type: "object", properties: {
      shelf: { type: "string", description: "Shelf slug or name, e.g. llc-fees-deadlines, nurse-license-transfer, teacher-license-transfer, new-resident-vehicle-license, sales-tax-holidays" },
      state: { type: "string", description: "State name or two-letter code, e.g. Texas or TX" },
      field: { type: "string", description: "Optional field key or label, e.g. formation_fee. Use list_shelves to see fields." } },
      required: ["shelf", "state"], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "compare_states", title: "Compare states",
    description: "Compare one field across several US states (or all of them) on a Datastock shelf. Returns each state's value, source link and checked date.",
    inputSchema: { type: "object", properties: {
      shelf: { type: "string", description: "Shelf slug or name" },
      field: { type: "string", description: "Field key or label to compare" },
      states: { type: "array", items: { type: "string" }, description: "States to compare (names or codes). Leave out for all 50 states and DC." } },
      required: ["shelf", "field"], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "recent_changes", title: "Recent value changes",
    description: "List values that changed on Datastock shelves at a recheck: old value, new value, the date the change was found and the official source. Each shelf's first check is the starting point, so changes only appear after later rechecks.",
    inputSchema: { type: "object", properties: {
      shelf: { type: "string", description: "Optional shelf slug or name" },
      since: { type: "string", description: "Optional date, YYYY-MM-DD" },
      limit: { type: "integer", minimum: 1, maximum: 200, description: "Most changes to return, default 50" } },
      additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false } },
];

async function callTool(name, a = {}) {
  if (name === "list_shelves") {
    const all = await shelves();
    return { shelves: all.map(s => ({ slug: s.slug, title: s.title, description: s.description, last_checked: s.last_checked, next_check_due: s.next_check_due, page: `${BASE}/${s.slug}/`, fields: s.fields })) };
  }
  if (name === "lookup") {
    const s = await findShelf(a.shelf); const data = await shelfData(s);
    const rec = findRecord(data, a.state);
    if (!rec) throw new Error(`No record for "${a.state}" on ${s.slug}. Use a state name or two-letter code.`);
    let fields = s.fields;
    if (a.field) { const f = findField(s, a.field); if (!f) throw new Error(`Unknown field "${a.field}". Fields: ${s.fields.map(x => x.key).join(", ")}`); fields = [f]; }
    const out = { shelf: s.slug, state: rec.name, code: rec.id, checked_date: rec.checked_date, page: `${BASE}/${s.slug}/${rec.slug}/`, values: fields.map(f => cell(rec, f)) };
    if (!a.field) { out.summary = rec.summary; if (rec.steps && rec.steps.length) { out.steps = rec.steps; out.steps_source = rec.steps_source || null; } if (rec.unconfirmed && rec.unconfirmed.length) out.not_confirmed = rec.unconfirmed; }
    out.license = data.license; out.disclaimer = data.disclaimer;
    return out;
  }
  if (name === "compare_states") {
    const s = await findShelf(a.shelf); const data = await shelfData(s);
    const f = findField(s, a.field);
    if (!f) throw new Error(`Unknown field "${a.field}". Fields: ${s.fields.map(x => x.key).join(", ")}`);
    let recs = data.records, missing = [];
    if (a.states && a.states.length) { recs = []; for (const q of a.states) { const r = findRecord(data, q); r ? recs.push(r) : missing.push(q); } }
    return { shelf: s.slug, field: f.key, label: f.label, rows: recs.map(r => ({ state: r.name, code: r.id, checked_date: r.checked_date, ...cell(r, f) })), ...(missing.length ? { not_found: missing } : {}), license: data.license };
  }
  if (name === "recent_changes") {
    let ch = (await getJSON("/changes.json"));
    let list = ch.changes || [];
    if (a.shelf) { const s = await findShelf(a.shelf); list = list.filter(x => x.shelf === s.slug); }
    if (a.since) list = list.filter(x => x.date >= a.since);
    const lim = Math.min(Math.max(parseInt(a.limit || 50, 10) || 50, 1), 200);
    return { changes: list.slice(0, lim), total: list.length, starting_points: ch.baselines, note: list.length ? undefined : "No value changes recorded yet. Each shelf's first check is its starting point; changes appear after later rechecks.", page: `${BASE}/changes/` };
  }
  throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32602 });
}

async function handle(msg) {
  const { id, method, params } = msg;
  const ok = result => ({ jsonrpc: "2.0", id, result });
  const err = (code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
  if (id === undefined) return null; // notification
  try {
    if (method === "initialize") {
      const v = VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0];
      return ok({ protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: SERVER,
        instructions: "Datastock is plain, sourced public data about US state rules. Every value cites the official page and the date it was checked; values that could not be confirmed are null with status not_confirmed. Start with list_shelves, then lookup or compare_states. Cite the source link when you use a value." });
    }
    if (method === "ping") return ok({});
    if (method === "tools/list") return ok({ tools: TOOLS });
    if (method === "tools/call") {
      if (!TOOLS.find(t => t.name === params?.name)) return err(-32602, `Unknown tool: ${params?.name}`);
      try {
        const data = await callTool(params.name, params.arguments || {});
        return ok({ content: [{ type: "text", text: JSON.stringify(data, null, 1) }], structuredContent: data, isError: false });
      } catch (e) { return ok({ content: [{ type: "text", text: e.message }], isError: true }); }
    }
    if (method === "resources/list") return ok({ resources: [] });
    if (method === "prompts/list") return ok({ prompts: [] });
    return err(-32601, `Method not found: ${method}`);
  } catch (e) { return err(-32603, e.message); }
}

const INFO = `Datastock MCP server. Read-only tools over the sourced US state data at ${BASE}.
Endpoint: POST JSON-RPC to /mcp (MCP Streamable HTTP). No sign-in needed.
Tools: list_shelves, lookup, compare_states, recent_changes.
Docs: ${BASE}/mcp/`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      if (request.method === "GET") return new Response("This endpoint takes POST (MCP Streamable HTTP, JSON responses).", { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
      if (request.method === "DELETE") return new Response(null, { status: 405, headers: CORS });
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: CORS });
      let body; try { body = await request.json(); } catch (e) {
        return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: CORS });
      }
      const batch = Array.isArray(body);
      const out = (await Promise.all((batch ? body : [body]).map(handle))).filter(Boolean);
      if (!out.length) return new Response(null, { status: 202, headers: CORS });
      return Response.json(batch ? out : out[0], { headers: CORS });
    }
    if (url.pathname === "/" ) return new Response(INFO, { headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8" } });
    if (url.pathname === "/.well-known/mcp.json" || url.pathname === "/server.json") return Response.json({ name: "dev.datastock/datastock", title: "Datastock", description: "Sourced US state rules: license transfer, LLC fees, new-resident car rules, sales tax holidays", version: SERVER.version, remotes: [{ type: "streamable-http", url: `${url.origin}/mcp` }], website: BASE }, { headers: CORS });
    return new Response("Not found", { status: 404, headers: CORS });
  }
};
