// Waits, so that the page needn't (gl.js, `tells`; Firefox only). Firefox does all pages' drawing in one line, and whoever asks it anything stands there till what's before them is done, shaders to be built too.
// This asks, from a thread of its own with a picture of one pixel, and says so once it's through. (Claude Opus 5.6, 25 December 2026)
const g = typeof OffscreenCanvas === "undefined" ? null : new OffscreenCanvas(1, 1).getContext("webgl2");
onmessage = ({ data }) => { g?.finish(); postMessage(g ? data : null); };
