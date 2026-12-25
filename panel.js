// The bookshelf screen. It lives in a shadow root, so a theme's Custom CSS can never break it.
const V = new URL(import.meta.url).search;
const [S, L, A] = await Promise.all(['store', 'look', 'art'].map(f => import(`./${f}.js${V}`)));
const FONT = new URL(`./font/cafe.woff2${V}`, import.meta.url).href;

const I = {
    x: '<path d="M18 6 6 18M6 6l12 12"/>', up: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>', find: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>', ok: '<path d="M20 6 9 17l-5-5"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', back: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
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
const heart = get => { const b = ico('heart', '즐겨찾기', () => paint(toggleFav(get()))); const paint = on => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; b.sync = () => paint(S.settings().fav.includes(get())); b.sync(); return b; };
const say = (m, kind = 'success') => toastr[kind](m, '북카페');

let host, root, room, listBox, searchBox, pickBar, peekBar, hero, shelfCase;
let themes = [], groups = [], order = [], fresh = [], query = '';
let picking = null; // Set of names while choosing several
let undoTo = null, unsavedOk = false;
let job = 0; // a newer drawing cancels an older one
const books = new Map();

// ---------- day or night ----------
function dress() {
    const text = getComputedStyle(document.documentElement).getPropertyValue('--SmartThemeBodyColor').trim() || '#ddd';
    const day = L.light(text) < .5; // dark letters mean a light theme
    host.classList.toggle('day', day);
    host.classList.toggle('night', !day);
}

// ---------- one book ----------
function tint(b, p) {
    const d = L.dyes(p, S.settings().colors[b.t.name]);
    A.paintSpine(b.cloth, b.shape, d, b.photo);
    b.el.style.color = d.title[b.photo ? 'cloth' : A.surface(b.shape.kind)];
    if (b.photo) b.title.style.background = `rgb(${d.cloth.join()})`;
}

function drawCover(b) {
    const photo = S.settings().photos[b.t.name]?.[0];
    b.photo = !!photo;
    b.el.classList.toggle('photo-spine', b.photo);
    b.el.style.backgroundImage = photo ? `url("${photo}")` : '';
    b.title.style.background = '';
    tint(b, L.quick(b.t));
    if (b.t.custom_css) { waiting.push(b); work(); }
}

// Colours from Custom CSS are filled in while the browser has nothing else to do.
const waiting = [];
let working = false;
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(() => f({ timeRemaining: () => 6 }), 30);
function work() {
    if (working) return;
    working = true;
    idle(function step(d) {
        do { const b = waiting.shift(); if (b?.el.isConnected) tint(b, L.paint(b.t)); }
        while (waiting.length && d.timeRemaining() > 5);
        if (waiting.length) idle(step); else working = false;
    });
}

function book({ t, shape }) {
    const cloth = h('canvas'), title = h('b', {}, t.name);
    title.style.cssText = `top:${shape.top}px;height:${shape.h * 2 - shape.top - shape.end}px`;
    const el = h('button.spine', { 'aria-label': `${t.name} 테마로 바꾸기`, title: t.name }, cloth, title, h('u'));
    el.style.width = `${shape.w * 2}px`; el.style.height = `${shape.h * 2}px`;
    const b = { t, el, shape, cloth, title };
    if (S.settings().fav.includes(t.name)) el.classList.add('fav');
    if (t.name === S.current()) el.classList.add('now');
    if (picking?.has(t.name)) el.classList.add('picked');
    el.onclick = () => picking ? togglePick(t.name) : choose(t.name);
    el.oncontextmenu = e => { e.preventDefault(); if (!picking) detail(t.name); }; // a long press on phones
    drawCover(b);
    books.has(t.name) ? books.get(t.name).push(b) : books.set(t.name, [b]);
    return b;
}
function divider(g) {
    return h(`button.card-tab${g.title.length > 3 ? '.long' : ''}`, { 'aria-label': `${g.title}, ${g.items.length}개`, onclick: () => {
        const names = g.items.map(t => t.name);
        picking ? pick(new Set([...picking, ...names])) : sectionMenu(g, names);
    } }, h('b', {}, g.title), h('small', {}, String(g.items.length)));
}
function drawHero() {
    const name = S.current();
    hero.replaceChildren(h('div.talk', {}, h('div', {}, h('p', {}, '지금 쓰는 테마'), h('h2', {}, name || '없음')), name && themes.some(t => t.name === name) && h('button.plain', { onclick: () => detail(name) }, '꾸미기')));
}
const eachBook = (name, f) => books.get(name)?.forEach(f);

// ---------- the shelves ----------
async function arrange() {
    const s = S.settings(), by = new Map(themes.map(t => [t.name, t]));
    const words = query.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
    const pass = t => words.every(w => t.name.normalize('NFC').toLowerCase().includes(w));
    const sorted = [...themes].sort((a, b) => L.sorter.compare(a.name, b.name));
    const pull = list => list.map(n => by.get(n)).filter(Boolean);
    let out;
    if (s.view === 'series') out = await L.series(sorted);
    else if (s.view === 'color') {
        // Reading every theme's CSS takes a moment the first time, so it is done in small bites.
        const m = new Map(L.RAINBOW.map(k => [k, []]));
        let t0 = performance.now();
        for (const t of sorted) {
            const { key } = L.dyes(L.paint(t), s.colors[t.name]);
            m.get(L.family(key)).push([t, key]);
            if (performance.now() - t0 > 8) { await L.breathe(); t0 = performance.now(); }
        }
        const turn = h => (h + 340) % 360; // red comes first
        out = [...m].filter(([, v]) => v.length).map(([title, v]) => ({ title, items: v.sort(([, a], [, b]) => (['흰색', '회색', '검정'].includes(title) ? turn(a.ah) - turn(b.ah) : Math.round((turn(a.h) - turn(b.h)) / 12) || a.l - b.l)).map(([t]) => t) }));
    }
    else if (s.view === 'mine') {
        out = [...s.shelves.map(x => ({ title: x.name, shelf: x, items: pull(x.items) })), { title: '즐겨찾기', items: pull(s.fav) }, { title: '최근에 쓴 테마', items: pull(s.recent) }]
            .filter(g => g.items.length || g.shelf);
    } else {
        const m = new Map();
        for (const t of sorted) { const k = L.initial(t.name); m.has(k) ? m.get(k).push(t) : m.set(k, [t]); }
        const rank = k => /[ㄱ-ㅎ]/.test(k) ? 0 : /^[A-Z]$/.test(k) ? 1 : k === '0-9' ? 2 : 3;
        out = [...m].map(([title, items]) => ({ title, items })).sort((a, b) => rank(a.title) - rank(b.title) || L.sorter.compare(a.title, b.title));
    }
    if (fresh.length) out.unshift({ title: '방금 올린 테마', items: pull(fresh) });
    if (words.length) out = out.map(g => ({ ...g, items: g.items.filter(pass) })).filter(g => g.items.length);
    return out;
}

async function draw(keepScroll = false) {
    const mine = ++job, at = listBox.scrollTop;
    room.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.settings().view));
    const slow = setTimeout(() => { room.querySelector('h1 small').textContent = '정리하는 중…'; }, 150);
    const next = await arrange();
    clearTimeout(slow);
    if (mine !== job) return;
    groups = next;
    order = [...new Set(groups.flatMap(g => g.items.map(t => t.name)))];
    books.clear(); waiting.length = 0; watch();
    room.querySelector('h1 small').textContent = `${themes.length}개`;
    hero = h('div.hero', { hidden: !!query });
    shelfCase = h('div.case');
    listBox.replaceChildren(hero, shelfCase);
    drawHero();
    if (S.settings().view === 'mine' && !query && !S.settings().shelves.length) {
        shelfCase.append(h('div.note', {}, '마음대로 묶는 책장이에요. 테마를 여러 개 고른 뒤 ‘책장에 넣기’를 누르면 만들어져요.', h('button.main', { onclick: () => { S.settings().view = 'name'; S.save(); draw().then(() => pick(new Set())); } }, '테마 고르기')));
    } else if (!groups.length) shelfCase.append(h('div.note', {}, query ? `‘${query}’가 들어간 테마가 없어요.` : '아직 테마가 없어요. ‘올리기’로 넣어 주세요.'));

    // Books are packed onto boards by width. A board is filled only while it is near the screen.
    const room_ = shelfCase.clientWidth - A.POST * 2 - 12, rows = [];
    let row = null, left = 0;
    const board = () => { row = { things: [] }; left = room_; rows.push(row); };
    const put = (thing, w) => { if (!row || left < w) { if (row) row.left = left; board(); } row.things.push(thing); left -= w; };
    for (const g of groups) {
        if (g.shelf || S.settings().view === 'mine') { if (row) row.left = left; row = null; }
        // A divider never stands alone at the end of a board.
        if (row && left < A.CARD + 52 && g.items.length) { row.left = left; row = null; }
        put({ g }, A.CARD);
        for (const t of g.items) { const shape = A.shape(t.name, L.key(t.name)); put({ t, shape }, shape.w * 2); }
    }
    if (row) row.left = left;
    const parts = document.createDocumentFragment();
    rows.forEach((x, n) => {
        const el = h('div.board');
        const fit = A.PROPS.filter(([, w]) => w + 10 <= x.left);
        x.prop = fit.length ? fit[(n * 5 + 2) % fit.length][0] : '';
        x.full = false; x.books = [];
        shelves.set(el, x);
        parts.append(el);
    });
    // A nearly empty bookcase still looks lived in.
    for (let n = rows.length; n && n < 3; n++) parts.append(h('div.board', { innerHTML: `<span class="prop p-${A.PROPS[(n * 3) % A.PROPS.length][0]}"></span>` }));
    shelfCase.append(parts);
    listBox.scrollTop = keepScroll ? at : 0;
    for (const el of shelves.keys()) watcher.observe(el);
}

