// The two lamps at supper, for its own paint and for the gate's, whose stair, posts and paving they fall on. (Claude Opus 5.6.)
import * as THREE from "three";
import { WALL, HATCH, TABLE } from "/shared/supper.js";
export const LANTERN = new THREE.Vector3(TABLE.x + .12, WALL.y + 2.02, TABLE.z - .12), COOKS = new THREE.Vector3(WALL.x + .62, HATCH.y + .22, HATCH.z + .2);
/** uSup.x: how far the one behind the door is up, 0 to 1; .y: the one over the table. */
export const supperLight = { uSup: { value: new THREE.Vector2() }, uCook: { value: COOKS }, uOver: { value: LANTERN } };
