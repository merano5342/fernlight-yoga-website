import { getSpots } from "@/lib/booking/store";
import { getSiteData } from "@/lib/data/get-site-data";
import { BOOKING_DAYS, denverToday, expandSessions } from "@/lib/schedule/expand";

export const dynamic = "force-dynamic";

/** GET /api/spots → { [classId]: remaining spots } for the bookable window. */
export async function GET() {
  try {
    const data = await getSiteData();
    const now = new Date();
    const ids = expandSessions(data, denverToday(now), BOOKING_DAYS, now).map((s) => s.id);
    return Response.json(await getSpots(ids, data.studio.capacity), { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("[spots] failed", err);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
