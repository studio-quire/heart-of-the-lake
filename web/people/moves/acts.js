// Everything anybody can do, gathered. Each act:
//   place(c, r)   where they'd stand, from r = {at, heading} the plan's own; asked about moments still to come, so it
//                 goes by c.tau and c.t and nothing else
//   feet(c)       where each foot rests: {L: {x, z, yaw, tip}, R, wide}; they step there
//   beat(c)       steps to a beat: {at: beats so far, often: beats a second} or null
//   body(c, set)  the trunk, head and face: c.set and c.add, by the names in rig.js
//   fit(c, me)    after everybody's trunk is placed: bring two together
//   hands(c)      the arms, with everybody's trunk where it is: c.hand, c.arm, c.fingers
//   props(c)      what's held
//   out           seconds to get up out of it; c.out counts them
//   ease          how quickly the act before it dies away; steps: how slow the feet are; looks: false to move the head oneself
import * as alone from "./alone.js";
import * as low from "./low.js";
import * as together from "./together.js";
import * as air from "./air.js";
import * as dances from "./dances.js";
import * as stage from "./stage.js";
import * as ring from "./ring.js";
import * as playing from "./playing.js";

export const ACTS = { stand: {}, walk: {}, run: {}, ...alone.ACTS, ...low.ACTS, ...together.ACTS, ...air.ACTS, ...dances.ACTS, ...stage.ACTS, ...ring.ACTS, ...playing.ACTS };
