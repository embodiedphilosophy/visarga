import { getAuth } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

const off = () => new Response("Sign-in is not set up yet.", { status: 503 });
type Ctx = { params: Promise<{ path: string[] }> };
const run = (m: "GET" | "POST" | "PUT" | "DELETE" | "PATCH") => (req: Request, ctx: Ctx) => {
  const a = getAuth();
  return a ? a.handler()[m](req, ctx) : off();
};
export const GET = run("GET"), POST = run("POST"), PUT = run("PUT"), DELETE = run("DELETE"), PATCH = run("PATCH");
