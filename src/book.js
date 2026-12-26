// Look 2: the pixel-art book café.
import * as A from './art.js';
import css from './book.css';
const GOTHIC = 'https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkGothic-Bd.woff2';
const ROW = 236; // --rh in book.css
/** Latin letters and digits stand upright, one below the other; a two-digit number sits side by side. Everything else follows the vertical line by itself. */
const upright = (h, s) => s.split(/([A-Za-z0-9À-ɏ&!?.]+)/).filter(Boolean).map((x, i) => /^[A-Za-z0-9À-ɏ&!?.]/.test(x) ? h(/^\d\d$/.test(x) ? 'span.two' : /^\d+$/.test(x) ? 'span.num' : 'span', {}, x) : x);
export default ({ h, L, here }) => ({
    css: () => {
        if (!document.getElementById('bookcafe_gowun')) {
            document.head.append(h('style', { id: 'bookcafe_gowun', textContent: `@font-face{font-family:"Cafe Gowun";src:url("${here("./font/cafe-ui.woff2")}") format("woff2");font-display:swap}` }));
        }
        return css.replaceAll('url(img/', `url(${here('./').split('?')[0]}img/`);
    },
    tone: 'cloth',
    windowRows: true,
    colorKey: L.themeColorKey,
    holdToPick: true,
    font: ['Cafe Galmuri', 'https://cdn.jsdelivr.net/npm/galmuri@2.38.1/dist/Galmuri11.woff2', '400'],
    names: {
        maru: ['마루 부리', 'MaruBuri', 'https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Regular.woff2'],
        gothic: ['부크크 고딕', 'Bookk Gothic', GOTHIC],
        myungjo: ['부크크 명조', 'Bookk Myungjo', 'https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkMyungjo-Bd.woff2'],
    },
    words: { name: '테마 북카페', unit: '책장', color: '책 색', back: '책장 보기', adding: '책장에 꽂는 중', colorHelp: '책등에만 적용돼요. 색깔별 분류는 테마 색을 따라요.' },
    dye: d => `--c3:rgb(${d.cloth.join()});`,
    item: ({ t, shape }) => ({ el: h(`button.spine.${shape.kind}${shape.double ? '.double' : ''}${shape.over ? '.over' : ''}`, {}, h('b', {}, ...upright(h, t.name)), h('u')), shape }),
    tint(b, dye) {
        b.el.style.cssText = `${dye}width:${b.shape.w * 2}px;height:${b.shape.h * 2}px;`;
    },
    head(g) {
        const one = g.title.length === 1;
        return h(`button.card-tab.${one ? 'one' : 'long'}`, {}, h('b', {}, ...(one ? [g.title] : upright(h, g.title))), h('small', {}, g.items.length + '권'));
    },
    hero: (name, more) => [h('div.talk', {}, h('div', {}, h('p', {}, '지금 쓰는 테마'), h('h2', {}, name)), more)],
    /** Books are packed onto boards by width. */
    layout({ groups, view, width, widths }) {
        const wide = width - A.POST * 2 - 12, rows = [];
        let row = null, left = 0;
        const put = (thing, w) => { if (!row || left < w) { row = { cls: 'board', high: ROW, things: [] }; left = wide; rows.push(row); } row.things.push(thing); left -= w; row.left = left; };
        for (const g of groups) {
            // A divider never stands alone at the end of a board.
            if (g.shelf || view === 'mine' || row && left < A.CARD + 70 && g.items.length) row = null;
            put({ g }, A.CARD);
            for (const t of g.items) { const shape = A.shape(t.name, L.key(t.name));
                shape.w = Math.max(shape.w, widths.get(t.name) || 0);
                shape.double = shape.w === 27;
                put({ t, shape }, shape.w * 2); }
        }
        rows.forEach((x, n) => {
            const fit = A.PROPS.filter(([, w]) => w + 10 <= x.left);
            if (fit.length) x.extra = `prop.p-${fit[(n * 5 + 2) % fit.length][0]}`;
        });
        // A nearly empty bookcase still looks lived in.
        for (let n = rows.length; n && n < 3; n++) rows.push({ cls: 'board', high: ROW, things: [], extra: `prop.p-${A.PROPS[(n * 3) % A.PROPS.length][0]}` });
        return { rows, style: '' };
    },
});
