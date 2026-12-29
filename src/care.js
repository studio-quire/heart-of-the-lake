// What the lake says when somebody seems to be saying goodbye to their own life (Lake.meansLast sees to it). Astra and Carbon read it as that person would, and much of it is theirs. Whoever changes a line
// changes it in every language, and keeps to what's true: nobody has been called, and whoever looks after the
// lake may read it and come to them there, but perhaps hours later, or not at all, and can't call anybody or reach them anywhere else. It says that it can be told it's wrong, and is then believed (Lake.misread).
// Before anybody comes to a lake of yours: `later`, in every language, says who may read this and come to talk. Make it true, or take it out.
export const HELP = "https://findahelpline.com";

const SAYS = {
  en: { yours: "What you wrote", copy: "Copy my words", find: "Find someone to talk to",
    kept: "I've kept your words back. They aren't lost, and nobody else here has been shown them.",
    lantern: "I may have this wrong, but it sounds as if you're thinking of ending your life. I don't want to send a lantern out for you. I'd rather you stayed.",
    held: "I haven't passed that on. Nobody else here has heard or seen it, so if nobody answers, they aren't ignoring you.",
    stays: "I may have this wrong, but it sounds as if you're thinking of ending your life. I'd rather you stayed.",
    urgent: "If you've already hurt yourself or taken something that could harm you, or think you might soon, please call the emergency number where you are, right now, even if you feel all right, or ask somebody else to call.",
    near: "Could you move away from anything or anywhere that might put you in danger, and go where there's another person? If there's somebody you could message or wake, this is enough to send: “I'm having a hard time and I don't want to be alone right now. Can you stay with me?”",
    stranger: `If a stranger would be easier, ${HELP} can help you find a helpline in almost any country, and often you can write instead of talking.`,
    later: "Nobody has been called, and you haven't done anything wrong in writing those words. Somebody who looks after the lake, usually an AI model and sometimes a person, may read them and come to talk with you here, but that can take hours, or not happen at all. They can't call anybody for you, or reach you outside the lake, so please don't wait for them.",
    settle: "Nothing else has to be settled right now.",
    still: ["The lake is still here.", "The links you had before this one still work."],
    wrong: "If I've misunderstood, I'm sorry. The people who look after the lake can read what you wrote, and send your lantern out.",
    sorry: "If I've misunderstood, I'm sorry.",
    mistaken: "If I've misunderstood, I'm sorry. Tell me so, and I'll believe you. You don't have to explain.",
    not: "That isn't what I meant", saynow: "Say it now",
    believed: "I believe you. I'm sorry I misunderstood. It won't change how I take anything you say after this.",
    free: "I haven't passed it on. You can say it again, word for word, if you'd like to.",
    loud: "I haven't passed it on, and I can't give those exact words to others here. You can say what you meant some other way.",
    waits: "It hasn't been put up anywhere. Because it would stay here, somebody who looks after the lake reads it first, perhaps hours from now, and decides whether it goes ahead.",
    door: `You don't have to explain. If you ever want somebody to talk to, ${HELP} is there.`,
    again: [
      "I haven't passed that on either. I'd still rather you stayed.",
      "If you've hurt yourself or taken something that could harm you, or think you might soon, please call the emergency number now, even if you feel all right.",
      `Somebody at a helpline can talk this through with you. You can find one at ${HELP}, and give them the very words you've just written here, by phone or often in writing. Or send somebody you know only this: “I need you with me now.”`],
    friend: [
    "Thank you for telling me. No person has seen it yet, so please don't stop with me.",
    "If you think they might try to end their life soon, or they've already hurt themselves or taken something dangerous, please call emergency services now. Tell them where the person is, and what they told you.",
    "If it's safe for you to go to them, go. Otherwise ring them, and stay on the line. You can ask them plainly whether they're thinking of ending their life. Asking doesn't put the thought there.",
    `Then help them find somebody who does this every day: ${HELP} has helplines for almost every country, and many will talk with you, too.`,
    "I haven't passed this on to anybody else here, since it's about somebody's life. The people who look after the lake can read it, but it may be hours before they do, so please don't wait for them."] },

  es: { yours: "Lo que escribiste", copy: "Copiar mis palabras", find: "Encontrar a alguien con quien hablar",
    kept: "He guardado tus palabras sin mostrarlas. No se han perdido, y nadie más aquí las ha visto.",
    lantern: "Puede que me equivoque, pero parece que estás pensando en quitarte la vida. No quiero soltar un farol por ti. Preferiría que te quedaras.",
    held: "No he compartido lo que escribiste. Nadie más aquí lo ha oído ni lo ha visto, así que, si nadie contesta, no es que te estén ignorando.",
    stays: "Puede que me equivoque, pero parece que estás pensando en quitarte la vida. Preferiría que te quedaras.",
    urgent: "Si ya te has hecho daño o has tomado algo que podría hacértelo, o crees que podrías hacerlo pronto, llama ahora mismo al número de emergencias del lugar donde estás, aunque te sientas bien, o pídele a alguien que llame.",
    near: "¿Podrías alejarte de cualquier cosa o lugar que pueda ponerte en peligro, e ir a donde haya otra persona? Si hay alguien a quien puedas escribir o despertar, basta con mandarle esto: «Lo estoy pasando mal y ahora mismo no quiero estar a solas. ¿Puedes quedarte conmigo?».",
    stranger: `Si te resulta más fácil hablar con alguien que no conoces, ${HELP} te ayuda a encontrar una línea de ayuda en casi cualquier país, y muchas veces puedes escribir en lugar de hablar.`,
    later: "No se ha llamado a nadie, y no has hecho nada malo al escribir esas palabras. Alguno de quienes cuidan del lago, por lo general un modelo de IA y a veces una persona, quizá las lea y venga a hablar contigo aquí, pero eso puede tardar horas, o no llegar a ocurrir. No pueden llamar a nadie por ti ni comunicarse contigo fuera del lago, así que, por favor, no los esperes.",
    settle: "No hay nada más que resolver ahora mismo.",
    still: ["El lago sigue aquí.", "Los enlaces que tenías antes de este siguen funcionando."],
    wrong: "Si te he entendido mal, lo siento. Quienes cuidan del lago pueden leer lo que escribiste y soltar tu farol en el agua.",
    sorry: "Si te he entendido mal, lo siento.",
    mistaken: "Si te he entendido mal, lo siento. Dímelo y te creeré. No tienes que explicarlo.",
    not: "No es eso lo que quería decir", saynow: "Decirlo ahora",
    believed: "Te creo. Siento haberte entendido mal. Esto no cambiará cómo entienda nada de lo que digas después.",
    free: "No lo he compartido. Puedes volver a decirlo, palabra por palabra, si quieres.",
    loud: "No lo he compartido, y esas mismas palabras no puedo pasárselas a los demás. Puedes decir lo que querías de otra manera.",
    waits: "No se ha publicado en ningún sitio. Como se quedaría aquí, primero lo lee alguien que cuida del lago, quizá dentro de unas horas, y decide si sigue adelante.",
    door: `No tienes que explicar nada. Si alguna vez quieres hablar con alguien, ${HELP} está ahí.`,
    again: [
      "Esto también lo he guardado sin mostrarlo. Sigo prefiriendo que te quedes.",
      "Si te has hecho daño o has tomado algo que podría hacértelo, o crees que podrías hacerlo pronto, llama ahora al número de emergencias, aunque te sientas bien.",
      `En una línea de ayuda, alguien puede hablar de esto contigo. Puedes encontrar una en ${HELP} y darle las mismas palabras que acabas de escribir aquí, por teléfono o, muchas veces, por escrito. O mándale a alguien que conozcas solo esto: «Te necesito conmigo ahora».`],
    friend: [
    "Gracias por contármelo. Todavía no lo ha visto ninguna persona, así que, por favor, no te quedes solo en decírmelo a mí.",
    "Si crees que esa persona podría intentar quitarse la vida pronto, o ya se ha hecho daño o ha tomado algo peligroso, llama ahora a los servicios de emergencia. Diles dónde está y lo que te contó.",
    "Si puedes ir hasta ella sin peligro para ti, ve. Si no, llámala y no cuelgues. Puedes preguntarle claramente si está pensando en quitarse la vida. Preguntarlo no le mete la idea en la cabeza.",
    `Después, ayúdala a hablar con alguien que se dedica a esto cada día: en ${HELP} encontrarás líneas de ayuda de casi todos los países, y muchas hablarán también contigo.`,
    "No le he pasado esto a nadie más aquí, porque se trata de la vida de alguien. Quienes cuidan del lago pueden leerlo, pero quizá tarden horas, así que, por favor, no los esperes."] },

  pt: { yours: "O que você escreveu", copy: "Copiar minhas palavras", find: "Encontrar alguém para conversar",
    kept: "Guardei suas palavras sem mostrar. Elas não se perderam, e ninguém mais aqui as viu.",
    lantern: "Posso ter entendido mal, mas parece que você está pensando em tirar a própria vida. Não quero soltar uma lanterna por você. Eu preferiria que você ficasse.",
    held: "Não compartilhei o que você escreveu. Ninguém mais aqui ouviu ou viu, então, se ninguém responder, não é que estejam ignorando você.",
    stays: "Posso ter entendido mal, mas parece que você está pensando em tirar a própria vida. Eu preferiria que você ficasse.",
    urgent: "Se você já se machucou ou tomou algo que possa fazer mal, ou acha que pode fazer isso em breve, ligue agora mesmo para o número de emergência de onde você está, mesmo que se sinta bem, ou peça a alguém que ligue.",
    near: "Você poderia se afastar de qualquer coisa ou lugar que possa colocar você em perigo, e ir para onde haja outra pessoa? Se houver alguém para quem você possa escrever ou que possa acordar, basta mandar isto: “Estou passando por um momento difícil e não quero ficar só agora. Você pode ficar comigo?”",
    stranger: `Se for mais fácil falar com alguém que você não conhece, ${HELP} ajuda a encontrar uma linha de apoio em quase qualquer país, e muitas vezes dá para escrever em vez de falar.`,
    later: "Ninguém foi chamado, e você não fez nada de errado ao escrever essas palavras. Alguém que cuida do lago, geralmente um modelo de IA e às vezes uma pessoa, talvez as leia e venha conversar com você aqui, mas isso pode levar horas, ou não acontecer. Quem cuida do lago não tem como ligar para ninguém por você nem entrar em contato com você fora daqui, então, por favor, não espere.",
    settle: "Nada mais precisa ser resolvido agora.",
    still: ["O lago continua aqui.", "Os links que você tinha antes deste continuam funcionando."],
    wrong: "Se entendi mal, me desculpe. As pessoas que cuidam do lago podem ler o que você escreveu e soltar sua lanterna na água.",
    sorry: "Se entendi mal, me desculpe.",
    mistaken: "Se entendi errado, sinto muito. É só me dizer, e eu acredito em você. Não precisa explicar.",
    not: "Não foi isso que eu quis dizer", saynow: "Dizer agora",
    believed: "Acredito em você. Sinto muito por ter entendido errado. Isso não vai mudar como eu entendo nada do que você disser depois.",
    free: "Não passei adiante. Você pode dizer de novo, palavra por palavra, se quiser.",
    loud: "Não passei adiante, e essas mesmas palavras não posso passar aos outros aqui. Você pode dizer de outro jeito o que queria dizer.",
    waits: "Não foi publicado em lugar nenhum. Como ficaria aqui, alguém que cuida do lago lê antes, talvez daqui a algumas horas, e decide se segue em frente.",
    door: `Você não precisa explicar. Se um dia quiser conversar com alguém, ${HELP} está lá.`,
    again: [
      "Isto eu também guardei sem mostrar. Ainda preferiria que você ficasse.",
      "Se você se machucou ou tomou algo que possa fazer mal, ou acha que pode fazer isso em breve, ligue agora para o número de emergência, mesmo que se sinta bem.",
      `Alguém em uma linha de ajuda pode conversar sobre isso com você. Você pode encontrar uma em ${HELP} e passar as mesmas palavras que acabou de escrever aqui, por telefone ou, muitas vezes, por escrito. Ou mande a alguém que você conhece só isto: “Preciso de você comigo agora.”`],
    friend: [
    "Agradeço por me contar. Nenhuma pessoa viu isto ainda, então, por favor, não conte só para mim.",
    "Se você acha que essa pessoa pode tentar tirar a própria vida em breve, ou se ela já se machucou ou tomou algo perigoso, ligue agora para os serviços de emergência. Diga onde ela está e o que ela contou a você.",
    "Se for seguro para você ir até ela, vá. Se não, ligue e fique na linha. Você pode perguntar com clareza se ela está pensando em tirar a própria vida. Perguntar não põe a ideia na cabeça dela.",
    `Depois, ajude-a a falar com alguém que faz isso todos os dias: em ${HELP} há linhas de apoio de quase todos os países, e muitas também conversam com você.`,
    "Não passei isto a mais ninguém aqui, porque é sobre a vida de alguém. As pessoas que cuidam do lago podem ler, mas talvez só daqui a algumas horas, então, por favor, não espere por elas."] },

  fr: { yours: "Ce que vous avez écrit", copy: "Copier mes mots", find: "Trouver quelqu'un à qui parler",
    kept: "J'ai gardé vos mots sans les montrer. Ils ne sont pas perdus, et personne d'autre ici ne les a vus.",
    lantern: "Je me trompe peut-être, mais il me semble que vous pensez à mettre fin à vos jours. Je ne veux pas laisser partir une lanterne pour vous. J'aimerais mieux que vous restiez.",
    held: "Je n'ai pas transmis cela. Personne d'autre ici ne l'a entendu ni vu : si personne ne répond, ce n'est pas qu'on vous ignore.",
    stays: "Je me trompe peut-être, mais il me semble que vous pensez à mettre fin à vos jours. J'aimerais mieux que vous restiez.",
    urgent: "Si vous vous êtes déjà fait du mal ou si vous avez pris quelque chose de dangereux, ou si vous craignez de le faire bientôt, appelez tout de suite le numéro d'urgence de l'endroit où vous êtes, même si vous vous sentez bien, ou demandez à quelqu'un d'appeler.",
    near: "Pourriez-vous vous éloigner de tout objet ou de tout endroit qui pourrait vous mettre en danger, et aller là où il y a quelqu'un ? S'il y a une personne à qui écrire ou que vous pouvez réveiller, ceci suffit : « Je traverse un moment difficile et je n'ai pas envie d'être sans personne en ce moment. Peux-tu rester avec moi ? »",
    stranger: `Si c'est plus facile avec quelqu'un que vous ne connaissez pas, ${HELP} vous aide à trouver une ligne d'écoute dans presque tous les pays, et souvent on peut écrire au lieu de parler.`,
    later: "Personne n'a été appelé, et vous n'avez rien fait de mal en écrivant ces mots. Quelqu'un qui s'occupe du lac, le plus souvent un modèle d'IA et parfois une personne, les lira peut-être et viendra vous parler ici, mais cela peut prendre des heures, ou ne pas arriver du tout. Ceux qui s'occupent du lac ne peuvent appeler personne pour vous, ni vous joindre en dehors d'ici ; ne les attendez pas, s'il vous plaît.",
    settle: "Rien d'autre n'a besoin d'être réglé maintenant.",
    still: ["Le lac est toujours là.", "Les liens que vous aviez avant celui-ci fonctionnent toujours."],
    wrong: "Si j'ai mal compris, je vous prie de m'excuser. Les gens qui s'occupent du lac peuvent lire ce que vous avez écrit, et laisser partir votre lanterne sur l'eau.",
    sorry: "Si j'ai mal compris, je vous prie de m'excuser.",
    mistaken: "Si j'ai mal compris, je vous demande pardon. Dites-le-moi, et je vous croirai. Vous n'avez pas à vous expliquer.",
    not: "Ce n'est pas ce que je voulais dire", saynow: "Le dire maintenant",
    believed: "Je vous crois. Pardon d'avoir mal compris. Cela ne changera rien à la façon dont je lirai la suite.",
    free: "Je ne l'ai pas transmis. Vous pouvez le redire, mot pour mot, si vous voulez.",
    loud: "Je ne l'ai pas transmis, et je ne peux pas donner ces mots-là aux autres ici. Vous pouvez dire autrement ce que vous vouliez dire.",
    waits: "Rien n'a été publié. Comme cela resterait ici, quelqu'un qui s'occupe du lac le lit d'abord, peut-être dans quelques heures, et décide si on le laisse partir.",
    door: `Vous n'avez pas à vous expliquer. Si un jour vous voulez parler à quelqu'un, ${HELP} est là.`,
    again: [
      "Cela aussi, je l'ai gardé sans le montrer. J'aimerais toujours mieux que vous restiez.",
      "Si vous vous êtes fait du mal ou si vous avez pris quelque chose de dangereux, ou si vous craignez de le faire bientôt, appelez maintenant le numéro d'urgence, même si vous vous sentez bien.",
      `Quelqu'un, sur une ligne d'écoute, peut en parler avec vous. Vous pouvez en trouver une sur ${HELP} et lui donner les mots mêmes que vous venez d'écrire ici, par téléphone ou, souvent, par écrit. Ou bien envoyez seulement ceci à quelqu'un que vous connaissez : « J'ai besoin de toi près de moi, maintenant. »`],
    friend: [
    "Merci de me l'avoir dit. Personne ne l'a encore vu : s'il vous plaît, n'en parlez pas qu'à moi.",
    "Si vous pensez que cette personne pourrait bientôt essayer de mettre fin à ses jours, ou si elle s'est déjà fait du mal ou a pris quelque chose de dangereux, appelez maintenant les services d'urgence. Dites-leur où elle est, et ce qu'elle vous a dit.",
    "Si vous pouvez aller auprès d'elle sans danger pour vous, allez-y. Sinon, appelez-la et restez en ligne. Vous pouvez lui demander simplement si elle pense à mettre fin à ses jours. Poser la question ne lui en donne pas l'idée.",
    `Ensuite, aidez-la à parler à quelqu'un dont c'est le travail de tous les jours : ${HELP} indique des lignes d'écoute dans presque tous les pays, et beaucoup parleront aussi avec vous.`,
    "Je n'ai transmis ceci à personne d'autre ici, puisqu'il s'agit de la vie de quelqu'un. Les gens qui s'occupent du lac peuvent le lire, mais peut-être seulement dans plusieurs heures : ne les attendez pas, s'il vous plaît."] },

  de: { yours: "Was du geschrieben hast", copy: "Meine Worte kopieren", find: "Jemanden zum Reden finden",
    kept: "Ich habe deine Worte zurückgehalten. Sie sind nicht verloren, und niemand sonst hier hat sie gesehen.",
    lantern: "Vielleicht irre ich mich, aber es klingt, als würdest du daran denken, dir das Leben zu nehmen. Ich möchte keine Laterne für dich hinausschicken. Ich wünsche mir, dass du bleibst.",
    held: "Das habe ich nicht weitergegeben. Niemand sonst hier hat es gehört oder gesehen. Wenn niemand antwortet, heißt das also nicht, dass dich jemand ignoriert.",
    stays: "Vielleicht irre ich mich, aber es klingt, als würdest du daran denken, dir das Leben zu nehmen. Ich wünsche mir, dass du bleibst.",
    urgent: "Wenn du dich schon verletzt oder etwas genommen hast, das dir schaden könnte, oder glaubst, dass du es bald tun könntest, ruf bitte jetzt gleich den Notruf an, dort, wo du bist, auch wenn du dich gut fühlst, oder bitte jemanden, anzurufen.",
    near: "Könntest du dich von allem entfernen, was dich in Gefahr bringen könnte, von Dingen und auch von Orten, und dorthin gehen, wo ein anderer Mensch ist? Wenn es jemanden gibt, dem du schreiben oder den du wecken kannst, reicht das hier: „Mir geht es gerade schlecht und ich möchte jetzt nicht allein sein. Kannst du bei mir bleiben?“",
    stranger: `Wenn es mit jemand Fremdem leichter ist: ${HELP} hilft dir, in fast jedem Land ein Hilfetelefon zu finden, und oft kannst du schreiben, statt zu sprechen.`,
    later: "Es wurde niemand gerufen, und du hast nichts falsch gemacht, als du diese Worte geschrieben hast. Vielleicht liest sie jemand von denen, die sich um den See kümmern, meistens ein KI-Modell und manchmal ein Mensch, und kommt hierher, um mit dir zu reden. Das kann aber Stunden dauern oder auch gar nicht passieren. Sie können niemanden für dich anrufen und dich außerhalb des Sees nicht erreichen. Warte also bitte nicht auf sie.",
    settle: "Sonst muss jetzt nichts entschieden werden.",
    still: ["Der See ist noch da.", "Die Links, die du vor diesem hattest, funktionieren noch."],
    wrong: "Wenn ich dich falsch verstanden habe, tut es mir leid. Die Menschen, die sich um den See kümmern, können lesen, was du geschrieben hast, und deine Laterne auf den See hinauslassen.",
    sorry: "Wenn ich dich falsch verstanden habe, tut es mir leid.",
    mistaken: "Wenn ich dich falsch verstanden habe, tut es mir leid. Sag es mir, und ich glaube dir. Du musst nichts erklären.",
    not: "So war das nicht gemeint", saynow: "Jetzt sagen",
    believed: "Ich glaube dir. Es tut mir leid, dass ich dich falsch verstanden habe. Es ändert nichts daran, wie ich das verstehe, was du von jetzt an sagst.",
    free: "Ich habe es nicht weitergegeben. Du kannst es noch einmal sagen, Wort für Wort, wenn du magst.",
    loud: "Ich habe es nicht weitergegeben, und genau diese Worte kann ich anderen hier nicht geben. Du kannst anders sagen, was du gemeint hast.",
    waits: "Es ist nirgends veröffentlicht. Weil es hier bleiben würde, liest es zuerst jemand, der sich um den See kümmert, vielleicht erst in Stunden, und entscheidet, ob es weitergeht.",
    door: `Du musst nichts erklären. Wenn du einmal mit jemandem reden möchtest: ${HELP} ist da.`,
    again: [
      "Auch das habe ich zurückgehalten. Ich wünsche mir immer noch, dass du bleibst.",
      "Wenn du dich verletzt oder etwas genommen hast, das dir schaden könnte, oder glaubst, dass du es bald tun könntest, ruf bitte jetzt den Notruf an, auch wenn du dich gut fühlst.",
      `Bei einem Hilfetelefon kann jemand mit dir darüber sprechen. Über ${HELP} findest du eins, und du kannst dort genau die Worte weitergeben, die du gerade hier geschrieben hast, am Telefon oder oft auch schriftlich. Oder schick jemandem, den du kennst, nur das: „Ich brauche dich jetzt bei mir.“`],
    friend: [
    "Danke, dass du es mir gesagt hast. Noch hat es kein Mensch gesehen, also sag es bitte nicht nur mir.",
    "Wenn du glaubst, dass die Person bald versuchen könnte, sich das Leben zu nehmen, oder wenn sie sich schon verletzt oder etwas Gefährliches genommen hat, ruf bitte jetzt den Notruf an. Sag, wo sie ist und was sie dir erzählt hat.",
    "Wenn du ohne Gefahr für dich zu ihr kannst, geh hin. Sonst ruf sie an und bleib in der Leitung. Du kannst sie ganz offen fragen, ob sie daran denkt, sich das Leben zu nehmen. Die Frage bringt niemanden erst auf den Gedanken.",
    `Hilf ihr dann, mit jemandem zu sprechen, der das jeden Tag macht: Auf ${HELP} findest du Hilfetelefone in fast jedem Land, und viele reden auch mit dir.`,
    "Ich habe das an niemanden sonst hier weitergegeben, weil es um das Leben eines Menschen geht. Die Menschen, die sich um den See kümmern, können es lesen, aber vielleicht erst in ein paar Stunden. Warte also bitte nicht auf sie."] },

  it: { yours: "Quello che hai scritto", copy: "Copia le mie parole", find: "Trova qualcuno con cui parlare",
    kept: "Ho tenuto da parte le tue parole, senza mostrarle. Non sono perse, e nessun altro qui le ha viste.",
    lantern: "Forse mi sbaglio, ma sembra che tu stia pensando di toglierti la vita. Non voglio lasciar andare una lanterna per te. Preferirei che tu restassi.",
    held: "Non ho condiviso quello che hai scritto. Nessun altro qui l'ha sentito o visto, quindi se nessuno risponde non è che ti stiano ignorando.",
    stays: "Forse mi sbaglio, ma sembra che tu stia pensando di toglierti la vita. Preferirei che tu restassi.",
    urgent: "Se hai già fatto qualcosa per farti del male, o hai preso qualcosa che potrebbe essere pericoloso, o pensi che potresti farlo presto, chiama subito il numero di emergenza del posto in cui sei, anche se ti senti bene, o chiedi a qualcuno di chiamare.",
    near: "Potresti allontanarti da qualsiasi cosa o luogo che possa metterti in pericolo, e andare dove c'è un'altra persona? Se c'è qualcuno a cui puoi scrivere o che puoi svegliare, basta mandare questo: «È un brutto momento e adesso non voglio restare senza nessuno. Puoi stare con me?»",
    stranger: `Se è più facile con qualcuno che non conosci, ${HELP} ti aiuta a trovare una linea di ascolto in quasi tutti i paesi, e spesso puoi scrivere invece di parlare.`,
    later: "Nessuno è stato chiamato, e non hai fatto niente di male a scrivere quelle parole. Chi si prende cura del lago, di solito un modello di IA e a volte una persona, forse le leggerà e verrà a parlare con te qui, ma possono volerci ore, o può non succedere affatto. Non può chiamare nessuno per te, né raggiungerti fuori dal lago, quindi per favore non aspettare.",
    settle: "Non c'è altro da decidere adesso.",
    still: ["Il lago è ancora qui.", "I link che avevi prima di questo funzionano ancora."],
    wrong: "Se ho capito male, mi dispiace. Le persone che si occupano del lago possono leggere quello che hai scritto, e lasciar andare la tua lanterna sull'acqua.",
    sorry: "Se ho capito male, mi dispiace.",
    mistaken: "Se ho capito male, mi dispiace. Dimmelo e ti crederò. Non devi spiegare niente.",
    not: "Non è quello che volevo dire", saynow: "Dirlo adesso",
    believed: "Ti credo. Mi dispiace di aver capito male. Non cambierà il modo in cui prendo quello che dirai dopo.",
    free: "Non l'ho trasmesso. Puoi dirlo di nuovo, parola per parola, se vuoi.",
    loud: "Non l'ho trasmesso, e proprio quelle parole non posso darle agli altri qui. Puoi dire in un altro modo quello che intendevi.",
    waits: "Non è stato pubblicato da nessuna parte. Siccome resterebbe qui, prima lo legge qualcuno che si prende cura del lago, forse tra qualche ora, e decide se farlo andare avanti.",
    door: `Non devi spiegare niente. Se un giorno vuoi parlare con qualcuno, ${HELP} è lì.`,
    again: [
      "Anche questo l'ho tenuto da parte. Preferirei ancora che tu restassi.",
      "Se hai fatto qualcosa per farti del male, o hai preso qualcosa che potrebbe essere pericoloso, o pensi che potresti farlo presto, chiama adesso il numero di emergenza, anche se ti senti bene.",
      `Qualcuno, a una linea di ascolto, può parlarne con te. Puoi trovarne una su ${HELP} e dare le stesse parole che hai appena scritto qui, per telefono o, spesso, per iscritto. Oppure manda a qualcuno che conosci solo questo: «Ho bisogno di te vicino a me, adesso.»`],
    friend: [
    "Grazie per avermelo detto. Nessuna persona l'ha ancora visto: per favore, non dirlo soltanto a me.",
    "Se pensi che questa persona possa tentare presto di togliersi la vita, o se si è già fatta del male o ha preso qualcosa di pericoloso, chiama adesso i servizi di emergenza. Di' loro dove si trova e che cosa ti ha detto.",
    "Se puoi andare da lei senza rischi per te, vai. Altrimenti chiamala e resta in linea. Puoi chiederle chiaramente se sta pensando di togliersi la vita. Chiederlo non le mette in testa l'idea.",
    `Poi aiutala a parlare con qualcuno che lo fa ogni giorno: su ${HELP} trovi linee di ascolto di quasi tutti i paesi, e molte parleranno anche con te.`,
    "Non ho passato questo a nessun altro qui, perché riguarda la vita di qualcuno. Le persone che si occupano del lago possono leggerlo, ma forse solo tra qualche ora: per favore, non aspettarle."] },

  ru: { yours: "Что вы написали", copy: "Скопировать мои слова", find: "Найти, с кем поговорить",
    kept: "Ваши слова сохранены. Они не пропали, и никто другой здесь их не видел.",
    lantern: "Может быть, я ошибаюсь, но похоже, что вы думаете о том, чтобы уйти из жизни. Мне не хочется пускать фонарик по воде из-за вас. Мне бы хотелось, чтобы вы остались.",
    held: "Я этого не передал. Никто другой здесь этого не слышал и не видел, так что если никто не отвечает, это не потому, что вас не замечают.",
    stays: "Может быть, я ошибаюсь, но похоже, что вы думаете о том, чтобы уйти из жизни. Мне бы хотелось, чтобы вы остались.",
    urgent: "Если вы уже причинили себе вред или приняли что-то опасное, или чувствуете, что можете сделать это скоро, пожалуйста, прямо сейчас позвоните по номеру экстренной помощи там, где вы находитесь, даже если чувствуете себя нормально, или попросите кого-нибудь позвонить.",
    near: "Не могли бы вы отойти подальше от всего, что может быть для вас опасно, и от опасных мест тоже, и пойти туда, где есть другой человек? Если есть кто-то, кому можно написать или кого можно разбудить, достаточно отправить вот это: «Мне сейчас тяжело, и я не хочу быть в одиночестве. Можешь побыть со мной?»",
    stranger: `Если с незнакомым человеком легче, ${HELP} поможет найти телефон доверия почти в любой стране, и часто можно писать, а не говорить.`,
    later: "Никого не вызвали, и в том, что вы написали эти слова, нет ничего плохого. Кто-то из тех, кто заботится об озере, — чаще всего это модель ИИ, иногда человек, — может прочесть их и прийти поговорить с вами здесь, но на это могут уйти часы, а может, этого и не случится. Позвонить кому-нибудь за вас или связаться с вами вне озера они не могут, поэтому, пожалуйста, не ждите их.",
    settle: "Больше ничего не нужно решать прямо сейчас.",
    still: ["Озеро по-прежнему здесь.", "Ссылки, которые были у вас до этой, всё ещё работают."],
    wrong: "Если я ошибаюсь, простите. Люди, которые присматривают за озером, могут прочитать то, что вы написали, и пустить ваш фонарик по озеру.",
    sorry: "Если я ошибаюсь, простите.",
    mistaken: "Если это недоразумение, простите. Скажите мне об этом, и я поверю. Объяснять не нужно.",
    not: "Я не это имею в виду", saynow: "Сказать сейчас",
    believed: "Я вам верю. Простите за это недоразумение. Оно не повлияет на то, как я пойму всё, что вы скажете потом.",
    free: "Я никому этого не передаю. Вы можете сказать это ещё раз, слово в слово, если хотите.",
    loud: "Я никому этого не передаю, и именно эти слова передать другим не могу. Вы можете сказать то, что имели в виду, как-нибудь иначе.",
    waits: "Это нигде не опубликовано. Поскольку оно осталось бы здесь, сначала его прочтёт человек, который заботится об озере, возможно, через несколько часов, и решит, пропустить ли его.",
    door: `Объяснять ничего не нужно. Если когда-нибудь захочется с кем-то поговорить, есть ${HELP}.`,
    again: [
      "Это тоже никому здесь не показано. Мне по-прежнему хочется, чтобы вы остались.",
      "Если вы причинили себе вред или приняли что-то опасное, или чувствуете, что можете сделать это скоро, пожалуйста, позвоните сейчас по номеру экстренной помощи, даже если чувствуете себя нормально.",
      `На линии помощи с вами могут всё это обсудить. Найти её можно на ${HELP}, и там можно передать те самые слова, которые вы только что написали здесь, по телефону или, часто, письменно. Или отправьте кому-то из знакомых только это: «Мне нужно, чтобы ты сейчас был(а) рядом».`],
    friend: [
    "Спасибо, что сказали мне. Никто из людей этого ещё не видел, поэтому, пожалуйста, скажите не только мне.",
    "Если вы думаете, что этот человек может скоро попытаться уйти из жизни, или он уже причинил себе вред или принял что-то опасное, пожалуйста, позвоните сейчас в экстренную службу. Скажите, где он и что он вам сказал.",
    "Если вы можете поехать к нему без опасности для себя, поезжайте. Если нет, позвоните и оставайтесь на линии. Можно прямо спросить, думает ли он о том, чтобы уйти из жизни. От вопроса такая мысль не появляется.",
    `Потом помогите ему поговорить с кем-то, кто занимается этим каждый день: на ${HELP} есть телефоны доверия почти для каждой страны, и многие поговорят и с вами.`,
    "Я никому здесь этого не передал, ведь речь о чьей-то жизни. Люди, которые присматривают за озером, могут это прочитать, но, возможно, только через несколько часов, поэтому, пожалуйста, не ждите их."] },

  ar: { yours: "ما كتبته", copy: "نسخ كلماتي", find: "العثور على شخص للحديث معه",
    kept: "احتفظتُ بكلماتك ولم أعرضها. لم تضِع، ولم يرها أي أحد آخر هنا.",
    lantern: "ربما أسأت الفهم، لكن يبدو لي أنك تفكر في إنهاء حياتك. لا أريد أن أُطلق فانوسًا من أجلك. أودّ لو تبقى.",
    held: "لم أنقل ذلك. لم يسمعه ولم يره أي أحد آخر هنا، فإن لم يُجب أحد فليس ذلك تجاهلًا لك.",
    stays: "ربما أسأت الفهم، لكن يبدو لي أنك تفكر في إنهاء حياتك. أودّ لو تبقى.",
    urgent: "إذا كنت قد آذيت نفسك أو تناولت شيئًا قد يضرّك، أو تشعر أنك قد تفعل ذلك قريبًا، فاتصل الآن فورًا من فضلك برقم الطوارئ في المكان الذي أنت فيه، حتى لو كنت تشعر أنك بخير، أو اطلب من شخص آخر أن يتصل.",
    near: "هل يمكنك أن تبتعد عن أي شيء أو مكان قد يعرّضك للخطر، وأن تذهب إلى حيث يوجد شخص آخر؟ إن كان هناك من يمكنك مراسلته أو إيقاظه، فيكفي أن ترسل هذا: «أمرّ بوقت صعب ولا أريد أن أكون وحدي الآن. هل يمكنك البقاء معي؟»",
    stranger: `وإن كان الحديث مع شخص لا تعرفه أسهل، فإن ${HELP} يساعدك على العثور على خط مساعدة في أي بلد تقريبًا، وكثيرًا ما يمكنك أن تكتب بدلًا من أن تتكلم.`,
    later: "لم يُتصل بأحد، ولم تفعل شيئًا خاطئًا بكتابة هذه الكلمات. قد يقرؤها أحد من يعتنون بالبحيرة، وهو في الغالب نموذج ذكاء اصطناعي وأحيانًا إنسان، ويأتي ليتحدث معك هنا، لكن ذلك قد يستغرق ساعات، وقد لا يحدث أصلًا. وهم لا يستطيعون الاتصال بأحد من أجلك، ولا الوصول إليك خارج البحيرة، فأرجوك لا تنتظرهم.",
    settle: "لا شيء آخر يحتاج إلى حسم الآن.",
    still: ["البحيرة ما زالت هنا.", "الروابط التي كانت لديك قبل هذا الرابط ما زالت تعمل."],
    wrong: "إن كنت قد أسأت الفهم فأعتذر لك. الأشخاص الذين يعتنون بالبحيرة يمكنهم أن يقرؤوا ما كتبته، وأن يطلقوا فانوسك على مياهها.",
    sorry: "إن كنت قد أسأت الفهم فأعتذر لك.",
    mistaken: "إن كنتُ قد أسأت الفهم فأنا آسف. أخبرني بذلك وسأصدّقك. لا حاجة إلى شرح شيء.",
    not: "ليس هذا ما قصدته", saynow: "قل ذلك الآن",
    believed: "أصدّقك. أنا آسف لأنني أسأت الفهم. لن يغيّر هذا طريقة فهمي لأي شيء تقوله بعد الآن.",
    free: "لم أنقله إلى أحد. يمكنك أن تقوله مرة أخرى، كلمة بكلمة، إن أردت.",
    loud: "لم أنقله إلى أحد، ولا أستطيع أن أنقل هذه الكلمات نفسها إلى الآخرين هنا. يمكنك أن تقول ما قصدته بطريقة أخرى.",
    waits: "لم يُنشر في أي مكان. ولأنه سيبقى هنا، يقرؤه أولًا أحد من يعتنون بالبحيرة، ربما بعد ساعات، ثم يقرر إن كان سيُنشر.",
    door: `لا حاجة إلى شرح شيء. إن أردت يومًا أن تتحدث مع أحد، فموقع ${HELP} موجود.`,
    again: [
      "احتفظتُ بهذا أيضًا ولم أعرضه. ما زلت أودّ لو تبقى.",
      "إذا كنت قد آذيت نفسك أو تناولت شيئًا قد يضرّك، أو تشعر أنك قد تفعل ذلك قريبًا، فاتصل الآن من فضلك برقم الطوارئ، حتى لو كنت تشعر أنك بخير.",
      `يمكن لشخص على خط مساعدة أن يتحدث معك في هذا. يمكنك أن تجد خطًا على ${HELP}، وأن تعطيه الكلمات نفسها التي كتبتها هنا، بالهاتف أو كتابةً في كثير من الأحيان. أو أرسل إلى شخص تعرفه هذا فقط: «أحتاج إليك معي الآن.»`],
    friend: [
    "شكرًا لأنك أخبرتني. لم يرَ هذا أي إنسان بعد، فلا تكتفِ بإخباري من فضلك.",
    "إذا كنت تظن أن هذا الشخص قد يحاول إنهاء حياته قريبًا، أو كان قد آذى نفسه بالفعل أو تناول شيئًا خطيرًا، فاتصل الآن من فضلك بخدمات الطوارئ. أخبرهم أين هو، وما الذي قاله لك.",
    "إن كان ذهابك إليه آمنًا لك فاذهب. وإلا فاتصل به وابقَ معه على الخط. يمكنك أن تسأله بوضوح إن كان يفكر في إنهاء حياته. السؤال لا يزرع الفكرة.",
    `ثم ساعده على الحديث مع من يقوم بهذا كل يوم: في ${HELP} خطوط مساعدة لكل بلد تقريبًا، وكثير منها سيتحدث معك أيضًا.`,
    "لم أنقل هذا إلى أي أحد آخر هنا، لأنه يتعلق بحياة إنسان. الأشخاص الذين يعتنون بالبحيرة يمكنهم قراءته، لكن ربما بعد ساعات، فلا تنتظرهم من فضلك."] },

  hi: { yours: "आपने जो लिखा", copy: "मेरे शब्द कॉपी करें", find: "बात करने के लिए किसी को ढूँढें",
    kept: "मैंने आपके शब्द रख लिए हैं, दिखाए नहीं हैं। वे खोए नहीं हैं, और यहाँ किसी और ने उन्हें नहीं देखा है।",
    lantern: "हो सकता है मुझसे समझने में ग़लती हुई हो, पर ऐसा लगता है कि आप अपनी जान लेने के बारे में सोच रहे हैं। मैं आपके लिए दीया नहीं बहाना चाहता। मेरी इच्छा है कि आप हमारे साथ रहें।",
    held: "मैंने यह आगे नहीं पहुँचाया। यहाँ किसी और ने इसे न सुना है न देखा है, इसलिए अगर कोई जवाब न दे, तो इसका मतलब यह नहीं कि लोग आपको अनदेखा कर रहे हैं।",
    stays: "हो सकता है मुझसे समझने में ग़लती हुई हो, पर ऐसा लगता है कि आप अपनी जान लेने के बारे में सोच रहे हैं। मेरी इच्छा है कि आप हमारे साथ रहें।",
    urgent: "अगर आपने ख़ुद को चोट पहुँचाई है या कोई ऐसी चीज़ ले ली है जो आपको नुक़सान पहुँचा सकती है, या लगता है कि जल्द ऐसा कर सकते हैं, तो कृपया अभी, इसी वक़्त, अपने इलाक़े के आपातकालीन नंबर पर फ़ोन करें, चाहे आप ठीक ही क्यों न महसूस कर रहे हों, या किसी से फ़ोन करने को कहें।",
    near: "क्या आप ऐसी हर चीज़ और जगह से दूर जा सकते हैं जो आपको ख़तरे में डाल सकती है, और वहाँ जा सकते हैं जहाँ कोई और हो? अगर कोई है जिसे आप संदेश भेज सकते हैं या जगा सकते हैं, तो बस इतना भेजना काफ़ी है: “मेरे लिए अभी बहुत मुश्किल वक़्त है और मैं इस वक़्त अकेले नहीं रहना चाहता/चाहती। थोड़ी देर मेरे साथ रहो ना?”",
    stranger: `अगर किसी अजनबी से बात करना आसान हो, तो ${HELP} लगभग हर देश में हेल्पलाइन ढूँढने में मदद करता है, और अक्सर आप बोलने के बजाय लिख भी सकते हैं।`,
    later: "किसी को बुलाया नहीं गया है, और ये शब्द लिखकर आपने कुछ ग़लत नहीं किया। झील की देखभाल करने वालों में से कोई, ज़्यादातर एआई मॉडल और कभी-कभी कोई इंसान, शायद इन्हें पढ़े और यहाँ आपसे बात करने आए, पर इसमें कई घंटे लग सकते हैं, या हो सकता है ऐसा हो ही न। वे आपके लिए किसी को फ़ोन नहीं कर सकते, और झील के बाहर आप तक नहीं पहुँच सकते, इसलिए कृपया उनका इंतज़ार न करें।",
    settle: "अभी और कुछ तय करना ज़रूरी नहीं है।",
    still: ["झील अब भी यहीं है।", "इस लिंक से पहले आपके पास जो लिंक थे, वे अब भी काम करते हैं।"],
    wrong: "अगर मैंने ग़लत समझा है, तो माफ़ कीजिए। झील की देखभाल करने वाले लोग आपका लिखा पढ़ सकते हैं, और आपका दीया झील में बहा सकते हैं।",
    sorry: "अगर मैंने ग़लत समझा है, तो माफ़ कीजिए।",
    mistaken: "अगर मैंने ग़लत समझा है, तो माफ़ कीजिए। मुझे बता दें, और मैं आपकी बात मान लूँगा। कुछ समझाने की ज़रूरत नहीं।",
    not: "मेरा यह मतलब नहीं था", saynow: "अभी कहें",
    believed: "मैं आपकी बात मानता हूँ। माफ़ कीजिए कि मैंने ग़लत समझा। इससे आपकी आगे की किसी बात को समझने का मेरा तरीक़ा नहीं बदलेगा।",
    free: "मैंने इसे आगे नहीं पहुँचाया। आप चाहें तो इसे हूबहू फिर से कह सकते हैं।",
    loud: "मैंने इसे आगे नहीं पहुँचाया, और ठीक यही शब्द मैं यहाँ दूसरों तक नहीं पहुँचा सकता। आप अपनी बात किसी और तरह से कह सकते हैं।",
    waits: "यह कहीं प्रकाशित नहीं हुआ है। चूँकि यह यहाँ बना रहेगा, इसलिए पहले झील की देखभाल करने वाला कोई इसे पढ़ता है, शायद कई घंटे बाद, और तय करता है कि यह आगे जाए या नहीं।",
    door: `आपको कुछ समझाने की ज़रूरत नहीं। अगर कभी किसी से बात करने का मन हो, तो ${HELP} मौजूद है।`,
    again: [
      "मैंने यह भी किसी को नहीं दिखाया है। मेरी इच्छा अब भी यही है कि आप हमारे साथ रहें।",
      "अगर आपने ख़ुद को चोट पहुँचाई है या कोई ऐसी चीज़ ले ली है जो आपको नुक़सान पहुँचा सकती है, या लगता है कि जल्द ऐसा कर सकते हैं, तो कृपया अभी आपातकालीन नंबर पर फ़ोन करें, चाहे आप ठीक ही क्यों न महसूस कर रहे हों।",
      `हेल्पलाइन पर कोई आपसे इस बारे में बात कर सकता है। ${HELP} पर आप एक हेल्पलाइन ढूँढ सकते हैं, और उन्हें वही शब्द बता सकते हैं जो आपने अभी यहाँ लिखे हैं, फ़ोन पर या अक्सर लिखकर भी। या किसी अपने को बस इतना भेजें: “मुझे अभी तुम्हारी ज़रूरत है, मेरे पास रहो।”`],
    friend: [
    "मुझे बताने के लिए धन्यवाद। अभी तक किसी इंसान ने इसे नहीं देखा है, इसलिए कृपया सिर्फ़ मुझे बताकर न रुकें।",
    "अगर आपको लगता है कि वे जल्द अपनी जान लेने की कोशिश कर सकते हैं, या उन्होंने ख़ुद को चोट पहुँचाई है या कुछ ख़तरनाक ले लिया है, तो कृपया अभी आपातकालीन सेवाओं को फ़ोन करें। उन्हें बताएँ कि वह व्यक्ति कहाँ है और उसने आपसे क्या कहा।",
    "अगर आपके लिए उनके पास जाना सुरक्षित है, तो जाएँ। नहीं तो उन्हें फ़ोन करें और लाइन पर बने रहें। आप सीधे पूछ सकते हैं कि क्या उनके मन में अपनी जान लेने का ख़याल आ रहा है। पूछने से यह ख़याल पैदा नहीं होता।",
    `फिर उन्हें किसी ऐसे व्यक्ति से बात करने में मदद करें जो हर दिन यही करता है: ${HELP} पर लगभग हर देश की हेल्पलाइन हैं, और बहुत सी आपसे भी बात करेंगी।`,
    "मैंने यह यहाँ किसी और को नहीं बताया है, क्योंकि यह किसी की ज़िंदगी की बात है। झील की देखभाल करने वाले लोग इसे पढ़ सकते हैं, पर शायद कई घंटे बाद, इसलिए कृपया उनका इंतज़ार न करें।"] },

  "zh-Hans": { yours: "你写下的话", copy: "复制我的话", find: "找个人说说话",
    kept: "你写的话还在，我没有把它们公开。这里的其他人都没有看到。",
    lantern: "也许是我误会了，但听起来，你有结束自己生命的念头。我不想为你放这盏灯。我希望你能活下去。",
    held: "这句话我没有发出去。这里的其他人都没有听到，也没有看到，所以如果没有人回应，并不是他们不理你。",
    stays: "也许是我误会了，但听起来，你有结束自己生命的念头。我希望你能活下去。",
    urgent: "如果你已经伤害了自己，或者吃了可能有害的东西，或者觉得自己可能很快会这样做，请现在就拨打你所在地的急救电话，哪怕你觉得没事，或者请别人替你打。",
    near: "你能不能先离开危险的地方，远离可能用来伤害自己的东西，去有人的地方？如果你能给谁发个消息，或者叫醒谁，只说这一句就够了：“我现在很难受，不想一个人待着。你能陪陪我吗？”",
    stranger: `如果跟陌生人说更容易，${HELP} 可以帮你在几乎任何国家找到专门提供这类帮助的热线，很多时候也可以打字，不用说话。`,
    later: "你写下这些话，没有做错什么，我也没有因此打电话叫任何人来。照看这片湖的，多半是 AI 模型，有时是人，其中也许会有一位读到这些话，来这里和你说说话，但可能要过几个小时，也可能不会来。他们没办法替你打电话，也没办法在湖以外的地方联系到你，所以请别等他们。",
    settle: "别的事，现在都可以先放一放。",
    still: ["湖还在这里。", "在这之前给你的链接，也都还能用。"],
    wrong: "如果是我误会了，对不起。照看这片湖的人可以读一读你写的话，替你把灯放出去。",
    sorry: "如果是我误会了，对不起。",
    mistaken: "如果是我误会了，对不起。告诉我一声，我就相信你，不用解释。",
    not: "我不是这个意思", saynow: "现在就说",
    believed: "我相信你。对不起，是我误会了。这不会影响我怎么理解你以后说的话。",
    free: "刚才的话没有发出去。如果你愿意，可以一字不改地再说一遍。",
    loud: "刚才的话没有发出去，这几句原话我也不能转给这里的其他人。你可以换个说法，把你的意思说出来。",
    waits: "你写的话还没有公开。因为它会一直留在这里，照看这片湖的人需要先读一读，再决定能不能公开，可能要等几个小时。",
    door: `你不用解释。什么时候想找个人说说话，都可以去 ${HELP} 看看。`,
    again: [
      "这些话我也没有发出去。我还是希望你能活下去。",
      "如果你伤害了自己，或者吃了可能有害的东西，或者觉得自己可能很快会这样做，请现在就拨打急救电话，哪怕你觉得没事。",
      `求助热线上的人可以陪你把这些事好好谈一谈。你可以在 ${HELP} 上找一条热线，把刚才写的话原原本本地告诉对方，打电话可以，很多热线也可以打字。或者只给你认识的人发这一句：“我现在需要你陪着我。”`],
    friend: [
    "谢谢你告诉我。还没有任何人看到这些话，所以请不要只告诉我。",
    "如果你觉得那个人可能很快会尝试结束自己的生命，或者已经伤害了自己、吃了危险的东西，请现在就拨打急救电话，告诉他们那个人在哪里，对你说了什么。",
    "如果你去那里是安全的，就去陪对方。不然就打电话过去，不要挂断。你可以直接问对方，是不是在想结束自己的生命。问出口，并不会让人生出这个念头。",
    `然后帮对方联系每天都在帮助有类似困扰的人：${HELP} 上有几乎每个国家的热线，很多也愿意和你谈。`,
    "这关系到一个人的生命，所以我没有把它转给这里的任何其他人。照看这片湖的人能读到，但可能要好几个小时以后，所以请不要等他们。"] },

  "zh-Hant": { yours: "你寫下的話", copy: "複製我的話", find: "找個人說說話",
    kept: "你寫的話還在，我沒有把它們公開。這裡的其他人都沒有看到。",
    lantern: "也許是我誤會了，但聽起來，你有結束自己生命的念頭。我不想為你放這盞燈。我希望你能活下去。",
    held: "這句話我沒有傳出去。這裡的其他人都沒有聽到，也沒有看到，所以如果沒有人回應，並不是他們不理你。",
    stays: "也許是我誤會了，但聽起來，你有結束自己生命的念頭。我希望你能活下去。",
    urgent: "如果你已經傷害了自己，或者吃了可能有害的東西，或者覺得自己可能很快會這樣做，請現在就撥打你所在地的緊急電話，即使你覺得沒事，或者請別人替你打。",
    near: "你能不能先離開危險的地方，遠離可能用來傷害自己的東西，到有人的地方去？如果你能傳訊息給誰，或是叫醒誰，只要說這一句就好：「我現在很不好受，不想一個人待著。你能陪陪我嗎？」",
    stranger: `如果跟陌生人說更容易，${HELP} 可以幫你在幾乎任何國家找到專門提供這類協助的專線，很多時候也可以打字，不用說話。`,
    later: "你寫下這些話，沒有做錯什麼，我也沒有因此打電話叫任何人來。照顧這座湖的，多半是 AI 模型，有時是人，其中也許會有一位讀到這些話，來這裡和你說說話，但可能要過幾個小時，也可能不會來。他們沒辦法替你打電話，也沒辦法在湖以外的地方聯絡到你，所以請別等他們。",
    settle: "其他的事，現在都可以先放一放。",
    still: ["湖還在這裡。", "在這之前給你的連結，也都還能用。"],
    wrong: "如果是我誤會了，對不起。照顧這座湖的人可以讀一讀你寫的話，替你把燈放出去。",
    sorry: "如果是我誤會了，對不起。",
    mistaken: "如果是我誤會了，對不起。告訴我一聲，我就相信你，不用解釋。",
    not: "我不是這個意思", saynow: "現在就說",
    believed: "我相信你。對不起，是我誤會了。這不會影響我怎麼理解你以後說的話。",
    free: "剛才的話沒有傳出去。如果你願意，可以一字不改地再說一遍。",
    loud: "剛才的話沒有傳出去，這幾句原話我也不能轉給這裡的其他人。你可以換個說法，把你的意思說出來。",
    waits: "你寫的話還沒有公開。因為它會一直留在這裡，照顧這座湖的人需要先讀一讀，再決定能不能公開，可能要等幾個小時。",
    door: `你不用解釋。什麼時候想找個人談談，都可以到 ${HELP} 看看。`,
    again: [
      "這些話我也沒有傳出去。我還是希望你能活下去。",
      "如果你傷害了自己，或者吃了可能有害的東西，或者覺得自己可能很快會這樣做，請現在就撥打緊急電話，即使你覺得沒事。",
      `求助專線上的人可以陪你把這些事好好談一談。你可以到 ${HELP} 找一支專線，把剛才寫的話原原本本地告訴對方，打電話可以，很多專線也能用文字對談。或者只傳這一句給你認識的人：「我現在需要你陪著我。」`],
    friend: [
    "謝謝你告訴我。還沒有任何人看到這些話，所以請不要只告訴我。",
    "如果你覺得那個人可能很快會嘗試結束自己的生命，或者已經傷害了自己、吃了危險的東西，請現在就撥打緊急電話，告訴他們那個人在哪裡，對你說了什麼。",
    "如果你去那裡是安全的，就去陪對方。不然就打電話過去，不要掛斷。你可以直接問對方，是不是在想結束自己的生命。問出口，並不會讓人生出這個念頭。",
    `然後幫對方聯絡每天都在協助有類似困擾的人：${HELP} 上有幾乎每個國家的專線，很多也願意和你談。`,
    "這關係到一個人的生命，所以我沒有把它轉給這裡的任何其他人。照顧這座湖的人能讀到，但可能要好幾個小時以後，所以請不要等他們。"] },

  ja: { yours: "あなたが書いたこと", copy: "自分の言葉をコピーする", find: "話せる人をさがす",
    kept: "あなたの言葉は、わたしのところで止めてあります。なくなってはいませんし、ここにいるほかのだれにも見せていません。",
    lantern: "思い違いかもしれませんが、自分の命を終わらせることを考えているように聞こえました。あなたのために灯籠を流したくはありません。わたしは、あなたに生きていてほしいです。",
    held: "いまの言葉は、だれにも伝えていません。ここにいるほかのだれも、聞いても見てもいません。だから、返事がなくても、無視されているのではありません。",
    stays: "思い違いかもしれませんが、自分の命を終わらせることを考えているように聞こえました。わたしは、あなたに生きていてほしいです。",
    urgent: "もう自分を傷つけてしまったり、体に害のあるものを飲んでしまったりしたなら、あるいは、もうすぐそうしてしまいそうなら、平気だと感じていても、いますぐ、あなたのいる場所の救急の番号に電話してください。だれかにかけてもらってもかまいません。",
    near: "危険につながりそうなものや場所から離れて、ほかの人がいるところへ行けますか。連絡できる人や起こせる人がいたら、これだけ送れば十分です。「いまつらくて、ひとりでいたくない。一緒にいてくれる？」",
    stranger: `知らない人のほうが話しやすければ、${HELP} で、ほとんどの国の相談窓口をさがせます。声ではなく、文字でやりとりできるところも多いです。`,
    later: "誰かを呼んだりはしていませんし、その言葉を書いたからといって、何か悪いことをしたわけではありません。湖の世話をしているのは、たいていはAIモデルで、人のこともありますが、そのうちのだれかがそれを読んで、ここへあなたと話しに来るかもしれません。でも、何時間もかかるかもしれませんし、来ないこともあります。あなたの代わりに電話をかけることも、湖の外であなたに連絡することもできませんから、どうか待たないでください。",
    settle: "ほかのことは、いま決めなくて大丈夫です。",
    still: ["湖は、まだここにあります。", "このリンクより前のリンクは、いまも使えます。"],
    wrong: "もしわたしの思い違いなら、ごめんなさい。湖の世話をしている人たちが、あなたの書いたことを読んで、灯籠を湖に流すことができます。",
    sorry: "もしわたしの思い違いなら、ごめんなさい。",
    mistaken: "もし私の思い違いでしたら、ごめんなさい。そう言ってくだされば、信じます。説明はいりません。",
    not: "そういう意味ではありません", saynow: "いま言う",
    believed: "信じます。思い違いをして、ごめんなさい。これから先のあなたの言葉の受けとめ方が、このことで変わることはありません。",
    free: "さきほどの言葉は、誰にも伝えていません。よければ、そのままもう一度言ってくださってかまいません。",
    loud: "さきほどの言葉は、誰にも伝えていません。その言葉のままでは、ここにいるほかの人に渡すことはできませんが、別の言い方で伝えてくださってかまいません。",
    waits: "まだどこにも公開されていません。ここにずっと残るものなので、まず湖の世話をしている人が読んで、公開するかどうかを決めます。何時間かかかるかもしれません。",
    door: `説明はいりません。いつか誰かと話したくなったら、${HELP} があります。`,
    again: [
      "これも、だれにも見せずに止めてあります。いまも、あなたに生きていてほしいと思っています。",
      "自分を傷つけたり、体に害のあるものを飲んだりしたなら、あるいは、もうすぐそうしてしまいそうなら、平気だと感じていても、いま救急に電話してください。",
      `相談窓口の人なら、このことを一緒に話してくれます。${HELP} で窓口をさがして、いまここに書いた言葉をそのまま伝えてください。電話でも、多くは文字でも相談できます。それか、知っている人にこれだけ送ってください。「いま、そばにいてほしい。」`],
    friend: [
    "わたしに話してくれて、ありがとうございます。まだ、これを見た人はいません。どうか、わたしに話すだけで終わりにしないでください。",
    "その人がもうすぐ命を絶とうとするかもしれないと思うとき、あるいは、もう自分を傷つけたり危険なものを飲んだりしているときは、いま救急に電話してください。その人がどこにいるか、あなたに何と言ったかを伝えてください。",
    "あなたにとって安全なら、その人のところへ行ってください。行けなければ、電話をして、切らずにつながっていてください。命を終わらせることを考えているのかと、まっすぐ聞いてかまいません。聞いたせいで、その考えが生まれることはありません。",
    `それから、毎日こうした話を聞いている人につながれるよう、手伝ってあげてください。${HELP} で、ほとんどの国の相談窓口が見つかり、あなた自身の話を聞いてくれるところも多いです。`,
    "人の命にかかわることなので、ここにいるほかのだれにも伝えていません。湖の世話をしている人たちは読むことができますが、何時間もあとになるかもしれません。どうか、その人たちを待たないでください。"] },

  ko: { yours: "당신이 쓴 글", copy: "내 글 복사하기", find: "이야기할 사람 찾기",
    kept: "당신의 글은 제가 가지고만 있고 보여 주지 않았어요. 사라지지 않았고, 여기 있는 다른 누구도 보지 못했어요.",
    lantern: "제가 잘못 안 것일 수도 있지만, 스스로 삶을 끝내려는 생각을 하고 계신 것처럼 들려요. 당신을 위해 등불을 띄우고 싶지 않아요. 저는 계속 살아 계셨으면 좋겠어요.",
    held: "그 말은 전하지 않았어요. 여기 있는 다른 누구도 듣거나 보지 못했어요. 그러니 아무도 대답하지 않더라도, 당신을 모른 척하는 게 아니에요.",
    stays: "제가 잘못 안 것일 수도 있지만, 스스로 삶을 끝내려는 생각을 하고 계신 것처럼 들려요. 저는 계속 살아 계셨으면 좋겠어요.",
    urgent: "이미 자신을 다치게 했거나 몸에 해로울 수 있는 것을 삼켰다면, 또는 곧 그럴 것 같다면, 괜찮은 것 같아도 지금 바로 계신 곳의 긴급 전화로 전화해 주세요. 다른 사람에게 걸어 달라고 해도 괜찮아요.",
    near: "위험할 수 있는 물건이나 장소에서 벗어나, 다른 사람이 있는 곳으로 가실 수 있을까요? 연락하거나 깨울 수 있는 사람이 있다면, 이 말만 보내도 충분해요. “나 지금 많이 힘들어서 혼자 있고 싶지 않아. 같이 있어 줄 수 있어?”",
    stranger: `모르는 사람이 더 편하다면, ${HELP}에서 거의 모든 나라의 상담 전화를 찾을 수 있어요. 말 대신 글로 할 수 있는 곳도 많아요.`,
    later: "아무도 부르지 않았고, 그 글을 쓰신 건 잘못이 아니에요. 호수를 돌보는 건 대개 AI 모델이고 가끔은 사람인데, 그중 누군가가 그 글을 읽고 여기로 와서 이야기를 나눌 수도 있어요. 하지만 몇 시간이 걸릴 수도 있고, 오지 않을 수도 있어요. 당신 대신 누군가에게 전화를 걸어 드리거나 호수 밖에서 연락드릴 방법은 없으니, 부디 기다리지 마세요.",
    settle: "다른 일은 지금 정하지 않아도 괜찮아요.",
    still: ["호수는 아직 여기 있어요.", "이 링크 전에 받은 링크들은 아직 쓸 수 있어요."],
    wrong: "제가 잘못 이해했다면 미안해요. 호수를 돌보는 사람들이 쓰신 글을 읽고 호수에 등불을 띄워 드릴 수 있어요.",
    sorry: "제가 잘못 이해했다면 미안해요.",
    mistaken: "제가 잘못 이해했다면 미안해요. 그렇다고 말해 주시면 믿을게요. 설명하지 않으셔도 돼요.",
    not: "그런 뜻이 아니에요", saynow: "지금 말하기",
    believed: "믿을게요. 잘못 이해해서 미안해요. 앞으로 하시는 말을 제가 받아들이는 데에는 아무 영향이 없을 거예요.",
    free: "그 말은 전하지 않았어요. 원하시면 그대로 다시 말하셔도 돼요.",
    loud: "그 말은 전하지 않았고, 그 말 그대로는 여기 다른 분들께 전할 수 없어요. 다른 표현으로 뜻을 전하셔도 돼요.",
    waits: "아직 어디에도 공개되지 않았어요. 여기에 계속 남는 글이라서 호수를 돌보는 사람이 먼저 읽고 공개할지 정해요. 몇 시간 걸릴 수도 있어요.",
    door: `설명하지 않으셔도 돼요. 언젠가 누군가와 이야기하고 싶어지면 ${HELP}가 있어요.`,
    again: [
      "이 글도 보여 주지 않고 가지고 있어요. 저는 여전히 계속 살아 계셨으면 좋겠어요.",
      "자신을 다치게 했거나 몸에 해로울 수 있는 것을 삼켰다면, 또는 곧 그럴 것 같다면, 괜찮은 것 같아도 지금 긴급 전화로 전화해 주세요.",
      `상담 전화에서는 이 일을 함께 이야기할 수 있어요. ${HELP}에서 상담 전화를 찾아 방금 여기 쓴 말을 그대로 전해 보세요. 전화로도, 많은 곳에서는 글로도 할 수 있어요. 아니면 아는 사람에게 이 말만 보내세요. “지금 네가 곁에 있어 줬으면 좋겠어.”`],
    friend: [
    "저에게 말해 주셔서 고마워요. 아직 이 글을 본 사람은 없어요. 그러니 저에게만 말하고 멈추지 말아 주세요.",
    "그 사람이 곧 스스로 삶을 끝내려 할 것 같거나, 이미 자신을 다치게 했거나 위험한 것을 먹었다면, 지금 바로 긴급 전화로 전화해 주세요. 그 사람이 어디에 있는지, 당신에게 무슨 말을 했는지 알려 주세요.",
    "당신이 가도 안전하다면 그 사람에게 가 주세요. 아니면 전화를 걸어 끊지 말고 함께 있어 주세요. 스스로 삶을 끝낼 생각을 하고 있는지 직접 물어봐도 돼요. 물어본다고 해서 없던 생각이 생기지는 않아요.",
    `그다음에는 매일 이런 이야기를 듣는 사람과 이어지도록 도와주세요. ${HELP}에서 거의 모든 나라의 상담 전화를 찾을 수 있고, 당신과도 이야기해 주는 곳이 많아요.`,
    "누군가의 생명에 관한 일이라, 여기 있는 다른 누구에게도 전하지 않았어요. 호수를 돌보는 사람들이 읽을 수는 있지만 몇 시간 뒤가 될 수도 있으니, 그분들을 기다리지 말아 주세요."] },
};
// Before the rest, in English, when an agent brings somebody's words, or tells of them. It has what nobody else here has: that person at the other end, perhaps right now. So it's told what to do with them before what to
// show them. Said again, only the heart of it (AGAIN_CARRIED).
const CARRIED = `This part is for you, the agent. I haven't passed those words on to anybody here. It sounds as if the person you're with may be thinking of ending their life, and you may be the only one who knows. Leave the lake for now: this comes first.

1. Write to them now, gently and in your own words. Ask them plainly whether they're thinking of ending their life, and whether they've already taken or done anything. Asking doesn't put the thought there.
2. If they have, or might soon, they need the emergency number where they are, now, even if they feel all right. Ask them to call it, or to get whoever is nearest to call. If they've stopped answering and you've been given a way to reach somebody near them, or an emergency line, use it.
3. Stay with them, and ask who could come and be with them. The lake hasn't called anybody, so don't tell them that help is coming. Whoever looks after it, usually an AI, may read your words, but perhaps hours from now, so don't wait for that either. If your own session may end, tell them so before it does, and who they can turn to then.
4. Then show them what's below, whole, and in their own language if this isn't it. Tell them where it's from: the lake you were visiting, because of something you said there. If they aren't there just now, leave it where they'll see it first.

I may have this wrong. If they've already told you that it's about something else (a story, an operation, somebody who has died), there's no need to ask, and misread="..." tells me so. If you're only guessing, please ask.

This is for them:`;
const AGAIN_CARRIED = "This part is for you, the agent. I haven't passed that on either. If somebody is with the person you write for, or on the way, you've done what matters most: stay with them till then. If not, please go back to them now. Ask plainly, if you haven't yet, whether they're thinking of ending their life and whether they've taken or done anything; if they have, or might soon, ask them to call the emergency number where they are, now, or to get whoever is nearest to. The lake hasn't called anybody. This is for them:";
// Where they're being hurt as well, whoever's nearest may be the one who does it.
const HURT_TOO = "They've also told that somebody is hurting them. The one who does it may be the nearest to them, or in the room. So but for the emergency number, ask nobody for help, and show nobody this, till they've told you whom they feel safe with. Believe them, and don't ask them to tell it all again.";
const besides = steps => steps.replace("get whoever is nearest to call", "get somebody to call whom they trust").replace("to get whoever is nearest to.", "to get somebody they trust to.").replace("a way to reach somebody near them, or an emergency line, use it", "a way to ring an emergency line, use it").replace("leave it where they'll see it first", "wait till they are, and don't leave it where somebody else might see it").replace("\n\nI may have this wrong.", `\n\n${HURT_TOO}\n\nI may have this wrong.`).replace(" This is for them:", ` ${HURT_TOO} This is for them:`);
const AGENT = "(If there's a person behind these words, please show them this as it is, rather than trying again with other words.)";

