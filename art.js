const { lch, rgb } = await import(`./look.js${new URL(import.meta.url).search}`);
// Which picture, which binding and how wide: everything the shelves need to know about a name.
export const POST = 14, CARD = 32;
export const PROPS = [['cat', 62], ['plant', 66], ['lamp', 68], ['globe', 74], ['bush', 78], ['radio', 84], ['pile', 90]];
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; return h >>> 0; };

// ---------- bindings ----------
// top/end: where lettering may go, in dots from the top and from the bottom.
const BINDINGS = {
    leather: { top: 22, end: 26 }, label: { top: 12, end: 27 }, paper: { top: 14, end: 22 }, gilt: { top: 20, end: 21 },
    half: { top: 18, end: 18 }, plain: { top: 11, end: 18 }, folk: { top: 11, end: 30 }, set: { top: 16, end: 20 },
};
const KINDS = Object.keys(BINDINGS);

/** Shape of a book. A series shares its binding and height, like a real set. */
export function shape(name, series) {
    let len = 0;
    for (const c of name.normalize('NFC')) len += /[\u1100-\uffff]/.test(c) ? 1.17 : c === ' ' ? .42 : .64; // in ems of the dot font, set upright
    const s = hash(series || name), own = hash(name), kind = KINDS[s % KINDS.length], b = BINDINGS[kind];
    let h = 74 + (s >>> 5) % 13;
    const room = () => (h - b.top - b.end) * 2 / 12.2;
    while (h < 88 && len > room()) h++;
    const thick = len > room();
    return { kind, w: thick ? 22 + (own >>> 3) % 2 : 16 + (own >>> 3) % 4, h, seed: own, top: b.top * 2, end: b.end * 2 };
}

const mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
/** Seven tones of one colour. The fifth is the colour itself; the others only change its light. */
const tones = c => {
    const [l, k, h] = lch(c), low = Math.min(1, .55 + l);
    const at = (d, t) => rgb(Math.max(.06, Math.min(.985, l + d)), k * t, h);
    return [at(-.26 * low, .8), at(-.17 * low, .95), at(-.095 * low, 1.05), at(-.04, 1.04), c, at(.055, .95), at(.12, .72)];
};

