import { currentViewer } from "../../../lib/access";

export const dynamic = "force-dynamic";

/** Who is looking: only whether they are signed in and whether they are a member. Never cached. */
export async function GET() {
  const v = await currentViewer();
  return Response.json({ signedIn: !!v, member: !!v?.isMember }, { headers: { "Cache-Control": "no-store" } });
}