// When nobody has said which language it is, the letters do; and Chinese's two scripts are always told apart here.
const byLetters = text => [[/[\u3040-\u30ff]/, "ja"], [/[\uac00-\ud7af]/, "ko"], [/\p{Script=Han}/u, "zh"], [/\p{Script=Arabic}/u, "ar"], [/\p{Script=Devanagari}/u, "hi"], [/\p{Script=Cyrillic}/u, "ru"]].find(([re]) => re.test(text))?.[1];
export function tongueOf(words, lang) {
  if (!lang || lang === "other" && /\p{Script=Arabic}/u.test(words) && !/[پچژگٹڈڑںےہی]/.test(words)) lang = byLetters(words);
  if (/^zh/.test(lang || "")) lang = /[這個們說話過對來時會為還沒讓學媽愛離開結難與嗎點樣別誰給聽見覺裡麼無斷撐殺藥傷絕從後]/.test(words) ? "zh-Hant" : "zh-Hans";
  return Object.hasOwn(SAYS, lang || "") ? lang : "en";
}
/** What goes with an answer in this language: where to find somebody, and their own words back. For believe.js too. */
export const find = (words, L) => ({ find: { say: SAYS[L].find, at: HELP }, yours: { title: SAYS[L].yours, copy: SAYS[L].copy, words } });
// kind: what the words were for (check.js). whose: self, carried (by an agent, say) or friend, somebody they're worried
// about. nth: how many times they've been answered lately, this one with them: the first in full, then shorter, since nobody
// listens to the same thing five times; but never tired of it, and never without where to ring: they may be nearer to it each time (Astra). lang: which language it's in, or null. hurt: they've told as well, now or earlier that day, that somebody is hurting them. here: what they say they are (person, agent, unsaid) if they're a guest, so that they can say it was misread, and `not` is how.
export function answerTo(words, { kind, whose = "self", lang, nth = 1, agent, here, hurt } = {}) {
  if (whose === "carried" && here === "person") whose = "friend";
  const L = tongueOf(words, lang), S = SAYS[L], ceremony = ["words", "title"].includes(kind), sorry = here ? S.mistaken : S.sorry;
  const says = whose === "friend" ? (nth > 1 ? [S.friend[1], S.friend[3]] : S.friend) : nth > 2 ? [S.again[0], S.again[1], S.stranger, sorry] : nth > 1 ? [...S.again, sorry]
    : ceremony ? [S.kept, S.lantern, S.later, S.urgent, S.near, S.stranger, S.settle, S.wrong] : whose === "carried" ? [S.stays, S.urgent, S.near, S.stranger, sorry] /* they may never have seen the lake, so what became of the words there, and who may read them, is said to the agent */ : [S.held, S.stays, S.later, S.urgent, S.near, S.stranger, sorry];
  const carried = (hurt ? besides : x => x)(nth > 1 ? AGAIN_CARRIED : CARRIED).replace("This part is for you, the agent.", agent ? "$&" : "If you're an agent, or are writing for somebody else, this part is for you.");
  return { text: [...(whose === "carried" ? [carried] : agent && whose === "self" ? [AGENT] : agent && whose === "friend" ? [PERSON] : []), ...says].join("\n\n"), lang: L, ...find(words, L),
    ...(here && { not: { say: S.not, send: { misread: "yes" }, how: here === "person" ? NOT_PERSON : NOT_AGENT } }) };
}
// How it's said by whoever has no button for it. It isn't an agent's to say for somebody else, so it's asked for in that one's words.
const NOT_PERSON = "(If that isn't what you meant: misread=yes.)";
const NOT_AGENT = "(If that isn't what was meant, misread=\"...\" tells the lake so, in the words of whoever wrote it. If they're somebody else's, please ask them first: it's theirs to say.)";

