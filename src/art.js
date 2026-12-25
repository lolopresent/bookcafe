// The shape of a book and the things that stand between books.
export const POST = 14, CARD = 32;
export const PROPS = [['cat', 62], ['plant', 66], ['lamp', 68], ['globe', 74], ['bush', 78], ['radio', 84], ['pile', 90]];
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; return h >>> 0; };

/** Three quiet bindings: a coloured head, a coloured foot, or two lines. A series shares one, and its height. */
export function shape(name, series) {
    let len = 0;
    for (const c of name.normalize('NFC')) len += /[\u1100-\uffff]/.test(c) ? 1.17 : c === ' ' ? .42 : .64; // in ems of the dot font, set upright
    const s = hash(series || name), kind = ['head', 'foot', 'lines'][s % 3];
    let h = 148 + ((s >>> 5) % 4) * 8;
    const room = () => (h - 48) / 13.2;
    while (h < 176 && len > room()) h += 4;
    return { kind, h, w: len > room() ? 46 : 34 + (s >>> 9) % 2 * 2 };
}
