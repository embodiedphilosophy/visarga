/**
 * A small MCP (Model Context Protocol) server over HTTP, stateless, read-only. It exposes the same open
 * content as the public API and nothing from the members' layer.
 */
import { listTexts, search, segmentDocFor, textDoc, rasaMarkdown, sutraMarkdown } from "./api";
import { HEART } from "./heart";
import { RASA } from "./rasa";
import { MM } from "./mahartha";
import { SN } from "./spanda";
import { mmMarkdown, snMarkdown } from "./api";

const PROTOCOL = "2025-03-26";

const TOOLS = [
  {
    name: "list_texts",
    description: "List every text in the Visarga library with its status. Only texts with hasContent=true can be read.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_text",
    description: "One text's details and its list of segments (sūtras or sections).",
    inputSchema: { type: "object", properties: { slug: { type: "string", description: "e.g. pratyabhijnahrdaya or abhinavabharati" } }, required: ["slug"], additionalProperties: false },
  },
  {
    name: "get_segment",
    description: "One segment of a live text (Heart 1–20/opening; Rasa-sūtra 1–60/introduction; Mahārthamañjarī 1–71/opening/closing; Spandanirṇaya 1.1–3.19/opening/epilogue): Sanskrit, transliteration, translation, notes or commentary, citation and licences. Use format=markdown for a quotable page.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        segment: { type: "string", description: "Heart: 1–20 or 'opening'. Rasa-sūtra: 1–60 or 'introduction'." },
        format: { type: "string", enum: ["json", "markdown"], default: "json" },
      },
      required: ["slug", "segment"],
      additionalProperties: false,
    },
  },
  {
    name: "search",
    description: "Substring search across the open text (translation, transliteration, commentary, notes).",
    inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 50 } }, required: ["query"], additionalProperties: false },
  },
];

const text = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], isError });
const json = (v: unknown) => text(JSON.stringify(v, null, 2));

export function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "list_texts":
      return json(listTexts());
    case "get_text": {
      const d = textDoc(String(args.slug ?? ""));
      return d ? json(d) : text("No such text.", true);
    }
    case "get_segment": {
      const slug = String(args.slug ?? "");
      const seg = String(args.segment ?? "");
      if (args.format === "markdown") {
        const md = slug === HEART ? sutraMarkdown(Number(seg)) : slug === RASA ? rasaMarkdown(seg) : slug === MM ? mmMarkdown(seg) : slug === SN ? snMarkdown(seg) : null;
        return md ? text(md) : text("No such segment.", true);
      }
      const d = segmentDocFor(slug, seg);
      return d ? json(d) : text("No such segment.", true);
    }
    case "search": {
      const limit = Math.min(50, Math.max(1, Number(args.limit ?? 20)));
      return json(search(String(args.query ?? ""), limit));
    }
    default:
      return text(`Unknown tool: ${name}`, true);
  }
}

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

/** Handle one JSON-RPC message. Returns null for notifications (no reply). */
export function handle(msg: Rpc) {
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id: msg.id ?? null, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id: msg.id ?? null, error: { code, message } });
  if (msg.id === undefined) return null;
  switch (msg.method) {
    case "initialize":
      return reply({
        protocolVersion: PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: "visarga", version: "0.1.0" },
        instructions: "Read-only access to the open texts of Visarga, an open library of Sanskrit philosophy. Cite as given in each segment's citation field. Members-only study material is not available here.",
      });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const p = msg.params ?? {};
      return reply(callTool(String(p.name ?? ""), (p.arguments as Record<string, unknown>) ?? {}));
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}
