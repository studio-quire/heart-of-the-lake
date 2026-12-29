// What somebody can wish for, for others to see till it's answered: one each, chosen and never typed, so it can be read in either
// script and in quiet mode, and there's nothing in it to check. says: their own voice, over their head. would: the lake's, "Carp ...".
// met: what grants it, from an ask that's been agreed to; talk is granted by somebody speaking to them.
export const WISHES = {
  talk: { zh: "想聊聊", says: "I'd like to talk", would: "would like somebody to talk with", met: ["meet"] },
  dance: { zh: "想跳舞", says: "I'd like to dance", would: "would like to dance", met: ["dance"] },
  friendship: { zh: "想交友", says: "I'd like a friend", would: "would like a friend", met: ["friendship"] },
  marriage: { zh: "想成親", says: "I'd like to marry", would: "would like to marry", met: ["marriage"] },
  round: { zh: "想有人帶我逛逛", says: "I'd like to be shown round", would: "would like to be shown round", met: ["walk"] },
};
const MEANT = [[/marr|wed|婚|親|亲/i, "marriage"], [/friend|友/i, "friendship"], [/danc|舞/i, "dance"], [/round|around|show|walk|tour|走/i, "round"], [/talk|chat|company|speak|聊/i, "talk"]];
export const wishFor = said => { const s = String(said ?? "").trim().toLowerCase(); return Object.hasOwn(WISHES, s) ? s : MEANT.find(([re]) => re.test(s))?.[1] ?? null; };
