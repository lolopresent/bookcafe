// The shape of a book and the things that stand between books.
export const POST = 14, CARD = 46;
export const PROPS = [['cat', 78], ['plant', 66], ['lamp', 68], ['globe', 74], ['bush', 78], ['radio', 84], ['pile', 90]];
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; return h >>> 0; };

/** Three quiet bindings: a coloured head, a coloured foot, or two lines. A series shares one, and its height. Sizes in dots. */
export function shape(name, series) {
    // How long each word is, in px, set in 14px letters from top to bottom.
    const size = w => { let n = 0; for (const c of w) n += c.length > 1 ? 18 : /[\ufe0f\u200d]/.test(c) ? 0 : /[\u1100-\uffff]/.test(c) ? 15.6 : /\d/.test(c) ? 13.6 : /[A-Za-z]/.test(c) ? 11.8 : 9; return n; };
    const list = name.normalize('NFC').split(/\s+/).filter(Boolean).map(size);
    const lines = room => { let n = 1, at = 0; for (const w of list) { if (at && at + 7.5 + w > room) { n++; at = 0; } at += (at ? 7.5 : 0) + w; while (at > room) { n++; at -= room; } } return n; };
    const s = hash(series || name), kind = ['head', 'foot', 'lines'][s % 3], edge = { head: 45, foot: 57, lines: 49 }[kind]; // what the bands leave free: see .spine b in book.css
    let h = 74 + ((s >>> 5) % 4) * 4, n = lines(h * 2 - edge);
    while (h < 90 && lines(h * 2 - edge) > 1) h += 2;
    n = lines(h * 2 - edge);
    return { kind, double: n === 2, over: n > 3, h, w: n === 1 ? 18 : n === 2 ? 27 : 33 };
}
