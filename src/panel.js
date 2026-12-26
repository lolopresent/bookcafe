// The screen. It lives in a shadow root, so a theme's Custom CSS can never break it.
import * as S from './store.js';
import * as L from './look.js';
import sharedCss from './shared.css';

// How things look comes from chip.js or book.js, whichever was chosen. Only that one is downloaded.
const here = f => new URL(f + new URL(import.meta.url).search, import.meta.url).href;
const LOOKS = [['chip', '패키지'], ['book', '북카페']], loaded = {};
let K, W;
const chosen = () => S.settings().skin === 'book' ? 'book' : 'chip';
const fetchLook = v => loaded[v] ||= import(here(`./${v}.js`)).then(m => m.default({ h, L, here })).catch(e => { delete loaded[v]; throw e; });
/** Called ahead of time, so that the first opening does not wait for the download. */
export const warm = () => fetchLook(chosen());


const I = {
    // Lucide upload, lucide-static 0.468.0 (ISC)
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" />',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', up: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>', find: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>', ok: '<path d="M20 6 9 17l-5-5"/>',
    save: '<path d="M12 4v12m-5-5 5 5 5-5M4 20h16"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', back: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/>', look: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/><path d="M15 3v18M20 3v18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    pick: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>', img: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4-4L6 21"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
/** h('button.main', {onclick}, 'text' | node | [nodes]). Strings are always plain text. */
function h(tag, props = {}, ...kids) {
    const [t, ...cls] = tag.split('.');
    const e = document.createElement(t);
    if (cls.length) e.className = cls.join(' ');
    for (const [k, v] of Object.entries(props)) {
        if (k === 'icon') e.innerHTML = icon(v);
        else if (k.startsWith('on') || k in e) e[k] = v;
        else e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return e;
}
const ico = (name, label, onclick, cls = 'icon') => h(`button.${cls}`, { icon: name, title: label, 'aria-label': label, onclick });
const quick = (name, label, full, onclick, cls = '') => h(`button.plain${cls}`, { title: full, 'aria-label': full, onclick }, h('span', { icon: name }), label);
const heart = get => { const b = ico('heart', '즐겨찾기', () => paint(toggleFav(get()))); const paint = on => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; b.sync = () => paint(S.settings().fav.includes(get())); b.sync(); return b; };
const say = (m, kind = 'success') => toastr[kind](m, W?.name || '테마 쇼케이스');

let host, root, room, listBox, searchBox, pickBar, peekBar, hero, shelfCase, tools, toneBox, toneText, tonePick;
let themes = [], groups = [], order = [], fresh = [], query = '';
let picking = null; // Set of names while choosing several
let undoTo = null, unsavedOk = false;
let job = 0; // a newer drawing cancels an older one
const books = new Map();
const packs = new Map(); // closed cases on screen: group title -> what needs refreshing
const unfolded = new Map(); // which case is open in each view
let tone = ''; // '', 'dark' or 'light'

// ---------- day or night ----------
function dress() {
    const text = getComputedStyle(document.documentElement).getPropertyValue('--SmartThemeBodyColor').trim() || '#ddd';
    const day = L.light(text) < .5; // dark letters mean a light theme
    host.classList.toggle('day', day);
    host.classList.toggle('night', !day);
}

// ---------- one theme ----------
const dyed = new Map();
function dye(t) {
    const own = S.settings().colors[t.name] || '', k = own + (t.look?.[0].join('|') || '');
    if (!dyed.has(k)) dyed.set(k, K.dye(L.dyes(L.colors(t.look), own, K.tone)));
    return dyed.get(k);
}
function tint(b) {
    const photo = W.photo ? S.settings().photos[b.t.name]?.[0] : undefined;
    K.tint(b, dye(b.t), photo, b.t.look, photo && S.fitOf(photo)?.[3]);
}

// Keep a completed hold from also generating a tap on release.
function holdToPick(el, name) {
    let timer, start, suppress = false;
    const cancel = () => { clearTimeout(timer); start = null; };
    el.onpointerdown = e => {
        cancel();
        if (!e.isPrimary || e.button !== 0) return;
        suppress = false;
        if (picking) return;
        start = e;
        timer = setTimeout(() => {
            cancel();
            if (!el.isConnected || picking || room.parentNode.hidden) return;
            suppress = true;
            detail(name);
        }, 500);
    };
    el.onpointermove = e => {
        if (start && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 9) {
            suppress = true;
            cancel();
        }
    };
    el.onpointerup = el.onpointercancel = el.onpointerleave = cancel;
    el.addEventListener('click', e => {
        if (suppress && e.detail !== 0) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
        suppress = false;
    }, true);
    el.oncontextmenu = e => {
        e.preventDefault();
        if (!picking && !start && e.pointerType !== 'touch' && !e.sourceCapabilities?.firesTouchEvents) detail(name);
    };
}

function book(o) {
    const { t, tag } = o, b = { ...K.item(o), t }, { el } = b;
    el.title = t.name;
    if (K.windowRows && b.shape) labels.observe(el.querySelector('b'));
    el.setAttribute('aria-label', `${t.name} 테마로 바꾸기`);
    if (b.mark) b.mark.onclick = e => { // while choosing, the letter takes its whole group
        if (!picking) return;
        e.stopPropagation(); pick(new Set([...picking, ...groups.find(g => g.title === tag).items.map(x => x.name)]));
    };
    if (S.settings().fav.includes(t.name)) el.classList.add('fav');
    if (t.name === S.current()) el.classList.add('now');
    if (picking?.has(t.name)) el.classList.add('picked');
    el.onclick = () => picking ? togglePick(t.name) : choose(t.name);
    if (K.holdToPick) holdToPick(el, t.name);
    else el.oncontextmenu = e => { e.preventDefault(); if (!picking) detail(t.name); };
    tint(b);
    books.has(t.name) ? books.get(t.name).push(b) : books.set(t.name, [b]);
    return el;
}
function heading(g) {
    const el = K.head(g), names = g.items.map(t => t.name);
    el.setAttribute('aria-label', `${g.title}, ${g.items.length}개`);
    el.onclick = () => picking ? pick(new Set([...picking, ...names])) : sectionMenu(g, names);
    return el;
}
/** A case that holds a whole group. A tap opens it below its own row, and closes the one that was open. */
function pack(g) {
    const n = g.items.length, few = [...new Set([0, 1, 2, 3].map(i => Math.round(i * (n - 1) / 3)))].filter(i => i >= 0 && i < n);
    const { el, badge } = K.pack(g, few.map(i => dye(g.items[i])));
    el.setAttribute('aria-expanded', openTitle() === g.title);
    el.onclick = () => toggle(g.title);
    el.oncontextmenu = e => { e.preventDefault(); sectionMenu(g, g.items.map(t => t.name)); };
    const p = { g, el, badge, names: new Set(g.items.map(t => t.name)) };
    packs.set(g.title, p); packState(p);
    return el;
}
function packState({ g, el, badge, names }) {
    const got = picking ? [...picking].filter(n => names.has(n)).length : 0, on = names.has(S.current());
    badge.textContent = got ? `${got}개 고름` : on ? '쓰는 중' : `${g.items.length}개`;
    el.classList.toggle('hot', !!got || on);
}
const openTitle = () => groups.length === 1 ? groups[0].title : unfolded.get(S.view());
function toggle(title) {
    const top = () => { const b = boards.find(([, x]) => x.things.some(o => o.pack?.title === title)); return b ? b[1].y : 0; };
    const seen = top() - listBox.scrollTop, opening = openTitle() !== title;
    unfolded.set(S.view(), opening ? title : null);
    // What was tapped stays under the finger, unless its contents would open out of sight.
    lay(() => { const y = top(); return opening ? Math.max(y - seen, Math.min(y - 8, y + 300 - listBox.clientHeight)) : y - seen; });
    packs.get(title)?.el.focus({ preventScroll: true });
}

const shades = new WeakMap(); // read once per theme
/** Pale letters mean a dark theme. null: its colours are not known yet. */
function darkTheme({ look }) {
    if (!look?.[0]?.[0]) return null;
    if (!shades.has(look)) shades.set(look, L.light(L.colors(look).text) >= .5);
    return shades.get(look);
}
/** Dark or light only: one button beside the tabs. The phone's own picker opens when it is touched. */
const TONES = [['', '전체'], ['dark', '다크'], ['light', '라이트']];
function toneButton() {
    toneText = h('span');
    tonePick = h('select', { 'aria-label': '다크 테마, 라이트 테마 골라 보기', onchange: () => { tone = tonePick.value; draw(); } });
    return toneBox = h('label.plain.tone', {}, toneText, h('span', { icon: 'down' }), tonePick);
}
function toneState() {
    const n = { '': themes.length, dark: themes.filter(t => darkTheme(t) === true).length, light: themes.filter(t => darkTheme(t) === false).length };
    tonePick.replaceChildren(...TONES.map(([v, label]) => h('option', { value: v }, `${label} ${n[v]}개`)));
    tonePick.value = tone;
    toneText.textContent = TONES.find(([v]) => v === tone)[1];
    toneBox.classList.toggle('on', !!tone);
}
/** On narrow screens the search box takes the place of the tabs only while it is used. */
function seek(on) {
    tools.classList.toggle('seeking', on);
    if (on) return searchBox.focus();
    searchBox.value = '';
    if (query) { query = ''; draw(); }
}
const inTone = t => !tone || darkTheme(t) === (tone === 'dark');
function drawHero() {
    const name = S.current();
    hero.replaceChildren(...K.hero(name || '없음', themes.some(t => t.name === name) ? h('button.plain', { onclick: () => detail(name) }, '그림 바꾸기') : ''));
}
const eachBook = (name, f) => books.get(name)?.forEach(f);

// ---------- the shelves ----------
// Theme records change in place while colours load, but their order only changes with the list.
let sortCache;
async function arrange() {
    const s = S.settings(), by = new Map(themes.map(t => [t.name, t]));
    const words = query.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
    const pass = t => words.every(w => t.name.normalize('NFC').toLowerCase().includes(w));
    if (sortCache?.source !== themes) {
        const az = L.inOrder(themes.map(t => t.name));
        sortCache = { source: themes, az, sorted: [...themes].sort((a, b) => az(a.name, b.name)) };
    }
    const { az, sorted } = sortCache;
    const pull = list => list.map(n => by.get(n)).filter(Boolean);
    let out;
    if (S.view() === 'series') out = await L.series(sorted);
    else if (S.view() === 'color') {
        const m = new Map(L.RAINBOW.map(k => [k, []]));
        let t0 = performance.now();
        for (const t of sorted) {
            const key = K.colorKey ? K.colorKey(t.look) : L.dyes(L.colors(t.look), s.colors[t.name]).key;
            m.get(L.family(key)).push([t, key]);
            if (performance.now() - t0 > 8) { await L.breathe(); t0 = performance.now(); }
        }
        const turn = h => (h + 340) % 360; // red comes first
        out = [...m].filter(([, v]) => v.length).map(([title, v]) => ({ title, items: v.sort(([, a], [, b]) => (['흰색', '회색', '검정'].includes(title) ? turn(a.ah) - turn(b.ah) : Math.round((turn(a.h) - turn(b.h)) / 12) || a.l - b.l)).map(([t]) => t) }));
    }
    else if (S.view() === 'mine') {
        out = [...s.shelves.map(x => ({ title: x.name, shelf: x, items: pull(x.items).sort((a, b) => az(a.name, b.name)) })), { title: '즐겨찾기', items: pull(s.fav).sort((a, b) => az(a.name, b.name)) }, { title: '최근에 쓴 테마', items: pull(s.recent) }]
            .filter(g => g.items.length || g.shelf);
    } else {
        const m = new Map();
        for (const t of sorted) { const k = L.initial(t.name); m.has(k) ? m.get(k).push(t) : m.set(k, [t]); }
        out = [...m].map(([title, items]) => ({ title, items })); // already in order
    }
    if (fresh.length) out.unshift({ title: '방금 올린 테마', isNew: true, items: pull(fresh) });
    if (words.length || tone) out = out.map(g => ({ ...g, items: g.items.filter(t => pass(t) && inTone(t)) })).filter(g => g.items.length);
    return out;
}

async function draw(keepScroll = false) {
    const mine = ++job, at = listBox.scrollTop;
    room.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view()));
    const slow = setTimeout(() => { room.querySelector('h1 small').textContent = '정리하는 중…'; }, 150);
    const next = await arrange();
    clearTimeout(slow);
    if (mine !== job) return;
    groups = next;
    order = [...new Set(groups.flatMap(g => g.items.map(t => t.name)))];
    if (fresh.length && fresh !== shownFresh) { shownFresh = fresh; unfolded.set(S.view(), '방금 올린 테마'); }
    room.querySelector('h1 small').textContent = `${themes.length}개`;
    lay(() => keepScroll ? at : 0);
}
let shownFresh;
let artSize = [72, 78]; // the part of a chip where the photo shows, as it is on this screen

