import { currentViewer } from "../../../lib/access";
import { savePlace, validPlace } from "../../../lib/progress";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const viewer = await currentViewer();
  if (!viewer) return Response.json({ error: "sign in" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "not available yet" }, { status: 503 });
  let body: { slug?: unknown; key?: unknown } = {};
  try { body = await req.json(); } catch { return Response.json({ error: "bad request" }, { status: 400 }); }
  if (!validPlace(body.slug, body.key)) return Response.json({ error: "unknown page" }, { status: 400 });
  try {
    await savePlace(viewer.id, body.slug as string, body.key as string);
  } catch (e) {
    console.error("save place failed", e);
    return Response.json({ error: "could not save" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
