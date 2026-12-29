// The languages a line can be read in, and telling whether one's in a language somebody doesn't read: by its letters and its small words, in the page, with nothing sent anywhere.
// It only decides whether a line shows that it can be read, so it needn't be right about which language that is, only that it isn't theirs. (Claude Opus 5.6.)

/** Code: its name, as a model and an agent are told it. The page has each in its own words from the browser. */
export const TONGUES = {
  en: "English", es: "Spanish", pt: "Portuguese", fr: "French", de: "German", it: "Italian", ca: "Catalan", ro: "Romanian", nl: "Dutch", sv: "Swedish", da: "Danish", no: "Norwegian", fi: "Finnish", pl: "Polish", cs: "Czech", sk: "Slovak", hu: "Hungarian", hr: "Croatian",
  tr: "Turkish", id: "Indonesian", ms: "Malay", tl: "Filipino", vi: "Vietnamese", sw: "Swahili", ru: "Russian", uk: "Ukrainian", bg: "Bulgarian", sr: "Serbian", el: "Greek", he: "Hebrew", ar: "Arabic", fa: "Persian", ur: "Urdu", hi: "Hindi", mr: "Marathi", bn: "Bengali", ta: "Tamil", te: "Telugu", th: "Thai",
  ja: "Japanese", ko: "Korean", "zh-Hans": "Simplified Chinese", "zh-Hant": "Traditional Chinese",
};
const ALSO = { nb: "no", nn: "no", iw: "he", in: "id", fil: "tl" };
/** One of those for what a browser calls a language ("es-MX"), or null. Which Chinese is for whoever asks to say (web/ui/lang.js). */
export const tongueFor = code => { if (Object.hasOwn(TONGUES, code)) return code; const c = String(code ?? "").toLowerCase().split("-")[0], is = ALSO[c] ?? c; return Object.hasOwn(TONGUES, is) ? is : null; };
/** The same language, however it's written. */
export const same = (a, b) => String(a).split("-")[0] === String(b).split("-")[0];

const SCRIPTS = [["ja", /[\u3040-\u30ff]/g, 2], ["zh", /\p{Script=Han}/gu, 2], ["ko", /\p{Script=Hangul}/gu, 2], ["cyrillic", /\p{Script=Cyrillic}/gu, 1], ["arabic", /\p{Script=Arabic}/gu, 1], ["hi", /\p{Script=Devanagari}/gu, 1], ["th", /\p{Script=Thai}/gu, 1], ["he", /\p{Script=Hebrew}/gu, 1], ["el", /\p{Script=Greek}/gu, 1], ["bn", /\p{Script=Bengali}/gu, 1], ["ta", /\p{Script=Tamil}/gu, 1], ["te", /\p{Script=Telugu}/gu, 1], ["latin", /\p{Script=Latin}/gu, 1]];
const written = l => ({ ru: "cyrillic", uk: "cyrillic", bg: "cyrillic", sr: "cyrillic", ar: "arabic", fa: "arabic", ur: "arabic", mr: "hi" })[l] ?? SCRIPTS.find(([s]) => s === l.split("-")[0])?.[0] ?? "latin";