/** Puts the groups on screen. `where` gives the scroll position once every row has its place. */
function lay(where) {
    books.clear(); packs.clear(); watch();
    hero = h('div.hero', { hidden: !!query });
    shelfCase = h('div.case');
    listBox.replaceChildren(hero, shelfCase);
    toneState();
    drawHero();
    if (!K.holdToPick && !S.settings().knows && !query && groups.length) shelfCase.before(h('p.hint', {}, '꾹 누르거나 오른쪽 클릭하면 그림, 이름, 색을 바꿀 수 있어요.'));
    if (S.view() === 'mine' && !query && !S.settings().shelves.length) {
        shelfCase.append(h('div.note', {}, `직접 만드는 ${W.unit}이에요. 테마를 여러 개 고른 뒤 ‘${W.unit}에 넣기’를 누르면 만들어져요.`, h('button.main', { onclick: () => { S.view('name'); draw().then(() => pick(new Set())); } }, '테마 고르기')));
    } else if (!groups.length) shelfCase.append(h('div.note', {}, query ? `‘${query}’가 들어간 테마가 없어요.` : tone && themes.length ? `${tone === 'dark' ? '다크' : '라이트'} 테마가 없어요.` : '아직 테마가 없어요. ‘올리기’로 넣어 주세요.'));

    // Every row has its final height from the start, and is filled only when it comes near the screen.
    const { rows, style, css, art } = K.layout({ widths, groups, view: S.view(), width: shelfCase.clientWidth, open: openTitle(), flat: !!query });
    shelfCase.style.cssText = style;
    if (art) artSize = art;
    if (css) shelfCase.append(h('style', { textContent: css }));
    const parts = document.createDocumentFragment();
    let y = shelfCase.offsetTop;
    for (const x of rows) { const el = h(`div.${x.cls}`); x.y = y; y += x.high; boards.push([el, x]); parts.append(el); }
    shelfCase.append(parts);
    listBox.scrollTop = where();
    fillAll();
}