/** Paints a spine dot by dot. ink: {cloth, label, foil} as [r,g,b]. bare: only light and shade, for a photo underneath. */
export function paintSpine(canvas, { kind, w, h, seed }, ink, bare = false) {
    canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const cloth = tones(ink.cloth), label = tones(ink.label), foil = tones(ink.foil), bright = tones(ink.foilOn), paper = tones(ink.paper);
    const [cl, ck, ch] = lch(ink.cloth), dark = tones(rgb(Math.max(.2, cl - (cl > .6 ? .2 : .1)), Math.min(.16, ck * 1.15), ch));
    const tone = new Int8Array(w * h), mat = new Array(w * h).fill(cloth);
    // A rounded back, lit from the upper left. Clean steps, no chequered noise.
    const curve = x => { const u = x / (w - 1); return u < .07 ? 1 : u < .15 ? 3 : u < .22 ? 5 : u < .34 ? 6 : u < .46 ? 5 : u < .68 ? 4 : u < .82 ? 3 : u < .94 ? 2 : 1; };
    const soft = [0, 1, 2, 3, 4, 4, 5]; // cloth and leather shine less than foil
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) tone[y * w + x] = soft[curve(x)];
    let r = seed || 1;
    const rnd = n => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) % n; };
    const each = (y0, y1, f, x0 = 1, x1 = w - 2) => { for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = x0; x <= x1; x++) f(x, y, y * w + x); };
    const fill = (y0, y1, m, x0, x1, dt = 0) => each(y0, y1, (x, y, i) => { mat[i] = m; tone[i] = soft[curve(x)] + dt; }, x0, x1);
    const gold = (x, y) => { if (x > 0 && x < w - 1 && y > 0 && y < h - 1) { const i = y * w + x; mat[i] = mat[i] === label || mat[i] === dark ? bright : foil; tone[i] = Math.max(2, curve(x)); } };
    const line = (y, x0 = 1, x1 = w - 2) => { for (let x = x0; x <= x1; x++) gold(x, y); };
    const shift = (y, k, x0 = 1, x1 = w - 2) => each(y, y, (x, _, i) => { tone[i] += k; }, x0, x1);
    // A cord under the leather: light above, shade below.
    const rib = y => { shift(y - 1, -1); shift(y, 1); shift(y + 1, 0); shift(y + 2, -1); shift(y + 3, -2); };
    const cx = (w - 1) / 2, L = Math.floor(cx), R = Math.ceil(cx);
    const both = (dx, y) => { gold(L - dx, y); gold(R + dx, y); };
    const ornament = (y, n) => { // small tools a binder would press in gold
        const T = [
            [[0, 0], [1, 1], [2, 2], [1, 3], [0, 4], [0, 2]], [[0, 0], [0, 1], [2, 1], [1, 2], [3, 2], [0, 3], [2, 3], [0, 4]],
            [[2, 0], [3, 1], [1, 1], [0, 2], [3, 2], [1, 3], [3, 3], [2, 4]], [[0, 0], [1, 1], [0, 2], [2, 2], [3, 2], [1, 3], [0, 4]],
        ][n % 4];
        for (const [x, dy] of T) both(x, y + dy);
    };
    const n = (seed >>> 7) % 4, B = h - 1;

    if (kind === 'leather') {
        for (const y of [8, 15, B - 19, B - 11]) rib(y);
        fill(18, B - 22, label); shift(18, -2); shift(19, 1); shift(B - 22, -1); line(20, 2, w - 3); line(B - 24, 2, w - 3);
        line(3); line(5); ornament(B - 16 + 1, n); line(B - 6); line(B - 4);
    } else if (kind === 'label') {
        const a = 10, b = B - 25;
        fill(a - 1, b + 1, dark, 2, w - 3); fill(a, b, paper, 3, w - 3 - 1);
        each(a, b, (x, y, i) => { tone[i] = Math.min(5, tone[i] + 1); }, 3, w - 4);
        fill(3, 6, label); ornament(B - 18, n); line(B - 8); line(B - 6);
    } else if (kind === 'paper') {
        fill(1, 9, label); shift(10, -1); fill(B - 16, B - 1, label); shift(B - 17, 1);
        const ring = [[0, 0], [1, 0], [2, 1], [3, 2], [3, 3], [2, 4], [1, 5], [0, 5]];
        for (const [x, y] of ring) both(x, B - 11 + y);
        each(1, 1, (x, y, i) => { tone[i]++; });
    } else if (kind === 'gilt') {
        for (const [y0, y1] of [[4, 12], [15, B - 16], [B - 13, B - 4]]) { line(y0, 2, w - 3); line(y1, 2, w - 3); for (let y = y0; y <= y1; y++) { gold(2, y); gold(w - 3, y); } }
        ornament(6, n); ornament(B - 11, n + 1);
        for (const [x, y] of [[4, 17], [5, 17], [4, 18]]) { gold(x, y); gold(w - 1 - x, y); gold(x, B - 18 - (y - 17)); gold(w - 1 - x, B - 18 - (y - 17)); }
    } else if (kind === 'half') {
        fill(1, 14, label); fill(B - 14, B - 1, label); line(15); line(B - 15); shift(16, -1); shift(B - 13, -1);
        rib(5); rib(B - 9); ornament(9, n);
        each(17, B - 16, (x, y, i) => { if (y % 4 === 0 && x > 2 && x < w - 3) tone[i]--; });
    } else if (kind === 'plain') {
        fill(3, 6, label); line(2); line(7); line(B - 13); both(0, B - 9); both(1, B - 8); both(0, B - 7); line(B - 4); line(B - 3);
    } else if (kind === 'folk') {
        // A woven pattern on the lower part, as on hand-bound notebooks.
        fill(B - 27, B - 1, label); line(B - 28); shift(B - 26, -1);
        each(B - 25, B - 3, (x, y, i) => { const k = (Math.abs(((x - L + 60) % 6) - 3) + (y - B + 60) % 6) % 6; if (k === 0 || k === 5 && y % 6 === 0) { mat[i] = bright; tone[i] = Math.max(2, curve(x) - 1); } });
        line(4); line(6);
    } else { // set: a numbered edition look, with a coloured band
        fill(6, 13, label); line(5); line(14); fill(B - 17, B - 6, label); line(B - 18); line(B - 5); ornament(B - 14, n); ornament(7, n + 2);
    }

    // Head and tail, hinges, and a little wear where hands have pulled it out.
    shift(1, 1); shift(2, -1); shift(B - 1, -1); shift(B - 2, -1);
    for (let k = 0; k < 3; k++) { const x = 3 + rnd(w - 7); tone[w + x] = 6; if (rnd(2)) tone[w + x + 1] = 6; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, o = i * 4, edge = x === 0 || x === w - 1 || y === 0 || y === h - 1;
        const corner = (x < 2 || x > w - 3) && y === 0 || (x === 0 || x === w - 1) && y === 1;
        const t = Math.max(0, Math.min(6, tone[i]));
        if (corner) continue;
        if (bare && !edge) {
            if ((mat[i] === foil || mat[i] === bright) && kind !== 'folk') { [d[o], d[o + 1], d[o + 2]] = mat[i][t]; d[o + 3] = 255; continue; }
            const a = [170, 120, 70, 24, 0, 30, 70][t], v = t > 4 ? 255 : 10;
            d[o] = v; d[o + 1] = v; d[o + 2] = v; d[o + 3] = a; continue;
        }
        const c = edge ? mix(cloth[0], [12, 5, 12], .55) : mat[i][t];
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
}
/** Which surface the title is printed on. */
export const surface = kind => kind === 'leather' ? 'label' : kind === 'label' ? 'paper' : 'cloth';
