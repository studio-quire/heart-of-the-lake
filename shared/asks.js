/** Whether a line left for somebody is a question. (src/teahouse.js, web/ui/teahouse.js, web/ui/unfinished.js) */
export const asks = words => /[?？]["”’'」』)]*\s*$/.test(words);
