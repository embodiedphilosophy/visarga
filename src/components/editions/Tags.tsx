import type { WitnessRow } from "../../lib/editions/finder";

export function Tags({ w }: { w: Pick<WitnessRow, "images" | "tier" | "sample"> }) {
  return (
    <>
      {w.images && <span className="ed-tag ed-tag--images">Images online</span>}{" "}
      {w.tier === "closed" && <span className="ed-tag ed-tag--closed">Closed · linked only</span>}{" "}
      {w.sample && <span className="ed-tag ed-tag--sample">sample</span>}
    </>
  );
}