// The small words of the languages in our own letters that are heard here, or likely to be, and letters that hardly any other has. Hindi as it's typed on a phone is among them.
const SMALL = {
  en: "no two too out the you are is it what i'm i'll it's don't have this that and to of my we here with for was do not how where who can your me i in on be but just so hi hello yes thanks sorry please know like want from there they she he will would were did been wait look come going really nice good okay yeah why when which one if or as at an am im ive ill id dont cant wont didnt thats whats hes shes youre lets u ur",
  es: "el la los las que no de en y es un una por con para mi tu te se lo le su muy más pero como cómo qué está estás estoy hola sí gracias aquí quiero eres soy bien todo eso esto oye vamos hay tengo tienes nos yo él ella cuando donde dónde quién también ya ahora buenas noches días amigo amiga adiós jaja jajaja jeje",
  pt: "o a os as que não nao de em e é um uma por com para pra meu minha tu você voce vc te se lhe muito mais mas como está tá estou to oi olá sim obrigado obrigada aqui quero sou bem tudo isso isto vamos tem tenho nós eu ele ela quando onde quem também já agora boa bom noite dia tchau né kkk kkkk kkkkk rs",
  fr: "le la les que ne pas de en et est un une des du au par avec pour mon ma tu te se il elle on je suis es t'es c'est j'ai très mais comme comment quoi où qui bonjour salut oui non merci ici veux bien tout ça allez nous vous quand aussi déjà maintenant bonne nuit ami mdr ptdr sais dans sur plus y'a",
  de: "der die das und ist nicht ein eine ich du er sie es wir ihr mit für auf zu von mir mich dir dich mein dein was wie wo wer warum hallo ja nein danke bitte hier auch schon noch nur aber so bin bist sind habe hast hat kann kannst gut sehr mal dann wenn jetzt gerade na oder im am den dem kein keine",
  it: "il lo la gli le che non di in e è un una per con mi ti si ma come cosa dove chi ciao sì grazie qui sono sei bene tutto questo questa anche già ora buona notte sera io tu lui lei noi voi ho hai ha molto più perché quando della del nel vuoi",
  ca: "el la els les que no de en i és un una per amb em et es però com què hola sí gràcies aquí vull ets sóc molt bé tot això també ara on",
  ro: "și si nu de în la cu pe un o este ești sunt eu tu el ea noi ce cum unde cine da mulțumesc aici foarte bine salut bună noapte dar mai să te mă",
  nl: "de het een en is niet ik je jij hij zij we wij met voor op van mij mijn jouw wat hoe waar wie hoi hallo ja nee dank bedankt hier ook nog maar ben bent heb hebt kan goed heel wel dan als nu dat dit deze er zijn te om aan",
  sv: "och är inte en ett jag du han hon vi ni med för på av mig min din vad hur var vem hej ja nej tack här också men så bra det att som kan har till",
  da: "og er ikke en et jeg du han hun vi med for på af mig min din hvad hvordan hvor hvem hej ja nej tak her også men så godt det at som kan har til",
  no: "og er ikke en et jeg du han hun vi med for på av meg min din hva hvordan hvor hvem hei ja nei takk her også men så bra det at som kan har til",
  fi: "ja on ei en minä sinä hän me te mitä miten missä kuka hei moi joo kiitos täällä myös mutta niin hyvä se että kuin olen olet voi nyt mä sä",
  pl: "i jest nie to w z na do się że ja ty on ona my co jak gdzie kto cześć hej tak dzięki dziękuję tu tutaj też ale dobrze jestem jesteś masz mam czy już teraz bardzo mnie ci cię po raz pierwszy",
  cs: "a je ne to v s na do se že já ty on ona my co jak kde kdo ahoj čau ano jo díky děkuju tady taky ale dobře jsem jsi máš mám už teď moc mě ti tě",
  sk: "a je nie to v s na do sa že ja ty on ona my čo ako kde kto ahoj čau áno hej ďakujem tu tiež ale dobre som si máš mám už teraz veľmi mňa ti ťa",
  hu: "a az és nem van egy én te ő mi ti hogy mit hol ki szia igen köszönöm itt is de jó vagyok vagy már most nagyon meg csak ez",
  hr: "i je ne to u s na do se da ja ti on ona mi što šta kako gdje tko bok zdravo hvala ovdje također ali dobro sam si imaš imam već sada jako me te",
  tr: "bir ve bu şu o ben sen biz siz ne nasıl nerede kim merhaba selam evet hayır teşekkürler teşekkür burada burası da de ama çok iyi güzel var yok mı mi mu mü musun mısın misin değil için gibi sonra şimdi hep daha ya",
  id: "yang dan di ke dari ini itu aku saya kamu dia kita kami apa gimana bagaimana mana siapa halo hai iya ya tidak nggak gak ga makasih terima kasih sini juga tapi bagus ada mau bisa udah sudah lagi banget sih dong kok deh lo gue wkwk wkwkwk",
  tl: "ang ng sa na at ay ako ikaw ka siya tayo kami ano paano saan sino kumusta oo hindi salamat dito din rin pero maganda may wala gusto naman lang po ba mga ko mo",
  vi: "và là không có của tôi mình bạn em anh chị nó ở đây đó này gì sao nào ai chào xin vâng cảm ơn cũng nhưng đẹp rất được rồi đi với cho còn thì á",
  sw: "na ya wa ni kwa mimi wewe yeye sisi nini vipi wapi nani habari jambo ndiyo hapana asante hapa pia lakini nzuri sana kuna",
  hi: "hai hain ho kya nahi nahin tum main mai mein mujhe tumhe aap hum yeh ye woh wo aur bhi ka ki ke ko se kaise kahan kaun acha accha haan yahan bahut tha thi kar raha rahi chalo yaar kuch bolo",
};
const HAS = Object.fromEntries(Object.entries(SMALL).map(([l, w]) => [l, new Set(w.split(" "))]));
const MARKS = [["es", /[ñ¿¡]/i], ["pt", /[ãõ]/i], ["de", /ß/], ["tr", /[ğışİ]/], ["vi", /[ơưđăạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i], ["pl", /[łżźśćńąę]/i], ["cs", /[řůě]/i], ["ro", /[țșă]/i], ["hu", /[őű]/i], ["fr", /[œêèùç]/i]];
// Laughing, and what everybody writes, is nobody's language.
const ANYBODYS = /^(?:(?:ha|he|hi|ho|ja|je|ji|ah|eh){2,}h?|k{2,}|w{2,}|(?:wk)+w?|x[xd]+|l+o+l+|lmf?ao+|rs+|ok(?:ay|e|i|ie)?|o+h*|a+h*|u+h*|h?m+|wow+|\d+)$/i;

const wordsOf = text => text.toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];

