// The bells' sound reckoned beside the page and not in it: it takes a tenth of a second or two, and the picture stood still for that at every pull. bell.js asks. (Claude Opus 5.6.)
import { played } from "/shared/bellsound.js";
onmessage = ({ data: { id, strokes, rate, how } }) => { const { L, R } = played(strokes, rate, how); postMessage({ id, L, R }, [L.buffer, R.buffer]); };
