import { lch, rgb } from './look.js';

// The shape of a book and the things that stand between books.
export const POST = 14, CARD = 34;
export const PROPS = [['cat', 62], ['plant', 66], ['lamp', 68], ['globe', 74], ['bush', 78], ['radio', 84], ['pile', 90]];
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; return h >>> 0; };

/** Three quiet bindings: a coloured head, a coloured foot, or two lines. A series shares one, and its height. Sizes in dots. */
export function shape(name, series) {
    let len = 0;
    for (const c of name.normalize('NFC')) len += /[\u1100-\uffff]/.test(c) ? 1.17 : c === ' ' ? .42 : .64; // in ems of the dot font, set upright
    const s = hash(series || name), kind = ['head', 'foot', 'lines'][s % 3];
    let h = 74 + ((s >>> 5) % 4) * 4;
    const room = () => (h * 2 - 48) / 13.2;
    while (h < 88 && len > room()) h += 2;
    return { kind, h, w: len > room() ? 23 : 17 + (s >>> 9) % 2 };
}

/** Outline, deep shade, shade, the colour itself, light, glint: one hue, only lighter or darker. */
const tones = c => {
    const [l, k, h] = lch(c), s = .5 + l * .6;
    const at = (d, t) => rgb(Math.max(.09, Math.min(.985, l + d)), k * t, h);
    return [rgb(Math.max(.1, l * .42), Math.min(.09, k), h), at(-.16 * s, 1), at(-.085 * s, 1.05), c, at(.06, .95), at(.13, .75)];
};

const css = c => `rgb(${c.join()})`;
/** The tones as CSS variables. The dots themselves are laid out in panel.css, which is much lighter than a picture per book. */
export function tonesCss(ink) {
    return tones(ink.cloth).map((c, i) => `--c${i}:${css(c)};`).join('') + tones(ink.label).map((c, i) => i && i < 5 ? `--a${i}:${css(c)};` : '').join('');
}