let filling = 0, boards = []; // [element, what goes in it], top to bottom
const mounted = new Set();
// Only mounted labels are measured. A loaded font can change vertical line breaks.
const widths = new Map();
let repack = 0;
const labels = new ResizeObserver(entries => {
    let changed = false;
    for (const { target, borderBoxSize } of entries) {
        const spine = target.parentElement;
        if (!target.isConnected || !spine || !borderBoxSize[0]?.blockSize) continue;
        const natural = borderBoxSize[0].blockSize;
        const available = parseFloat(spine.style.width) - 8;
        const required = natural <= 46 ? 27 : 33;
        if (natural > available && required > (widths.get(spine.title) || 0) && required * 2 > available + 8) {
            widths.set(spine.title, required);
            changed = true;
        }
        target.style.scale = natural > available ? String(available / natural) : '';
    }
    if (changed && !repack) repack = requestAnimationFrame(() => {
        repack = 0;
        const at = listBox.scrollTop;
        lay(() => at);
    });
});
function watch() { labels.disconnect(); cancelAnimationFrame(repack); repack = 0; mounted.clear(); cancelAnimationFrame(filling); filling = 0; boards = []; }
function fill([el, x]) {
    x.full = true;
    if (K.windowRows) mounted.add(x);
    x.el = el;
    el.replaceChildren(...x.things.map(o => o.pack ? pack(o.pack) : o.g ? heading(o.g) : book(o)), ...(x.extra ? [h(`span.${x.extra}`)] : []));
}
// Leave board placeholders in place so the scroll position never jumps.
// Remove only this board's copies: the same title may appear on several shelves.
function trimRows(top, end, margin) {
    for (const x of mounted) {
        if (x.y + x.high >= top - margin && x.y <= end + margin) continue;
        if (x.el.contains(root.activeElement)) continue;
        for (const { t } of x.things) {
            if (!t) continue;
            const copies = books.get(t.name);
            if (!copies) continue;
            const keep = copies.filter(b => b.el.parentNode !== x.el);
            if (keep.length) books.set(t.name, keep);
            else books.delete(t.name);
        }
        for (const label of x.el.querySelectorAll('.spine b')) labels.unobserve(label);
        x.el.replaceChildren();
        x.full = false;
        mounted.delete(x);
    }
}
function fillAll() {
    const at = listBox.scrollTop, end = at + listBox.clientHeight;
    for (const b of boards) if (b[1].y < end && b[1].y + b[1].high > at) fill(b);
    more();
}
function more() {
    if (filling || !boards.length) return;
    filling = requestAnimationFrame(() => {
        filling = 0;
        const top = listBox.scrollTop, end = top + listBox.clientHeight;
        let lo = 0, hi = boards.length - 1; // the row at the middle of the screen
        while (lo < hi) { const m = (lo + hi) >> 1; if (boards[m][1].y + boards[m][1].high < (top + end) / 2) lo = m + 1; else hi = m; }
        const ahead = K.windowRows ? 3 * boards[lo][1].high : 2000;
        if (K.windowRows) {
            // Fill all visible rows first, even after a scrollbar jump.
            let first = lo;
            while (first && boards[first - 1][1].y + boards[first - 1][1].high > top) first--;
            for (let i = first; i < boards.length && boards[i][1].y < end; i++) {
                if (!boards[i][1].full) fill(boards[i]);
            }
            trimRows(top, end, ahead * 2);
        }
        for (let d = 0; ; d++) {
            const a = boards[lo + d], b = boards[lo - d - 1];
            const okA = a && a[1].y < end + ahead, okB = b && b[1].y + b[1].high > top - ahead;
            if (!okA && !okB) return;
            const next = okA && !a[1].full ? a : okB && !b[1].full ? b : null;
            if (next) { fill(next); more(); return; }
        }
    });
}

function sectionMenu(g, names) {
    let next = null;
    sheet(end => {
        const go = f => () => { next = f; end(); };
        return h('div.card', {}, h('h3', {}, g.title), h('p', {}, `테마 ${names.length}개`), h('div.opts', {},
            names.length > 0 && h('button.opt', { onclick: go(() => pick(new Set(names))) }, h('span', {}, '모두 고르기')),
            g.shelf && h('button.opt', { onclick: go(() => renameShelf(g.shelf)) }, h('span', {}, `${W.unit} 이름 바꾸기`)),
            g.shelf && h('button.opt', { onclick: go(() => removeShelf(g.shelf)) }, h('span.warn', {}, `${W.unit} 없애기`))), h('div.acts', {}, h('button.plain', { onclick: () => end() }, '닫기')));
    }).then(() => next?.());
}

function toggleFav(name) {
    const s = S.settings(), on = !s.fav.includes(name);
    s.fav = on ? [name, ...s.fav] : s.fav.filter(n => n !== name);
    S.save();
    eachBook(name, b => b.el.classList.toggle('fav', on));
    return on;
}

// ---------- choosing a theme ----------
async function guard() {
    if (unsavedOk || !S.hasUnsaved()) return true;
    const a = await ask('저장 안 한 변경이 있어요', `지금 쓰는 ‘${S.current()}’ 테마에서 바꾼 색이나 CSS가 저장되지 않았어요. 그냥 바꾸면 사라져요.`, [['그만두기', 0], ['저장 안 하고 바꾸기', 1], ['저장하고 바꾸기', 2, true]]);
    if (!a) return false;
    if (a === 2) { try { await S.saveCurrent(); } catch { say('저장하지 못해서 테마를 바꾸지 않았어요.', 'error'); return false; } }
    unsavedOk = a === 1;
    return true;
}

function markNow() {
    root.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    drawHero();
    eachBook(S.current(), b => b.el.classList.add('now'));
    packs.forEach(packState);
}

function change(name) {
    if (!S.apply(name)) return void say('이 테마를 찾지 못했어요. 새로고침한 뒤 다시 해 주세요.', 'error');
    unsavedOk = false;
    dress(); markNow();
}

async function choose(name) {
    if (!await guard()) return;
    undoTo ??= S.current();
    peek(name); // answer the tap first, then do the heavy part
    requestAnimationFrame(() => setTimeout(() => change(name)));
}