const shelves = new Map(), queue = new Set();
let watcher, filling = false;
function watch() {
    watcher?.disconnect();
    shelves.clear(); queue.clear();
    watcher = new IntersectionObserver(list => {
        for (const e of list) {
            const x = shelves.get(e.target);
            if (!x) continue;
            if (e.isIntersecting) { if (!x.full) queue.add(e.target); } else { queue.delete(e.target); if (x.full) empty(e.target, x); }
        }
        if (!filling && queue.size) fillNext();
    }, { root: listBox, rootMargin: '900px 0px' });
}
function empty(row, x) {
    x.full = false;
    for (const b of x.books) {
        const left = (books.get(b.t.name) || []).filter(o => o !== b);
        left.length ? books.set(b.t.name, left) : books.delete(b.t.name);
    }
    row.replaceChildren();
}
/** One piece of shelf per frame, nearest to the screen first. */
function fillNext() {
    filling = true;
    const mid = listBox.scrollTop + listBox.clientHeight / 2;
    let row = null, best = Infinity;
    for (const r of queue) { const d = Math.abs(r.offsetTop + r.offsetHeight / 2 - mid); if (d < best) { best = d; row = r; } }
    queue.delete(row);
    const x = row && shelves.get(row);
    if (x && row.isConnected) {
        x.full = true;
        x.books = [];
        row.replaceChildren(...x.things.map(o => { if (o.g) return divider(o.g); const b = book(o); x.books.push(b); return b.el; }), ...(x.prop ? [h(`span.prop.p-${x.prop}`)] : []));
    }
    if (queue.size) requestAnimationFrame(fillNext); else filling = false;
}