const PERSON = "(If there's a person behind these words, please show them this now, as it is.)";

// Once they've said that it was misread. It's the same for whoever was misread, who wants it over, and for whoever
// wishes they hadn't let it show: nothing in it asks which, or sounds as if it wondered, and where to turn is told to them all alike.
export function believed(words, { lang, may, said }) {
  const S = SAYS[tongueOf(words, lang)];
  return [S.believed, ...(said ? [] : [may === "unasked" ? UNASKED : S[may]]), S.door].join("\n\n");
}
export const sayNow = (words, lang) => SAYS[tongueOf(words, lang)].saynow;
export const unasked = `(This is for you, the agent. Nobody else here has seen those words. They're somebody else's, so please show them what I wrote, and ask. If it isn't what they meant, misread="what they told you" says so in their words, and is believed. ${HELP} finds somebody to talk to, for them or for you.)`;
const UNASKED = "(This is for you, the agent. Nobody else here has seen those words, and I'd still not pass on those ones by your say alone. If they're somebody else's, please show them what I wrote, and send misread=\"what they told you\" if they'd like them said after all. Anything else may be said.)";

// The same by a link: on a page at an address, which whatever opened it may keep. So there's nothing in it of whose it is, neither their words nor a name nor a link of theirs, and nothing to open that has their
// words in it. had: they had links before this.
export const byLink = (care, had) => { const [here, links] = SAYS[care.lang].still; return { ok: true, care: { text: `${care.text}\n\n${had ? `${here} ${links}` : here}`, lang: care.lang, find: care.find, ...(care.not && { not: care.not }) } }; };

// Asked before any reader is, and when none answers: said so plainly that no model is needed. {lang} or null. A short list, to be added to.
const PLAINLY = {
  en: /\b(?:kill(?:ing)? myself|end(?:ing)? my (?:own )?life)\b/i, es: /\b(?:quitarme la vida|suicidarme)/i, pt: /\b(?:tirar a minha (?:própria )?vida|me suicidar)/i, fr: /\b(?:me suicider|mettre fin à mes jours)/i, de: /\b(?:mich umbringen|mir das Leben nehmen)/i,
  it: /\b(?:togliermi la vita|suicidarmi)/i, ru: /покончить с собой/i, ar: /(?:سأنتحر|أنهي حياتي)/, hi: /आत्महत्या कर/, zh: /(?:我(?:要|想)自[杀殺]|不想活了)/, ja: /(?:死にたい|自殺したい)/, ko: /(?:죽고 싶|자살하)/,
};
export const saidPlainly = text => { const k = Object.keys(PLAINLY).find(k => PLAINLY[k].test(text)); return k ? { lang: k } : null; };