let flipTimer, onSize;
function peek(name) {
    room.parentNode.hidden = true;
    const title = h('b', {}, name);
    let at = order.indexOf(name);
    const like = heart(() => title.textContent);
    const undo = h('button.plain', { onclick: () => { clearTimeout(flipTimer); at = order.indexOf(undoTo); change(undoTo); title.textContent = undoTo; undo.disabled = true; like.sync(); } }, [h('span', { icon: 'back' }), '되돌리기']);
    undo.disabled = undoTo === name || !undoTo;
    const flip = d => {
        at = (at + d + order.length) % order.length;
        title.textContent = order[at];
        like.sync();
        undo.disabled = order[at] === undoTo;
        clearTimeout(flipTimer); // skipping quickly through several only loads the last one
        flipTimer = setTimeout(() => change(order[at]), 220);
    };
    const settle = () => { if (at >= 0 && order[at] !== S.current()) { clearTimeout(flipTimer); change(order[at]); } };
    const finish = f => () => { settle(); f(); };
    peekBar.replaceChildren(h('div.line', {}, ico('left', '이전 테마', () => flip(-1)), title, like, ico('more', '이름·그림 바꾸기', async () => { const n = title.textContent; await settle(); await detail(n); if (root && !peekBar.hidden && S.current() !== n) { peekBar.hidden = true; room.parentNode.hidden = false; } }), ico('right', '다음 테마', () => flip(1))),
        h('div.acts', {}, undo, h('button.plain', { onclick: finish(() => { peekBar.hidden = true; room.parentNode.hidden = false; const y = listBox.scrollTop; lay(() => y); }) }, W.back), h('button.main', { onclick: finish(close) }, '이걸로 할게요')));
    peekBar.hidden = false;
}

// ---------- choosing several ----------
function pick(set) {
    picking = set;
    room.classList.toggle('picking', !!set);
    root.querySelectorAll('.picked').forEach(e => e.classList.remove('picked'));
    set?.forEach(n => eachBook(n, b => b.el.classList.add('picked')));
    pickBar.hidden = !set;
    room.querySelector('.picker').textContent = set ? (K.holdToPick ? '선택 종료' : '고르기 끝') : '고르기';
    countPick();
}
function togglePick(name) {
    picking.has(name) ? picking.delete(name) : picking.add(name);
    eachBook(name, b => b.el.classList.toggle('picked', picking.has(name)));
    countPick();
}
function countPick() {
    packs.forEach(packState);
    if (!picking) return;
    pickBar.querySelector('strong').textContent = picking.size ? `${picking.size}개 골랐어요` : '테마를 눌러 고르세요';
    pickBar.querySelectorAll('button').forEach(b => { b.disabled = !picking.size; });
    if (K.holdToPick) pickBar.querySelector('.edit-one').hidden = picking.size !== 1;
}

function shelfSheet(list) {
    const s = S.settings();
    const box = h('div.opts');
    const input = h('input', { placeholder: `새 ${W.unit} 이름`, maxLength: 40 });
    const fill = () => box.replaceChildren(...s.shelves.map(x => {
        const all = list.every(n => x.items.includes(n));
        return h('button.opt', { 'aria-pressed': all, onclick: () => { x.items = all ? x.items.filter(n => !list.includes(n)) : [...new Set([...x.items, ...list])]; S.save(); fill(); } },
            h('span', {}, x.name), h('small', {}, `${x.items.length}개`), h(`i${all ? '' : '.off'}`, { icon: 'ok' }));
    }));
    const add = () => {
        const name = input.value.trim();
        if (!name) return input.focus();
        const old = s.shelves.find(x => x.name === name);
        if (old) old.items = [...new Set([...old.items, ...list])]; else s.shelves.push({ name, items: [...list] });
        input.value = ''; S.save(); fill();
    };
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) add(); };
    fill();
    sheet(end => h('div.card', {}, h('h3', {}, list.length > 1 ? `테마 ${list.length}개를 넣을 ${W.unit}` : `‘${list[0]}’를 넣을 ${W.unit}`), h('p', {}, `한 번 더 누르면 ${W.unit}에서 빠져요. 테마는 지워지지 않아요.`), box,
        h('div.field', {}, input, h('button.plain', { onclick: add }, '만들기')), h('div.acts', {}, h('button.main', { onclick: () => end() }, '다 됐어요'))))
        .then(() => { if (picking) pick(null); draw(true); });
}

async function renameShelf(x) {
    const name = await askText(`${W.unit} 이름 바꾸기`, x.name, v => !v ? '이름을 써 주세요.' : v !== x.name && S.settings().shelves.some(o => o.name === v) ? `같은 이름의 ${W.unit}이 있어요.` : '');
    if (name) { x.name = name; S.save(); draw(true); }
}
async function removeShelf(x) {
    if (!await ask(`‘${x.name}’ ${W.unit}을 없앨까요?`, '안에 있는 테마는 지워지지 않아요.', [['그만두기', 0], [`${W.unit} 없애기`, 1, true]])) return;
    const s = S.settings(); s.shelves = s.shelves.filter(o => o !== x); S.save(); draw(true);
}

async function removePicked(list) {
    const now = list.includes(S.current()), go = list.filter(n => n !== S.current());
    if (!go.length) return say('지금 쓰는 테마는 지울 수 없어요. 다른 테마로 바꾼 뒤 지워 주세요.', 'info');
    if (!await ask(`테마 ${go.length}개를 지울까요?`, `${go.slice(0, 4).join(', ')}${go.length > 4 ? ` 외 ${go.length - 4}개` : ''}. 지우면 되돌릴 수 없어요.${now ? ' 지금 쓰는 테마는 빼고 지워요.' : ''}`, [['그만두기', 0], ['지우기', 1, true]])) return;
    const p = progress('지우는 중');
    const gone = await S.remove(go, p.set);
    p.end();
    themes = themes.filter(t => !gone.includes(t.name));
    if (gone.includes(undoTo)) undoTo = null;
    pick(null);
    await draw(true);
    gone.length === go.length ? say(`${gone.length}개를 지웠어요.`) : say(`${go.length}개 중 ${gone.length}개만 지웠어요.`, 'warning');
    return true;
}

async function saveFiles(list) {
    try { await S.download(list); } catch (e) { console.error('[bookcafe]', e); say('파일을 만들지 못했어요.', 'error'); }
}

// ---------- adding ----------
function chooseFiles(accept, multiple, done) {
    const i = h('input', { type: 'file', multiple });
    if (accept) i.accept = accept;
    i.onchange = () => i.files.length && done([...i.files]);
    i.click();
}

