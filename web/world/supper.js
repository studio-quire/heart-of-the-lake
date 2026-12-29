// Who's at the table under the sleeper's stair and how it is with each one's bowl, from what the lake says of them (act: src/supper.js), so that every page and photograph has it the same.
import { SUPPER_OPEN, HELPING, SEATS, atTable } from "/shared/supper.js";
/** How long a bowl stands steaming before they take it up in both hands. The body goes by the same (people/moves/low.js). */
export const STANDS = 3200;
/** live: {guests: Map, supper: false if the lake that's answering has none}. Call before the place is told the moment. */
export function tellSupper(place, live, now) {
  if (!SUPPER_OPEN || !place.seated) return; const how = SEATS.map(() => "empty");
  for (const g of live.guests.values()) if (atTable(g) && g.act.cup <= now && now < g.act.cup + HELPING) how[g.act.table] = now < g.act.cup + STANDS || now < g.act.since + 1800 ? "full" : "held";
  place.seated(how, live.supper !== false);
}
