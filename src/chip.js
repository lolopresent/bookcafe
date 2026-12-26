// Look 1: game chips. Each looks file knows only how things are drawn; panel.js does everything else.
import css from './chip.css';

/** Everything on a cartridge that does not depend on the theme, as one see-through picture. What is outside the shape is painted in the colour of the page. */
const PIN = 7, plates = new Map();
function plate(w, H, page) {
    const key = `${w}|${H}|${page}|${devicePixelRatio}`;
    if (plates.has(key)) return plates.get(key);
    const k = Math.min(4, devicePixelRatio || 1), cv = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(H * k) }), g = cv.getContext('2d');
    g.scale(cv.width / w, cv.height / H);
    const D = a => `rgba(20,14,30,${a})`, W = a => `rgba(255,255,255,${a})`, box = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
    const B = H - PIN, CUT = 12, L = { x: 7, y: 17, w: w - 14, h: B - 17 - 14 };
    // shell: light from the upper left
    box(W(.32), 0, 0, 2.5, B); box(D(.14), w - 3, 0, 3, B); box(W(.5), 0, 0, w, 1.6); box(D(.2), 0, B - 2.5, w, 2.5);
    // grip
    const mid = w / 2 - 3;
    for (let y = 5; y < 15; y += 3.4) for (const [a, b] of [[7, mid - 14], [mid + 14, w - 15]]) { box(D(.3), a, y, b - a, 1.2); box(W(.4), a, y + 1.2, b - a, 1); }
    g.beginPath(); g.ellipse(mid, 10, 10.5, 4.4, 0, 0, 7); g.fillStyle = D(.24); g.fill(); g.strokeStyle = W(.5); g.lineWidth = .9; g.stroke();
    // screws and arrow
    for (const x of [8.5, w - 8.5]) { g.beginPath(); g.arc(x, B - 7.5, 3.2, 0, 7); g.fillStyle = D(.3); g.fill(); g.beginPath(); g.arc(x, B - 7.5, 2.2, 0, 7); g.fillStyle = W(.6); g.fill(); box(D(.5), x - 1.6, B - 8, 3.2, 1); }
    g.beginPath(); g.moveTo(w / 2 - 5, B - 10); g.lineTo(w / 2 + 5, B - 10); g.lineTo(w / 2, B - 5); g.fillStyle = D(.34); g.fill();
    // label: a recess around it and a band of light across it
    g.lineWidth = 1.6; g.strokeStyle = D(.26); g.beginPath(); g.roundRect(L.x - .4, L.y - .4, L.w + .8, L.h + .8, 3); g.stroke(); box(W(.45), L.x + 1, L.y + L.h + 1.2, L.w - 2, 1.2);
    g.save(); g.beginPath(); g.rect(L.x, L.y, L.w, L.h); g.clip(); g.fillStyle = W(.14);
    for (const [a, b] of [[.62, .84], [.9, .97]]) { g.beginPath(); g.moveTo(L.x + L.w * a, L.y); g.lineTo(L.x + L.w * b, L.y); g.lineTo(L.x + L.w * b - L.h * .45, L.y + L.h); g.lineTo(L.x + L.w * a - L.h * .45, L.y + L.h); g.fill(); }
    g.restore();
    // outside the shape: rounded and cut corners, side notches, the space beside the contacts
    g.fillStyle = page; g.beginPath(); g.rect(0, 0, w, B); g.moveTo(6, 0); g.lineTo(w - CUT, 0); g.lineTo(w, CUT); g.lineTo(w, B - 5); g.arcTo(w, B, w - 5, B, 5); g.lineTo(5, B); g.arcTo(0, B, 0, B - 5, 5); g.lineTo(0, 6); g.arcTo(0, 0, 6, 0, 6); g.closePath(); g.fill('evenodd');
    const n = B * .56; box(page, 0, n, 2, 12); box(page, w - 2, n, 2, 12); box(page, 0, B, w, PIN);
    // contacts: a whole number of them, evenly spaced
    const x0 = 13, len = w - 26, count = Math.floor((len - 3) / 6), step = (len - 3) / count;
    g.fillStyle = '#3b7a60'; g.beginPath(); g.roundRect(x0, B, len, PIN, [0, 0, 2, 2]); g.fill();
    for (let i = 0; i < count; i++) { const x = x0 + 1.5 + step * (i + .5) - 1.9; box('#e9ad35', x, B, 3.8, 5); box('#ffe07a', x, B, 1.6, 5); }
    box(D(.25), x0, B, len, 1.3);
    const url = `url(${cv.toDataURL()})`;
    plates.set(key, url);
    return url;
}
/** The colour around a name on a photo: the shell's own, nearly white under dark letters and nearly black under pale ones. */
const rim = ({ mid, ink }) => { const pale = ink[0] + ink[1] + ink[2] < 384; return mid.map(v => Math.round(pale ? 255 - (255 - v) * .16 : v * .2)).join(); };
export default ({ h, L }) => ({
    css: () => css,
    font: ['Theme Chip', './font/chip.woff2', '500 800'],
    words: { name: '테마 패키지', unit: '컬렉션', color: '칩 색', photo: '칩 사진', cover: '칩', back: '목록으로', adding: '올리는 중', colorHelp: '목록에서 보이는 칩의 색이에요.', photoHelp: '칩에 보이는 사진이에요.\n누르면 크게 보고, 다시 맞추거나 칩에 쓸 사진을 골라요.' },
    dye: d => `--c:rgb(${d.cloth.join()});--a:rgb(${d.label.join()});--m:rgb(${d.mid.join()});--i:rgb(${d.ink.join()});--o:rgb(${rim(d)});`,
    item({ t, tag }) {
        const art = h('span.art', {}, h('i.say', {}, h('i'), h('i')), h('b', {}, h('span', {}, t.name)), h('u')), chip = h('span.chip', {}, art);
        const mark = tag && h('em', {}, tag);
        return { el: h('button.rec', {}, chip, mark || null), art, chip, mark };
    },
    /** How much of a photo shows, 0 to 100. The colour of the chip lies only over the lines of the name; below them the photo is clear. */
    shows: 60,
    veil: v => ({ '--vo': +(1 - v / 100).toFixed(2) }),
    /** Below the name: the photo, or else a tiny chat in the real colours of the theme. */
    tint(b, dye, photo, look, shows = this.shows) {
        const s = photo ? null : L.scene(look);
        b.art.classList.toggle('photo', !!photo); b.art.classList.toggle('chat', !!s);
        b.chip.style.cssText = dye + (s ? `--p:${s.page};--pb:${s.bot};--pu:${s.user};--pt:${s.text};--pq:${s.quote};--pm:${s.mine};` : photo ? Object.entries(this.veil(shows)).map(p => p.join(':')).join(';') : '');
        b.art.style.backgroundImage = photo ? `url("${photo}")` : '';
    },
    head: g => h('button.sign', {}, h('b', {}, g.title), h('small', {}, `${g.items.length}개`), h('span', { icon: 'more' })),
    hero: (name, more) => [h('p', {}, '지금 쓰는 테마'), h('h2', {}, name), more],
    pack(g, minis) {
        const badge = h('small');
        return { badge, el: h('button.pack', {}, h('span.box', {}, h('span.cap', {}, h('b', {}, g.title), badge), h('span.tray', {}, minis.map(d => h('i', { style: d }))))) };
    },
    layout({ groups, view, width, open, flat }) {
        const wide = width - 14, cols = Math.max(3, Math.floor(wide / (wide < 480 ? 88 : 104))), cell = Math.floor(wide / cols), w = cell - 8, tall = Math.max(Math.round(w * 1.14), 107) + 7, rows = [];
        const title = g => rows.push({ cls: 'aisle', high: 44, things: [{ g }] });
        const chips = list => { for (let i = 0; i < list.length; i += cols) rows.push({ cls: 'cells', high: tall + 12, things: list.slice(i, i + cols) }); };
        const plain = g => g.items.map(t => ({ t }));
        const per = Math.max(2, Math.floor(wide / 186));
        if (!flat) { // cases in rows; the open one spills its chips right below its row
            if (rows.length || groups.length) rows.push({ cls: 'gap', high: 12, things: [] });
            for (let i = 0; i < groups.length; i += per) {
                const row = groups.slice(i, i + per), g = row.find(g => g.title === open);
                rows.push({ cls: 'packs', high: 112, things: row.map(g => ({ pack: g })) });
                if (g) { title(g); chips(plain(g)); rows.push({ cls: 'gap.end', high: 20, things: [] }); }
            }
        } else if (view === 'name') { // search results: one run; the first chip of each letter wears a tag
            const isNew = groups[0]?.isNew, rest = isNew ? groups.slice(1) : groups;
            const cells = rest.flatMap(g => g.items.map((t, i) => ({ t, tag: i ? '' : g.title })));
            if (isNew) { title(groups[0]); chips(plain(groups[0])); if (cells.length) title({ title: '모든 테마', items: cells.map(c => c.t) }); }
            chips(cells);
        } else for (const g of groups) { title(g); chips(plain(g)); }
        // One rule for all chips. As a CSS variable the picture's long address would be handed down to every single element.
        const rule = page => `.chip::after{background-image:${plate(w, tall, page)}}`;
        return { rows, art: [w - 14, tall - 38], style: `--cell:${cell}px;--j:${tall}px;--in:${Math.floor((width - cell * cols) / 2)}px;--per:${per}`, css: `${rule('#e2e9e6')}:host(.night) ${rule('#171d1f')}` }; // the page colours are --floor in chip.css
    },
});