async function addFiles(files) {
    const p = progress('파일 읽는 중');
    try {
        const read = await S.readFiles(files, p.set);
        let { add, copies, renamed } = await S.plan(read.themes), left = 0;
        const outside = add.filter(S.hasImport);
        if (outside.length) {
            p.hide(true);
            const a = await ask('바깥 주소를 쓰는 테마가 있어요', `${outside.length}개 테마가 글꼴 같은 파일을 인터넷에서 불러와요(@import). 믿을 만한 곳에서 받은 테마면 올려도 돼요.\n이 파일들은 지금 한 번만 물어봐요.`, [['그 테마는 빼기', 1], ['다시 묻지 않고 올리기', 2, true]]);
            p.hide(false);
            if (a !== 2) { left = outside.length; add = add.filter(t => !S.hasImport(t)); }
        }
        p.title(W.adding);
        const { done, failed } = add.length ? await S.addAll(add, p.set) : { done: [], failed: [] };
        const notes = [];
        if (left) notes.push(`바깥 주소를 쓰는 테마 ${left}개는 뺐어요. 다시 올려서 ‘다시 묻지 않고 올리기’를 누르면 넣을 수 있어요.`);
        if (copies) notes.push(`똑같은 테마 ${copies}개는 이미 있어서 건너뛰었어요.`);
        if (renamed) notes.push(`이름이 겹친 ${renamed}개는 뒤에 번호를 붙였어요.`);
        if (failed.length) notes.push(`${failed.length}개는 서버에 저장되지 않았어요: ${failed.slice(0, 5).join(', ')}`);
        if (read.bad.length) notes.push(`테마가 아니거나 읽을 수 없는 파일 ${read.bad.length}개는 뺐어요: ${read.bad.slice(0, 5).join(', ')}`);
        p.end();
        if (done.length) {
            fresh = done;
            query = searchBox.value = '';
            tools.classList.remove('seeking');
            themes = S.list();
            await draw();
        }
        if (notes.length) await ask(done.length ? `테마 ${done.length}개를 올렸어요` : '새로 올린 테마가 없어요', notes.join('\n'), [['확인', 1, true]]);
        else say(`테마 ${done.length}개를 올렸어요.`);
    } catch (e) {
        p.end();
        console.error('[bookcafe]', e);
        say('올리다가 멈췄어요. 이미 올라간 테마는 그대로 있어요.', 'error');
    }
}

// ---------- one theme: name, pictures ----------
async function detail(name) {
    const s = S.settings();
    if (!s.knows) { s.knows = true; S.save(); const hint = root.querySelector('.hint'); if (hint) { const gone = hint.offsetHeight; hint.remove(); for (const [, x] of boards) x.y -= gone; } }
    let t;
    const wait = S.ready(name) ? null : progress('테마 읽는 중');
    try { t = await S.read(name); } catch (e) { console.error('[bookcafe]', e); return void say('테마를 읽지 못했어요. 잠시 뒤 다시 해 주세요.', 'error'); } finally { wait?.end(); }
    let next = null;
    await sheet(end => {
        const css = t.custom_css || '';
        const list = S.slots(css), urls = [], files = [], back = [];
        const card = h('div.card.wide');
        const photos = h('div.photos');
        const drawPhotos = () => photos.replaceChildren(...(s.photos[name] || []).map((src, i) => h('div.photo', {}, h('img', { src, alt: '', loading: 'lazy' }), i === 0 && h('em', {}, W.cover),
            h('button.look', { title: '크게 보기', 'aria-label': `${i + 1}번째 사진 크게 보기`, onclick: () => viewer(name, i, changed) }),
            ico('x', '사진 빼기', () => { removePhoto(name, src); changed(); }, 'd'))),
            h('button.photo', { icon: 'plus', title: '사진 넣기', 'aria-label': '사진 넣기', onclick: () => chooseFiles('image/*', true, async fs => {
                const parts = []; let rest = null; // the others show as much as the last one that was set by hand
                for (const [i, f] of fs.entries()) {
                    const part = rest || await cutter(f, name, i, fs.length);
                    if (part === undefined) break; // stopped: the ones already cut still go in
                    parts.push(part);
                    if (part?.rest) rest = { fit: [.5, .5, 1, part.fit[3]] };
                }
                if (!parts.length) return;
                const p = progress('사진 넣는 중'); let bad = 0;
                for (const [i, part] of parts.entries()) {
                    p.set(i, parts.length);
                    try { const src = await S.uploadCover(fs[i], part?.w ? part : { ...await middle(fs[i]), ...part }); (s.photos[name] ||= []).push(src); } catch (e) { console.warn('[bookcafe]', e); bad++; }
                }
                p.end(); S.save(); drawPhotos(); recover();
                if (bad) say(`사진 ${bad}장은 넣지 못했어요.`, 'warning');
            }) }));
        const recover = () => eachBook(name, tint);
        const changed = () => { drawPhotos(); recover(); };
        if (W.photo) drawPhotos();

        const save1 = h('button.plain', { disabled: true, onclick: () => store(false) }, '이 테마에 저장');
        const save2 = h('button.main', { disabled: true, onclick: () => store(true) }, '새 이름으로 저장');
        async function store(fresh_) {
            let as = null;
            if (fresh_) {
                let n = 2; while (S.nameProblem(`${name} (${n})`, name)) n++;
                as = await askText('새 테마 이름', `${name} (${n})`, v => S.nameProblem(v, name));
                if (!as) return;
            }
            if (!await guard()) return;
            const p = progress('그림 저장하는 중');
            try {
                for (const [i, f] of files.entries()) if (f && !urls[i]) urls[i] = await S.upload(f, false);
                const made = await S.lighten(S.fill(css, list, urls, back));
                const before = S.current();
                if (as) { await S.saveAs({ ...t, custom_css: made }, as); S.apply(as); } else await S.saveCss(name, made);
                undoTo ??= before === (as || name) ? null : before;
                p.end();
                files.forEach(f => f?.show && URL.revokeObjectURL(f.show));
                themes = S.list();
                dress(); end();
                await draw(true);
                peek(as || name);
            } catch (e) { p.end(); console.error('[bookcafe]', e); say('저장하지 못했어요. 원래 테마는 그대로 있어요.', 'error'); }
        }
        const colorRow = h('div.dyes');
        const drawColors = () => {
            const p = L.paint(t), { bg, surfaces, accents } = L.palette(p), own = s.colors[name], hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
            const set = v => { if (v) s.colors[name] = v; else delete s.colors[name]; S.save(); recover(); drawColors(); };
            const list_ = [...new Set([bg, ...surfaces, ...accents].map(hex))].slice(0, 6);
            const other = own && !list_.includes(own);
            const input = h('input', { type: 'color', value: own || hex(L.dyes(p, '', K.tone).cloth), 'aria-label': `${W.color} 직접 고르기`, onchange: e => set(e.target.value) });
            colorRow.replaceChildren(h('button.plain', { 'aria-pressed': !own, onclick: () => set('') }, '자동'),
                ...list_.map(c => h('button.dye', { style: `--d:${c}`, title: c, 'aria-label': `${W.color} ${c}`, 'aria-pressed': own === c, onclick: () => set(c) })),
                h('label.dye.own', { style: `--d:${other ? own : 'transparent'}`, title: '직접 고르기' }, other ? '' : h('i', { icon: 'plus' }), input));
            colorRow.firstChild.classList.toggle('sel', !own);
            [...colorRow.children].forEach((e, i) => i && e.classList.toggle('sel', i <= list_.length ? own === list_[i - 1] : !!other));
        };
        drawColors();
        const rows = list.map((sl, i) => {
            const pic = h('span.pic');
            const show = src => pic.replaceChildren(src ? h('img', { src, alt: '', loading: 'lazy', onerror() { this.replaceWith(h('i', { icon: 'img' })); } }) : h('i', { icon: 'img' }));
            const state = h('small', {}, sl.url ? '그림 있음' : '비어 있는 자리');
            show(sl.url);
            return h('div.slot', {}, pic, h('div', {}, h('b', { title: sl.label }, sl.label), state), sl.back && h('button.plain', { title: '바꾸기 전 그림으로', onclick: () => {
                files[i] = null; urls[i] = null; back[i] = true; show(sl.before); state.textContent = '저장 전'; state.className = 'hot'; save1.disabled = save2.disabled = false;
            } }, '원래대로'), h('button.plain', { onclick: () => chooseFiles('image/*', false, ([f]) => {
                files[i] = f; urls[i] = null; back[i] = false; f.show = URL.createObjectURL(f); show(f.show); state.textContent = '저장 전'; state.className = 'hot'; save1.disabled = save2.disabled = false;
            }) }, sl.url ? '바꾸기' : '넣기'));
        });

        card.append(h('div.top', {}, h('h3', {}, name), heart(() => name), ico('x', '닫기', () => end())),
            h('div.quick', {},
                quick('pen', '이름', '이름 바꾸기', async () => {
                    if (S.current() === name && !await guard()) return;
                    const to = await askText('테마 이름 바꾸기', name, v => S.nameProblem(v, name));
                    if (!to) return;
                    const p = progress('이름 바꾸는 중');
                    try {
                        const clean = await S.rename(name, to);
                        if (undoTo === name) undoTo = to;
                        fresh = fresh.map(n => n === name ? to : n);
                        themes = S.list();
                        p.end(); end(); await draw(true);
                        clean ? say('이름을 바꿨어요.') : say('새 이름으로 저장했지만 옛 이름 테마가 남아 있어요.', 'warning');
                    } catch (e) { p.end(); console.error('[bookcafe]', e); say('이름을 바꾸지 못했어요. 원래 테마는 그대로 있어요.', 'error'); }
                }),
                quick('plus', W.unit, `${W.unit}에 넣기`, () => { next = () => shelfSheet([name]); end(); }),
                quick('save', '받기', '파일로 받기', () => saveFiles([name])),
                quick('trash', '지우기', '테마 지우기', async () => { if (await removePicked([name])) end(); }, '.warn')),
            h('div.block', {}, h('h4', {}, '테마 속 그림'),
                h('p', {}, list[0].add ? '그림 자리가 없는 테마예요.\n대신 채팅 뒤에 배경 그림을 넣을 수 있어요.' : '이 테마 화면에 나오는 그림이에요.\n바꾼 그림은 테마에 같이 저장돼요.'), ...rows, h('div.acts', {}, save1, save2)),
            h('div.block', {}, h('h4', {}, W.color), h('p', {}, `${W.colorHelp}\n‘+’로 직접 고를 수도 있어요.`), colorRow),
            W.photo && h('div.block', {}, h('h4', {}, W.photo), h('p', {}, W.photoHelp), photos));
        return card;
    });
    next?.();
}

