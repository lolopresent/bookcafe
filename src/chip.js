// Look 1: game chips. Each looks file knows only how things are drawn; panel.js does everything else.
import css from './chip.css';
export default ({ h }) => ({
    css: () => css,
    font: ['Theme Chip', './font/chip.woff2', '500 800'],
    words: { unit: '묶음', color: '칩 색', photo: '칩 사진', cover: '칩', back: '목록으로', adding: '올리는 중', colorHelp: '목록에서 보이는 칩의 색이에요.', photoHelp: '칩에 보이는 사진이에요. 여러 장 넣고, 눌러서 맨 앞 사진을 바꿔요.' },
    dye: d => `--c:rgb(${d.cloth.join()});--a:rgb(${d.label.join()});--m:rgb(${d.mid.join()});--i:rgb(${d.ink.join()});`,
    item({ t, tag }) {
        const art = h('span.art', {}, h('b', {}, h('span', {}, t.name)), h('u')), chip = h('span.chip', {}, art);
        const mark = tag && h('em', {}, tag);
        return { el: h('button.rec', {}, chip, mark || null), art, chip, mark };
    },
    tint(b, dye, photo) {
        b.art.classList.toggle('photo', !!photo);
        b.chip.style.cssText = dye;
        b.art.style.backgroundImage = photo ? `url("${photo}")` : '';
    },
    head: g => h('button.sign', {}, h('b', {}, g.title), h('small', {}, `${g.items.length}개`), h('span', { icon: 'more' })),
    hero: (name, more) => [h('p', {}, '지금 쓰는 테마'), h('h2', {}, name), more],
    layout({ groups, view, width }) {
        const wide = width - 20, cols = Math.max(3, Math.floor(wide / 134)), tall = Math.round((wide / cols - 10) * 1.02), rows = [];
        const title = g => rows.push({ cls: 'aisle', high: 44, things: [{ g }] });
        const chips = list => { for (let i = 0; i < list.length; i += cols) rows.push({ cls: 'cells', high: tall + 12, things: list.slice(i, i + cols) }); };
        const plain = g => g.items.map(t => ({ t }));
        if (view === 'name') { // one long run; the first chip of each letter wears a tag
            const isNew = groups[0]?.isNew, rest = isNew ? groups.slice(1) : groups;
            const cells = rest.flatMap(g => g.items.map((t, i) => ({ t, tag: i ? '' : g.title })));
            if (isNew) { title(groups[0]); chips(plain(groups[0])); if (cells.length) title({ title: '모든 테마', items: cells.map(c => c.t) }); }
            chips(cells);
        } else for (const g of groups) { title(g); chips(plain(g)); }
        return { rows, style: `--cols:${cols};--j:${tall}px` };
    },
});
