// What somebody's browser is, in a few words: "Firefox 145 on Windows". Told to the builders along with a fault, and shown to whoever tells it.
export function browserOf(ua = "") {
  const b = [["Edge", /Edg(?:A|iOS)?\/(\d+)/], ["Opera", /OPR\/(\d+)/], ["Samsung Internet", /SamsungBrowser\/(\d+)/], ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/], ["Chrome", /(?:Chrome|CriOS)\/(\d+)/], ["Safari", /Version\/(\d+)[\d.]* .*Safari/]].map(([n, re]) => [n, ua.match(re)?.[1]]).find(([, v]) => v);
  const os = [["iPhone", /iPhone/], ["iPad", /iPad/], ["HarmonyOS", /HarmonyOS|OpenHarmony/], ["Android", /Android/], ["Windows", /Windows/], ["ChromeOS", /CrOS/], ["Mac", /Mac OS X/], ["Linux", /Linux/]].find(([, re]) => re.test(ua))?.[0];
  return `${b ? `${b[0]} ${b[1]}` : "a browser we can't name"}${os ? ` on ${os}` : ""}`;
}