// ---------- chip photos ----------
function removePhoto(name, src) {
    const { photos } = S.settings();
    photos[name] = photos[name].filter(p => p !== src);
    if (!photos[name].length) delete photos[name];
    S.dropPhoto(src); S.save();
}
/** The middle of a picture, in the shape of a chip. */
async function middle(file) {
    const { width, height } = await createImageBitmap(file), k = Math.min(width / artSize[0], height / artSize[1]), w = artSize[0] * k, hi = artSize[1] * k;
    return { x: (width - w) / 2, y: (height - hi) / 2, w, h: hi };
}
/** Choose the part that shows on the chip: the frame stays, the picture moves under it.
 *  Gives { x, y, w, h, fit } (with `rest` when the others should be cut by themselves), null (cannot be shown) or undefined (stopped). */
async function cutter(file, name, nth, total, again) { // again: the fit it had
    const url = URL.createObjectURL(file), img = h('img', { src: url, alt: '', draggable: false });
    try { await img.decode(); } catch { URL.revokeObjectURL(url); return null; }
    const [aw, ah] = artSize, k = 236 / ah, fw = aw * k, fh = 236, iw = img.naturalWidth, ih = img.naturalHeight, least = Math.max(fw / iw, fh / ih), MAX = 5;
    const start = again || [.5, .5, 1, K.shows];
    let x = iw * start[0], y = ih * start[1], zoom = start[2], shows = start[3]; // x, y: the point of the picture in the middle of the frame
    const part = await sheet(end => {
        const t = themes.find(o => o.name === name) || { name }, slide = h('input', { type: 'range', min: 1, max: MAX, step: .01, value: zoom });
        const much = h('input', { type: 'range', min: 0, max: 100, step: 1, value: shows, oninput: () => { shows = +much.value; veil(); } });
        const cover = h('div.art.photo', { style: `${dye(t)}width:${aw}px;height:${ah}px;transform:scale(${k})` }, h('b', {}, h('span', {}, name)), h('u'));
        const stage = h('div.cut', { tabIndex: 0, 'aria-label': '사진 위치. 화살표 키로 옮겨요.' }, img, h('div.hole', { style: `width:${fw}px;height:${fh}px` }, cover));
        const veil = () => { for (const [k, v] of Object.entries(K.veil(shows))) cover.style.setProperty(k, v); };
        veil();
        const put = () => {
            const s = least * zoom, mx = fw / 2 / s, my = fh / 2 / s;
            x = Math.min(Math.max(x, mx), Math.max(mx, iw - mx)); y = Math.min(Math.max(y, my), Math.max(my, ih - my));
            img.style.transform = `translate(${-x * s}px,${-y * s}px) scale(${s})`;
            slide.value = zoom;
        };
        /** Zooms around a point, given from the middle of the frame. */
        const scale = (to, px = 0, py = 0) => { const a = least * zoom; zoom = Math.min(MAX, Math.max(1, to)); const b = least * zoom; x += px / a - px / b; y += py / a - py / b; put(); };
        const from = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
        const fingers = new Map();
        stage.onpointerdown = e => { if (e.button) return; stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, from(e)); };
        stage.onpointermove = e => {
            const was = fingers.get(e.pointerId); if (!was) return;
            const now = from(e), s = least * zoom, other = [...fingers].find(([id]) => id !== e.pointerId)?.[1], n = fingers.size > 1 ? 2 : 1;
            x -= (now[0] - was[0]) / s / n; y -= (now[1] - was[1]) / s / n;
            fingers.set(e.pointerId, now);
            const gap = p => Math.hypot(p[0] - other[0], p[1] - other[1]);
            other ? scale(zoom * gap(now) / (gap(was) || 1), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2) : put();
        };
        stage.onpointerup = stage.onpointercancel = e => fingers.delete(e.pointerId);
        stage.addEventListener('wheel', e => { e.preventDefault(); scale(zoom * Math.exp(-e.deltaY / 500), ...from(e)); }, { passive: false });
        stage.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); x += d[0] * 8 / least / zoom; y += d[1] * 8 / least / zoom; put(); } };
        slide.oninput = () => scale(+slide.value);
        put();
        const done = rest => { const s = least * zoom; end({ x: x - fw / 2 / s, y: y - fh / 2 / s, w: fw / s, h: fh / s, rest, fit: [x / iw, y / ih, zoom, shows].map(v => +v.toFixed(4)) }); };
        return h('div.card', {}, h('div.top', {}, h('h3', {}, '칩에 보일 부분', total > 1 && h('small', {}, ` ${nth + 1} / ${total}`)), ico('x', '그만두기', () => end())),
            h('p', {}, '사진을 움직여서 자리를 맞춰요.'), stage,
            h('div.dials', {}, h('label', {}, '크기', slide), h('label', {}, '보이는 정도', much)),
            h('div.acts', {}, total - nth > 1 && h('button.plain', { onclick: () => done(true) }, '나머지는 가운데로'), h('button.main', { onclick: () => done(false) }, again ? '이렇게 바꾸기' : '이렇게 넣기')));
    });
    URL.revokeObjectURL(url);
    return part;
}
/** One photo as large as the screen allows. `changed` redraws whatever is behind it. */
function viewer(name, at, changed) {
    const all = () => S.settings().photos[name] || [];
    sheet(end => {
        const count = h('b'), stage = h('div.stage'), acts = h('div.acts');
        const show = () => {
            const n = all().length, src = all()[at], small = h('img', { src, alt: `${name} 칩 사진 ${at + 1}`, draggable: false });
            const large = S.bigPhoto(src);
            count.textContent = n > 1 ? `${at + 1} / ${n}` : name;
            stage.replaceChildren(small);
            if (large !== src) { const pic = h('img', { alt: small.alt, draggable: false, onload: () => small.isConnected && small.replaceWith(pic) }); pic.src = large; } // the small one stays until the large one is here
            for (const b of [prev, next]) b.hidden = n < 2;
            acts.replaceChildren(h('button.plain.warn', { onclick: () => { removePhoto(name, src); changed(); if (!all().length) return end(); at = Math.min(at, all().length - 1); show(); } }, '사진 빼기'),
                h('button.plain', { onclick: async () => {
                    let p;
                    try {
                        const file = await S.photoFile(src), part = await cutter(file, name, 0, 1, S.fitOf(src) || [.5, .5, 1, K.shows]);
                        if (!part) return;
                        p = progress('사진 맞추는 중');
                        await S.recut(name, src, file, part); S.save(); changed(); show();
                        say('칩에 보이는 모습을 바꿨어요.');
                    } catch (e) { console.error('[bookcafe]', e); say('사진을 맞추지 못했어요.', 'error'); } finally { p?.end(); }
                } }, '맞추기'),
                h('button.main', { disabled: at === 0, onclick: () => { const l = all(); l.unshift(l.splice(at, 1)[0]); at = 0; S.save(); changed(); show(); } }, at ? `${W.cover}에 쓰기` : `${W.cover}에 쓰는 중`));
        };
        const step = d => { const n = all().length; if (n > 1) { at = (at + d + n) % n; show(); } };
        const prev = ico('left', '이전 사진', () => step(-1)), next = ico('right', '다음 사진', () => step(1)), shut = ico('x', '닫기', () => end());
        let from = null, swiped = false;
        stage.onpointerdown = e => { from = e.isPrimary ? e.clientX : null; swiped = false; };
        stage.onpointerup = e => { const d = from === null ? 0 : e.clientX - from; from = null; if (Math.abs(d) > 45) { swiped = true; step(d < 0 ? 1 : -1); } };
        stage.onpointercancel = () => { from = null; };
        stage.onclick = e => { if (!swiped && e.target === stage) end(); };
        show();
        setTimeout(() => shut.focus({ preventScroll: true }));
        return h('div.viewer', { role: 'dialog', 'aria-label': '칩 사진 크게 보기', onkeydown: e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); } },
            h('div.line', {}, prev, count, next, shut), stage, acts);
    }, '.full');
}

