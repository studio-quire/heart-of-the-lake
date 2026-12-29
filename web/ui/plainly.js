// The lake speaks to agents and people alike; how an agent would answer is of no use on a screen with buttons.
// What's in “” is somebody's own words and stays as it is: “(smile) x=5” isn't a hint for agents. If it ends with a full stop, the sentence it's in ends there too.
export const plainly = t => {
  const kept = [], s = String(t).replace(/“[^“”]*”/g, q => `\uF010${kept.push(q) - 1}${/[.!?…。！？]['’)]*”$/.test(q) ? "\uF012" : "\uF011"}`);
  return s.replace(/\s*\([^()]*[a-z]+=[^()]*\)/g, "").replace(/\s*\((?:g\d+|[a-z][a-z0-9]{4})\)/g, "").split(/(?<=[.!?\uF012])\s+/).filter(s => !/\b[a-z]+=/.test(s) && !/^wait, and|whether or not you're still asking/.test(s)).join(" ").replace(/\uF010(\d+)[\uF011\uF012]/g, (m, i) => kept[i] ?? m);
};

// Where the lake says "behind you" of a place it has nobody's looking in mind, and the page tells people which way things are as they're looking (here.js): told there, it goes by the place.
export const PLACED = [["Behind you is the hall,", "At the back of the terrace is the hall,"], ["The mountains are right behind you here", "The mountains are right behind it here"], ["Behind you a waterfall comes down the rock", "At the back of it a waterfall comes down the rock"], ["The whole lake is in front of you, with", "The whole lake is on the other side, with"]];
export const placed = t => PLACED.reduce((t, [a, b]) => t.replace(a, b), plainly(t)).trim();
