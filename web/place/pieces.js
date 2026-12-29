// The place is made a piece at a time by functions that stop now and then (function*), so that a phone's page can answer a touch and draw in between: made in one go it was five seconds in which
// nothing could be pressed. What they stop with is waited for, if it's a promise. (Claude Opus 5.6.)
const turn = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); }); // and not a timeout, which a page that's put away gets once a second

/** Goes through the pieces to the end, and gives what they come to. gently: with a turn for the page whenever they've had `ms`. moved: called as each is done. */
export async function through(pieces, gently, moved = () => {}, ms = 12) {
  let had, from = performance.now();
  for (;;) { const { value, done } = pieces.next(had); had = undefined; moved(); if (done) return value; if (value?.then) { had = await value; from = performance.now(); } else if (gently && performance.now() - from > ms) { await turn(); from = performance.now(); } }
}