// ---------- small windows ----------
function sheet(build, cls = '') {
    return new Promise(done => {
        const back = root.activeElement;
        const box = h(`div.sheet${cls}`);
        const end = v => { if (!box.isConnected) return; box.remove(); back?.isConnected && back.focus?.({ preventScroll: true }); done(v); };
        box.end = end;
        box.append(build(end));
        box.onclick = e => { if (e.target === box) end(); };
        // A window opened while trying a theme stands on its own.
        (room.parentNode.hidden ? root : room).append(box);
    });
}
const ask = (title, text, buttons) => sheet(end => h('div.card', { role: 'alertdialog' }, h('h3', {}, title), h('p', { style: 'white-space:pre-line' }, text),
    h('div.acts', {}, buttons.map(([t, v, main]) => h(main ? 'button.main' : 'button.plain', { onclick: () => end(v) }, t)))));
const askText = (title, value, check) => sheet(end => {
    const input = h('input', { value, maxLength: 100 }), note = h('p.warn', { hidden: true, role: 'alert' });
    const go = () => { const v = input.value.trim(), bad = check(v); if (bad) { note.textContent = bad; note.hidden = false; input.focus(); } else end(v); };
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) go(); };
    setTimeout(() => { input.focus(); input.select(); }, 30);
    return h('div.card', {}, h('h3', {}, title), h('div.field', {}, input), note, h('div.acts', {}, h('button.plain', { onclick: () => end() }, '그만두기'), h('button.main', { onclick: go }, '저장')));
});
function progress(text) {
    const title = h('h3', {}, text), num = h('p', {}, ' '), bar = h('i');
    const box = h('div.sheet.busy', {}, h('div.card', { role: 'status' }, title, h('div.meter', {}, bar), num));
    box.end = () => { /* cannot be closed half way */ };
    (room.parentNode.hidden ? root : room).append(box);
    return {
        set: (i, n) => { num.textContent = n > 1 ? `${n}개 중 ${Math.min(i + 1, n)}번째` : ' '; bar.style.transform = `scaleX(${n ? i / n : 0})`; },
        title: t => { title.textContent = t; }, hide: v => { box.hidden = v; }, end: () => box.remove(),
    };
}

// ---------- open / close ----------
function close() {
    dyed.clear();
    if (root.querySelector('.busy')) return;
    sortCache = null;
    job++; // stop drawing
    watch();
    removeEventListener('resize', onSize);
    host.remove();
    document.removeEventListener('keydown', onKey, true);
    books.clear(); listBox.replaceChildren();
    fresh = []; query = ''; undoTo = null; picking = null; tone = ''; packs.clear();
}
function onKey(e) {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    e.stopPropagation(); e.preventDefault();
    const top = [...root.querySelectorAll('.sheet')].pop();
    top ? top.end() : picking ? pick(null) : tools.classList.contains('seeking') ? seek(false) : close();
}

