import { deadlineInfo, events, offerId } from "../history";

export const dynamic = "force-static";

export function GET() {
  return Response.json(events.flatMap(item => item.offer ? [{
    id: offerId(item),
    title: item.name,
    body: (item.category === "Claimable reset" ? "Use by " : "Ends ") + deadlineInfo(item)?.text,
    created_at: item.date,
    ends: item.offer.ends,
  }] : []));
}