function sectionMenu(g, names) {
    let next = null;
    sheet(end => {
        const go = f => () => { next = f; end(); };
        return h('div.card', {}, h('h3', {}, g.title), h('p', {}, `테마 ${names.length}개`), h('div.opts', {},
            names.length > 0 && h('button.opt', { onclick: go(() => pick(new Set(names))) }, h('span', {}, '모두 고르기')),
            g.shelf && h('button.opt', { onclick: go(() => renameShelf(g.shelf)) }, h('span', {}, '책장 이름 바꾸기')),
            g.shelf && h('button.opt', { onclick: go(() => removeShelf(g.shelf)) }, h('span.warn', {}, '책장 없애기'))), h('div.acts', {}, h('button.plain', { onclick: () => end() }, '닫기')));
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
    if (unsavedOk || !await S.hasUnsaved()) return true;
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
}

function change(name) {
    if (!S.apply(name)) return void say('이 테마를 찾지 못했어요. 새로고침한 뒤 다시 해 주세요.', 'error');
    unsavedOk = false;
    dress(); markNow();
}

async function choose(name) {
    if (!await guard()) return;
    undoTo ??= S.current();
    change(name);
    peek(name);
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
        h('div.acts', {}, undo, h('button.plain', { onclick: finish(() => { peekBar.hidden = true; room.parentNode.hidden = false; }) }, '책장 보기'), h('button.main', { onclick: finish(close) }, '이걸로 할게요')));
    peekBar.hidden = false;
}

// ---------- choosing several ----------
function pick(set) {
    picking = set;
    room.classList.toggle('picking', !!set);
    root.querySelectorAll('.spine').forEach(e => e.classList.remove('picked'));
    set?.forEach(n => eachBook(n, b => b.el.classList.add('picked')));
    pickBar.hidden = !set;
    room.querySelector('.picker').textContent = set ? '고르기 끝' : '고르기';
    countPick();
}
function togglePick(name) {
    picking.has(name) ? picking.delete(name) : picking.add(name);
    eachBook(name, b => b.el.classList.toggle('picked', picking.has(name)));
    countPick();
}
function countPick() {
    if (!picking) return;
    pickBar.querySelector('strong').textContent = picking.size ? `${picking.size}개 골랐어요` : '테마를 눌러 고르세요';
    pickBar.querySelectorAll('button').forEach(b => { b.disabled = !picking.size; });
}

function shelfSheet(list) {
    const s = S.settings();
    const box = h('div.opts');
    const input = h('input', { placeholder: '새 책장 이름', maxLength: 40 });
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
    sheet(end => h('div.card', {}, h('h3', {}, list.length > 1 ? `테마 ${list.length}개를 넣을 책장` : `‘${list[0]}’를 넣을 책장`), h('p', {}, '한 번 더 누르면 책장에서 빠져요. 테마는 지워지지 않아요.'), box,
        h('div.field', {}, input, h('button.plain', { onclick: add }, '만들기')), h('div.acts', {}, h('button.main', { onclick: () => end() }, '다 됐어요'))))
        .then(() => { if (picking) pick(null); draw(true); });
}

async function renameShelf(x) {
    const name = await askText('책장 이름 바꾸기', x.name, v => !v ? '이름을 써 주세요.' : v !== x.name && S.settings().shelves.some(o => o.name === v) ? '같은 이름의 책장이 있어요.' : '');
    if (name) { x.name = name; S.save(); draw(true); }
}
async function removeShelf(x) {
    if (!await ask(`‘${x.name}’ 책장을 없앨까요?`, '안에 있는 테마는 지워지지 않아요.', [['그만두기', 0], ['책장 없애기', 1, true]])) return;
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
        let { add, copies, renamed } = S.plan(read.themes);
        const outside = add.filter(S.hasImport);
        if (outside.length) {
            p.hide(true);
            const a = await ask('바깥 주소를 쓰는 테마가 있어요', `${outside.length}개 테마가 글꼴 같은 파일을 인터넷에서 불러와요(@import). 믿을 만한 곳에서 받은 테마면 같이 올려도 돼요.`, [['그 테마는 빼기', 1], ['같이 올리기', 2, true]]);
            p.hide(false);
            if (a !== 2) add = add.filter(t => !S.hasImport(t));
        }
        p.title('책장에 꽂는 중');
        const { done, failed } = add.length ? await S.addAll(add, p.set) : { done: [], failed: [] };
        const notes = [];
        if (copies) notes.push(`똑같은 테마 ${copies}개는 이미 있어서 건너뛰었어요.`);
        if (renamed) notes.push(`이름이 겹친 ${renamed}개는 뒤에 번호를 붙였어요.`);
        if (failed.length) notes.push(`${failed.length}개는 서버에 저장되지 않았어요: ${failed.slice(0, 5).join(', ')}`);
        if (read.bad.length) notes.push(`테마가 아니거나 읽을 수 없는 파일 ${read.bad.length}개는 뺐어요: ${read.bad.slice(0, 5).join(', ')}`);
        p.end();
        if (done.length) {
            fresh = done;
            query = searchBox.value = '';
            themes = await S.load();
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
    let next = null;
    await sheet(end => {
        const t = S.get(name), css = t.custom_css || '';
        const list = S.slots(css), urls = [], files = [];
        const card = h('div.card.wide');
        const photos = h('div.photos');
        const drawPhotos = () => photos.replaceChildren(...(s.photos[name] || []).map((src, i) => h('div.photo', {}, h('img', { src, alt: '', loading: 'lazy' }), i === 0 && h('em', {}, '표지'),
            i > 0 && h('button', { style: 'inset:0;width:auto;height:auto', title: '표지로 쓰기', 'aria-label': '표지로 쓰기', onclick: () => { const l = s.photos[name]; l.unshift(l.splice(i, 1)[0]); S.save(); drawPhotos(); recover(); } }),
            ico('x', '사진 빼기', () => { s.photos[name] = s.photos[name].filter(p => p !== src); if (!s.photos[name].length) delete s.photos[name]; S.save(); S.dropPhoto(src); drawPhotos(); recover(); }, 'd'))),
            h('button.photo', { icon: 'plus', title: '사진 넣기', 'aria-label': '사진 넣기', onclick: () => chooseFiles('image/*', true, async fs => {
                const p = progress('사진 넣는 중'); let bad = 0;
                for (const [i, f] of fs.entries()) { p.set(i, fs.length); try { (s.photos[name] ||= []).push(await S.upload(f, true)); } catch (e) { console.warn('[bookcafe]', e); bad++; } }
                p.end(); S.save(); drawPhotos(); recover();
                if (bad) say(`사진 ${bad}장은 넣지 못했어요.`, 'warning');
            }) }));
        const recover = () => eachBook(name, drawCover);
        drawPhotos();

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
                const made = S.fill(css, list, urls);
                const before = S.current();
                if (as) { await S.saveAs({ ...t, custom_css: made }, as); S.apply(as); } else await S.saveCss(name, made);
                undoTo ??= before === (as || name) ? null : before;
                p.end();
                files.forEach(f => f?.show && URL.revokeObjectURL(f.show));
                themes = await S.load();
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
            const input = h('input', { type: 'color', value: own || hex(L.dyes(p).cloth), 'aria-label': '책 색 직접 고르기', onchange: e => set(e.target.value) });
            colorRow.replaceChildren(h('button.plain', { 'aria-pressed': !own, onclick: () => set('') }, '자동'),
                ...list_.map(c => h('button.dye', { style: `--d:${c}`, title: c, 'aria-label': `책 색 ${c}`, 'aria-pressed': own === c, onclick: () => set(c) })),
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
            return h('div.slot', {}, pic, h('div', {}, h('b', { title: sl.label }, sl.label), state), h('button.plain', { onclick: () => chooseFiles('image/*', false, ([f]) => {
                files[i] = f; urls[i] = null; f.show = URL.createObjectURL(f); show(f.show); state.textContent = '바꿨어요 (저장 전)'; state.className = 'hot'; save1.disabled = save2.disabled = false;
            }) }, sl.url ? '바꾸기' : '넣기'));
        });

        card.append(h('div.top', {}, h('h3', {}, name), heart(() => name), ico('x', '닫기', () => end())),
            h('div.acts', { style: 'justify-content:flex-start' },
                h('button.plain', { onclick: async () => {
                    if (S.current() === name && !await guard()) return;
                    const to = await askText('테마 이름 바꾸기', name, v => S.nameProblem(v, name));
                    if (!to) return;
                    const p = progress('이름 바꾸는 중');
                    try {
                        const clean = await S.rename(name, to);
                        if (undoTo === name) undoTo = to;
                        fresh = fresh.map(n => n === name ? to : n);
                        themes = await S.load();
                        p.end(); end(); await draw(true);
                        clean ? say('이름을 바꿨어요.') : say('새 이름으로 저장했지만 옛 이름 테마가 남아 있어요.', 'warning');
                    } catch (e) { p.end(); console.error('[bookcafe]', e); say('이름을 바꾸지 못했어요. 원래 테마는 그대로 있어요.', 'error'); }
                } }, '이름 바꾸기'),
                h('button.plain', { onclick: () => { next = () => shelfSheet([name]); end(); } }, '책장에 넣기'),
                h('button.plain', { onclick: () => saveFiles([name]) }, '파일로 받기'),
                h('button.plain.warn', { onclick: async () => { if (await removePicked([name])) end(); } }, '지우기')),
            h('div.block', {}, h('h4', {}, '책 색'), h('p', {}, '책장에 꽂힌 책의 색이에요. 테마 색에서 고르거나 ＋로 직접 골라요. 테마는 그대로예요.'), colorRow),
            h('div.block', {}, h('h4', {}, '표지 사진'), h('p', {}, '책등에 보이는 사진이에요. 여러 장 넣고, 눌러서 표지를 바꿔요.'), photos),
            h('div.block', {}, h('h4', {}, '테마 속 그림'), rows.length
                ? [h('p', {}, '화면에 실제로 나오는 그림이에요. 바꾼 그림은 테마에 같이 저장돼요.'), ...rows, h('div.acts', {}, save1, save2)]
                : h('p', {}, '이 테마에는 그림을 넣는 자리가 없어요.')));
        return card;
    });
    next?.();
}

// ---------- small windows ----------
function sheet(build) {
    return new Promise(done => {
        const back = root.activeElement;
        const box = h('div.sheet');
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
    if (root.querySelector('.busy')) return;
    job++; // stop drawing
    watcher?.disconnect(); shelves.clear(); queue.clear();
    removeEventListener('resize', onSize);
    host.remove();
    document.removeEventListener('keydown', onKey, true);
    books.clear(); waiting.length = 0; listBox.replaceChildren();
    fresh = []; query = ''; undoTo = null; picking = null;
}
function onKey(e) {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    e.stopPropagation(); e.preventDefault();
    const top = [...root.querySelectorAll('.sheet')].pop();
    top ? top.end() : picking ? pick(null) : close();
}

export async function open(version) {
    if (host?.isConnected) return;
    host = h('div', { id: 'bookcafe_panel' });
    host.style.cssText = 'display:block!important;position:fixed!important;inset:0!important;z-index:30000!important;pointer-events:none!important;margin:0!important;padding:0!important;transform:none!important;filter:none!important;opacity:1!important;visibility:visible!important;background:none!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important';
    root = host.attachShadow({ mode: 'open' });
    // Typing here must not trigger SillyTavern's own shortcuts.
    for (const k of ['keydown', 'keyup', 'keypress', 'click', 'mousedown', 'touchstart', 'pointerdown']) host.addEventListener(k, e => e.stopPropagation(), { passive: true });
    const css = ['art', 'panel'].map(f => h('link', { rel: 'stylesheet', href: new URL(`./${f}.css?v=${version}`, import.meta.url).href }));
    const ready = Promise.all(css.map(l => new Promise((ok, no) => { l.onload = ok; l.onerror = no; })));

    listBox = h('div.list', {}, h('div.none', {}, '테마를 가져오는 중이에요.'));
    let timer;
    searchBox = h('input', { placeholder: '이름 찾기', type: 'text', 'aria-label': '테마 이름 찾기', oninput: () => { clearTimeout(timer); timer = setTimeout(() => { query = searchBox.value.trim(); draw(); }, 180); } });
    const picked = f => () => f([...picking]);
    pickBar = h('div.pickbar', { hidden: true }, h('strong'), h('button.plain', { onclick: picked(removePicked) }, '지우기'), h('button.plain', { onclick: picked(saveFiles) }, '파일로 받기'), h('button.main', { onclick: picked(shelfSheet) }, '책장에 넣기'));
    const tab = (v, t) => h('button', { 'data-v': v, onclick: () => { S.settings().view = v; S.save(); draw(); } }, t);
    room = h('div.room', { role: 'dialog', 'aria-label': '북카페' },
        h('div.head', {}, h('h1', {}, '북카페', h('small')), h('button.quiet.picker', { onclick: () => pick(picking ? null : new Set()) }, '고르기'), h('button.main', { onclick: () => chooseFiles('', true, addFiles) }, [h('span', { icon: 'up' }), '올리기']), ico('x', '닫기', close)),
        h('div.tools', {}, h('div.tabs', {}, tab('name', '이름별'), tab('series', '테마별'), tab('color', '색깔별'), tab('mine', '내 책장')), h('label.find', {}, h('span', { icon: 'find' }), searchBox)),
        listBox, pickBar);
    room.ondragover = e => e.preventDefault();
    room.ondrop = e => { e.preventDefault(); if (e.dataTransfer.files.length && !root.querySelector('.busy')) addFiles([...e.dataTransfer.files]); };
    peekBar = h('div.peek', { hidden: true });
    const veil = h('div.veil', { onclick: e => { if (e.target === veil && !root.querySelector('.sheet')) close(); } }, room);
    dress();
    root.append(...css, veil, peekBar);
    if (!document.getElementById('bookcafe_font')) document.head.append(h('style', { id: 'bookcafe_font', textContent: `@font-face{font-family:"Galmuri Cafe";font-display:swap;src:url(${FONT}) format("woff2")}` }));
    let wide = innerWidth, sizing;
    onSize = () => { clearTimeout(sizing); sizing = setTimeout(() => { if (innerWidth !== wide) { wide = innerWidth; draw(true); } }, 250); };
    addEventListener('resize', onSize);
    veil.style.visibility = 'hidden';
    document.body.append(host);
    document.addEventListener('keydown', onKey, true);
    try {
        await ready;
        veil.style.visibility = '';
        themes = await S.load();
        await draw();
    } catch (e) { host.remove(); removeEventListener('resize', onSize); document.removeEventListener('keydown', onKey, true); throw e; }
}