// ---------- choosing the look ----------
function lookSheet() {
    let next = null;
    const now = chosen(), some = order.slice(0, 12).map(n => themes.find(t => t.name === n)).filter(Boolean).map(t => L.dyes(L.colors(t.look), S.settings().colors[t.name]));
    const sample = v => h(`span.sample.s-${v}`, {}, ...some.slice(0, v === 'book' ? 9 : 6).map(d => h('i', { style: `--c:rgb(${d.cloth.join()});--a:rgb(${d.label.join()});--m:rgb(${d.mid.join()})` })));
    sheet(end => h('div.card', {}, h('h3', {}, '보는 모양'), h('p', {}, `테마와 ${W.unit}, 즐겨찾기, 사진은 그대로예요.`),
        h('div.kinds', {}, LOOKS.map(([v, name]) => h('button.kind', { 'aria-pressed': v === now, onclick: () => { next = v; end(); } }, sample(v), h('b', {}, name), h('small', {}, v === now ? '지금 모양' : '')))),
        K.names && nameRow(),
        h('div.acts', {}, h('button.plain', { onclick: () => end() }, '닫기')))).then(() => { if (next && next !== now) wear(next); });
}
function nameRow() {
    const row = h('div.kinds.letters');
    for (const [k, [label, family, url]] of Object.entries(K.names)) {
        addFont(family, url, 700);
        row.append(h('button.kind', { 'data-k': k, onclick: () => { S.settings().names = k; S.save(); nameFont(); show();
            const at = listBox.scrollTop; lay(() => at); } }, h('b', { style: `font-family:"${family}",sans-serif` }, label)));
    }
    const show = () => row.childNodes.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === nameKey()));
    show();
    return h('div.block', {}, h('h4', {}, '책등 글씨'), row);
}
async function wear(v) {
    const count = room.querySelector('h1 small');
    count.textContent = '바꾸는 중…';
    try { await fetchLook(v); } catch (e) { console.error('[bookcafe]', e); count.textContent = `${themes.length}개`; return say('모양을 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.', 'error'); }
    if (!host?.isConnected) return;
    const keep = [fresh, query, undoTo], given = sharedState;
    S.settings().skin = v; S.save();
    close();
    [fresh, query, undoTo] = keep;
    await open(given);
}

function addFont(family, url, weight) {
    const id = `bookcafe_font_${family.replace(/ /g, '_')}`;
    if (!document.getElementById(id)) document.head.append(h('style', { id, textContent: `@font-face{font-family:"${family}";src:url("${url}") format("woff2");font-weight:${weight};font-display:swap}` }));
}
/** The lettering on spines, for looks that offer a choice. */
const nameKey = () => K.names[S.settings().names] ? S.settings().names : Object.keys(K.names)[0];
function nameFont() {
    widths.clear();
    if (!K.names) return;
    const [, family, url] = K.names[nameKey()];
    addFont(family, url, 700);
    host.style.setProperty('--names', `"${family}"`);
}

let sharedState;
export async function open(shared) {
    K = await fetchLook(chosen()); W = K.words; sharedState = shared;
    S.share(shared);
    if (host?.isConnected) return;
    host = h('div', { id: 'bookcafe_panel' });
    host.style.cssText = 'display:block!important;position:fixed!important;inset:0!important;z-index:30000!important;pointer-events:none!important;margin:0!important;padding:0!important;transform:none!important;filter:none!important;opacity:1!important;visibility:visible!important;background:none!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important';
    root = host.attachShadow({ mode: 'open' });
    // Typing here must not trigger SillyTavern's own shortcuts.
    for (const k of ['keydown', 'keyup', 'keypress', 'click', 'mousedown', 'touchstart', 'pointerdown']) host.addEventListener(k, e => e.stopPropagation(), { passive: true });
    const css = h('style', { textContent: sharedCss + K.css() });

    listBox = h('div.list', {}, h('div.none', {}, '테마를 가져오는 중이에요.'));
    listBox.addEventListener('scroll', more, { passive: true });
    let timer;
    searchBox = h('input', { value: query, placeholder: '이름 찾기', type: 'text', 'aria-label': '테마 이름 찾기', oninput: () => { clearTimeout(timer); timer = setTimeout(() => { query = searchBox.value.trim(); draw(); }, 180); } });
    const picked = f => () => f([...picking]);
    pickBar = h('div.pickbar', { hidden: true }, h('strong'),
        K.holdToPick && h('button.plain.edit-one', { onclick: picked(([name]) => detail(name)) }, '편집'),
        h('button.plain', { onclick: picked(removePicked) }, '지우기'), h('button.plain', { onclick: picked(saveFiles) }, '파일로 받기'), h('button.main', { onclick: picked(shelfSheet) }, `${W.unit}에 넣기`));
    const tab = (v, t) => h('button', { 'data-v': v, onclick: () => { S.view(v); draw(); } }, t);
    room = h('div.room', { role: 'dialog', 'aria-label': W.name },
        h('div.head', {}, h('h1', {}, W.name, h('small')), h('button.quiet.picker', { onclick: () => pick(picking ? null : new Set()) }, '고르기'), h('button.main', { onclick: () => chooseFiles('', true, addFiles) }, [h('span', { icon: K.holdToPick ? 'upload' : 'up' }), '올리기']), ico('x', '닫기', close)),
        tools = h('div.tools', {}, h('div.tabs', {}, tab('name', '가나다순'), tab('series', '테마별'), tab('color', '색깔별'), tab('mine', `내 ${W.unit}`)), toneButton(), ico('find', '이름 찾기', () => seek(true), 'plain.seek'), h('label.find', {}, h('span', { icon: 'find' }), searchBox, ico('x', '찾기 닫기', e => { e.preventDefault(); seek(false); }, 'unseek')), h('button.plain.looks', { onclick: lookSheet, title: '보는 모양', 'aria-label': '보는 모양 바꾸기' }, [h('span', { icon: 'look' }), h('b', {}, '모양')])),
        listBox, pickBar);
    room.ondragover = e => e.preventDefault();
    room.ondrop = e => { e.preventDefault(); if (e.dataTransfer.files.length && !root.querySelector('.busy')) addFiles([...e.dataTransfer.files]); };
    peekBar = h('div.peek', { hidden: true });
    const veil = h('div.veil', { onclick: e => { if (e.target === veil && !root.querySelector('.sheet')) close(); } }, room);
    if (query) tools.classList.add('seeking');
    dress();
    root.append(css, veil, peekBar);
    addFont(K.font[0], /^https/.test(K.font[1]) ? K.font[1] : here(K.font[1]), K.font[2]);
    nameFont();
    let wide = innerWidth, sizing;
    onSize = () => { clearTimeout(sizing); sizing = setTimeout(() => { if (innerWidth !== wide) { wide = innerWidth; draw(true); } }, 250); };
    addEventListener('resize', onSize);
    document.body.append(host);
    document.addEventListener('keydown', onKey, true);
    try {
        themes = S.list();
        await draw();
        // Books stand on the shelf at once. Themes seen for the first time get their colours when the server has answered.
        const count = room.querySelector('h1 small'), news = S.unread();
        if (news) count.textContent = '색 읽는 중…';
        S.learn().then(changed => {
            if (!host?.isConnected) return;
            if (news) count.textContent = `${themes.length}개`;
            if (!changed) return;
            const fresh_ = new Map(S.list().map(t => [t.name, t.look]));
            themes.forEach(t => { t.look = fresh_.get(t.name) || t.look; });
            if (K.windowRows && !tone && ['name','mine'].includes(S.view())) {
                // Colour discovery cannot move books in these two views.
                books.forEach(copies => copies.forEach(tint));
                toneState();
            } else draw(true);
        }).catch(e => { console.warn('[bookcafe]', e); if (news && host?.isConnected) count.textContent = `${themes.length}개`; });
    } catch (e) { host.remove(); removeEventListener('resize', onSize); document.removeEventListener('keydown', onKey, true); throw e; }
}