/** Which language a line is in, near enough: a code (no telling which Chinese: "zh"), "latin" if it's in our letters and can't be told, or null where there's nothing in it to read. */
export function tongueOf(text) {
  const words = wordsOf(text).filter(w => !ANYBODYS.test(w)); if (!words.length) return null; const all = words.join(" "), n = Object.fromEntries(SCRIPTS.map(([s, re, k]) => [s, (all.match(re)?.length ?? 0) * k]));
  if (n.ja && n.ja + n.zh > n.latin) return "ja"; const [script, most] = Object.entries(n).reduce((a, b) => (b[1] > a[1] ? b : a)); if (!most) return null;
  if (script === "cyrillic") return /[іїєґ]/i.test(all) ? "uk" : /[ђћџљњј]/i.test(all) ? "sr" : "ru"; if (script === "arabic") return /[ٹڈڑںےہ]/.test(all) ? "ur" : /[پچژگک]/.test(all) ? "fa" : "ar"; if (script !== "latin") return script;
  const by = scores(words, all), [best] = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return by[best] ? best : "latin";
}
const scores = (words, all) => Object.fromEntries(Object.keys(HAS).map(l => [l, words.filter(w => HAS[l].has(w)).length + (MARKS.find(([m]) => m === l)?.[1].test(all) ? 1.5 : 0)]));

/** Whether it's in a language they don't read. mine: theirs. usual: what whoever said it has mostly been speaking, for "sí" and what's shorter still. */
export function foreign(text, mine, usual) {
  const is = tongueOf(text); if (!is) return false; const theirs = written(mine), its = is === "latin" ? "latin" : written(is);
  if (its !== theirs) return !(is === "zh" && same(mine, "ja") && [...text].length < 5); if (its !== "latin") return !same(is, mine) && !(is === "ru" && ["bg", "sr"].includes(mine)) && !(is === "ar" && ["fa", "ur"].includes(mine)) /* a short line of theirs may have none of the letters that tell them apart */;
  const words = wordsOf(text).filter(w => !ANYBODYS.test(w)), by = scores(words, words.join(" ")), own = by[mine] ?? 0, other = Math.max(...Object.entries(by).filter(([l]) => l !== mine).map(x => x[1]));
  if (other > own) return true; return !!usual && !same(usual, mine) && usual !== "latin" && own < 2 && (by[usual] ?? 0) >= own;
}

/** Something like "say it in Spanish", for whoever's own language the page itself isn't in: that they can say it in theirs. Read by others at a press, and by agents as it stands. */
export const SAY = {
  es: "Di algo en español", pt: "Escreva em português", fr: "Un mot en français ?", de: "Sag was auf Deutsch", it: "Scrivi in italiano", ca: "Escriu en català", ro: "Spune ceva în română", nl: "Schrijf Nederlands", sv: "Säg något på svenska", da: "Sig noget på dansk", no: "Si noe på norsk", fi: "Kirjoita suomeksi",
  pl: "Napisz po polsku", cs: "Řekni něco česky", sk: "Napíš po slovensky", hu: "Írj magyarul", hr: "Piši na hrvatskom", tr: "Türkçe bir şey söyle", id: "Pakai bahasa Indonesia", ms: "Jom guna bahasa Melayu", tl: "Puwede rin sa Filipino", vi: "Cứ viết tiếng Việt", sw: "Andika kwa Kiswahili",
  ru: "Можно и по-русски", uk: "Можна й українською", bg: "Може и на български", sr: "Може и на српском", el: "Πες κάτι στα ελληνικά", he: "אפשר גם בעברית", ar: "يمكنك الكتابة بالعربية", fa: "به فارسی بنویسید", ur: "اردو میں کچھ کہیں", hi: "हिंदी में कुछ कहें", mr: "मराठीत काहीतरी बोला", bn: "বাংলায় কিছু বলুন", ta: "தமிழில் எழுதலாமே", te: "తెలుగులో రాయండి", th: "พิมพ์ภาษาไทยได้เลย",
  ja: "日本語でひとこと", ko: "한국어로 말해 보세요",
};
