import { handle } from "../../lib/mcp";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, mcp-session-id, mcp-protocol-version", "Access-Control-Allow-Methods": "POST, OPTIONS" };

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: CORS }); }
  const msgs = Array.isArray(body) ? body : [body];
  const out = msgs.map((m) => handle(m as never)).filter((r) => r !== null);
  if (out.length === 0) return new Response(null, { status: 202, headers: CORS });
  return Response.json(Array.isArray(body) ? out : out[0], { headers: CORS });
}
export const GET = () => new Response("Method not allowed. This MCP server accepts POST (JSON-RPC).", { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });
