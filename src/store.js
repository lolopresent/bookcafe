// Theme data: reading, adding, removing and switching. No screen code here.
import { study } from './look.js';

const ctx = () => SillyTavern.getContext();
const pu = () => ctx().powerUserSettings;
const select = () => document.getElementById('themes');
const wait = ms => new Promise(r => setTimeout(r, ms));

export function settings() {
    const all = ctx().extensionSettings;
    const s = all.bookcafe ||= {};
    s.fav ||= []; s.recent ||= []; s.shelves ||= []; s.photos ||= {}; s.big ||= {}; s.fit ||= {}; s.colors ||= {};
    return s;
}
export const save = () => ctx().saveSettingsDebounced();

// The open tab is a matter of this device. Kept out of SillyTavern's settings, which are sent to the server whole.
const local = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
let tab = null;
export const view = v => { if (v) { tab = v; local('bookcafe_view', v); } return tab ||= local('bookcafe_view') || 'name'; };

let cache = null; // name -> theme object
const removed = new Set(); // names deleted since the page was loaded; SillyTavern still remembers them

async function post(url, body) {
    const r = await fetch(url, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    return r;
}

export const current = () => pu().theme;
export const names = () => [...select().options].map(o => o.value).filter(Boolean);

/** The only way to read other themes is SillyTavern's whole settings answer, which is big. So it is asked for rarely. */
let asking = null;
export function full(force = false) {
    if (!force && cache && names().every(n => cache.has(n))) return Promise.resolve();
    return asking ||= post('/api/settings/get', {}).then(r => r.json()).then(data => {
        cache = new Map((data.themes || []).filter(t => t?.name).map(t => [t.name, t]));
        asking = null;
    }, e => { asking = null; throw e; });
}

// ---------- what the shelves need to know: a few colours and a fingerprint per theme, remembered on this device ----------
const LOOKS = 'bookcafe_looks2';
let looks = null, looksAt = 0;
function recall() {
    if (looks) return;
    try { const d = JSON.parse(local(LOOKS)); if (d?.v === 1) { looks = new Map(d.m); looksAt = d.at; } } catch { /* read again below */ }
    looks ||= new Map();
}
function remember() { local(LOOKS, JSON.stringify({ v: 1, at: looksAt, m: [...looks] })); }
export function relook(theme) { recall(); looks.set(theme.name, study(theme)); remember(); }

/** Ready at once, without asking the server. */
export function list() { recall(); return names().map(name => ({ name, look: looks.get(name) || null })); }
export const unread = () => { recall(); return names().some(n => !looks.has(n)); };

/** Reads the themes that are not known yet (all of them once a week) in bites that never hold up the screen. */
export async function learn() {
    recall();
    const old = Date.now() - looksAt > 7 * 864e5;
    if (!old && !unread()) return false;
    await full();
    let t0 = performance.now(), changed = false;
    for (const n of names()) {
        if (!old && looks.has(n) || !cache.has(n)) continue;
        const now = study(cache.get(n));
        if (JSON.stringify(now) !== JSON.stringify(looks.get(n))) { looks.set(n, now); changed = true; }
        if (performance.now() - t0 > 7) { await wait(0); t0 = performance.now(); }
    }
    const here = new Set(names());
    for (const n of looks.keys()) if (!here.has(n)) looks.delete(n);
    looksAt = Date.now();
    remember();
    return changed;
}

const KEYS = ['blur_strength', 'main_text_color', 'italics_text_color', 'underline_text_color', 'quote_text_color', 'blur_tint_color', 'chat_tint_color', 'user_mes_blur_tint_color', 'bot_mes_blur_tint_color', 'shadow_color', 'shadow_width', 'border_color', 'font_scale', 'fast_ui_mode', 'waifuMode', 'avatar_style', 'chat_display', 'toastr_position', 'noShadows', 'chat_width', 'timer_enabled', 'timestamps_enabled', 'timestamp_model_icon', 'mesIDDisplay_enabled', 'hideChatAvatars_enabled', 'message_token_count_enabled', 'expand_message_actions', 'enableZenSliders', 'enableLabMode', 'hotswap_enabled', 'custom_css', 'bogus_folders', 'zoomed_avatar_magnification', 'reduced_motion', 'compact_input_area', 'show_swipe_num_all_messages', 'click_to_edit', 'media_display'];
/** One theme in full. The running one is already in memory, so only others may need the server. */
export async function read(name) {
    if (cache?.has(name)) return cache.get(name);
    if (name === current() && state.dirty !== name) {
        const p = pu(), t = { name };
        for (const k of KEYS) if (p[k] !== undefined) t[k] = p[k];
        return t;
    }
    await full();
    return cache.get(name) || { name };
}
export const ready = name => cache?.has(name) || name === current() && state.dirty !== name;

export function option(name) { return [...select().options].find(o => o.value === name); }

export function apply(name) {
    if (!option(name)) return false;
    select().value = name;
    $(select()).trigger('change');
    const s = settings();
    s.recent = [name, ...s.recent.filter(n => n !== name)].slice(0, 12);
    save();
    return true;
}

/** Shared with index.js, which notes when the running theme's CSS is edited by hand and not saved. */
export let state = { dirty: null };
export const share = o => { state = o; };
export const hasUnsaved = () => !!state.dirty && state.dirty === current();

export async function saveCurrent() {
    const p = pu(), name = p.theme;
    if (!name) return;
    document.getElementById('ui-preset-update-button').click();
    // SillyTavern writes the name back as the last step of saving, which tells us it has finished.
    p.theme = null;
    for (let i = 0; i < 400 && p.theme !== name; i++) await wait(25);
    const ok = p.theme === name;
    p.theme = name;
    if (!ok) throw new Error('save timeout');
    state.dirty = null;
    cache?.delete(name);
    const t = await read(name);
    cache?.set(name, t);
    relook(t);
}

// ---------- adding ----------
const looksLikeTheme = t => t && typeof t === 'object' && !Array.isArray(t)
    && ['main_text_color', 'blur_tint_color', 'chat_tint_color', 'custom_css'].filter(k => typeof t[k] === 'string').length >= 2;

let zipLib = null;
const loadZip = () => zipLib ||= window.JSZip ? Promise.resolve(window.JSZip) : new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = '/lib/jszip.min.js';
    s.onload = () => window.JSZip ? ok(window.JSZip) : no(new Error('JSZip'));
    s.onerror = () => { zipLib = null; no(new Error('JSZip')); };
    document.head.append(s);
});

function decodeName(bytes) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return new TextDecoder('euc-kr').decode(bytes); }
}

async function readZip(data, out, depth) {
    const Zip = await loadZip();
    const zip = await Zip.loadAsync(data, { decodeFileName: decodeName });
    for (const f of Object.values(zip.files)) {
        const base = f.name.split('/').pop();
        if (f.dir || f.name.startsWith('__MACOSX') || base.startsWith('.')) continue;
        if (/\.zip$/i.test(base) && depth < 2) await readZip(await f.async('arraybuffer'), out, depth + 1);
        else if (/\.json$/i.test(base)) readText(await f.async('string'), base, out);
        await wait(0);
    }
}

function readText(text, fileName, out) {
    let data;
    try { data = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { out.bad.push(fileName); return; }
    const list = Array.isArray(data) ? data : Array.isArray(data?.themes) ? data.themes : [data];
    let found = 0;
    list.forEach(t => {
        if (!looksLikeTheme(t)) return;
        found++;
        const fallback = fileName.replace(/\.json$/i, '');
        out.themes.push({ ...t, name: String(t.name || fallback) });
    });
    if (!found) out.bad.push(fileName);
}

/** Reads any mix of .json and .zip files. */
export async function readFiles(files, onStep) {
    const out = { themes: [], bad: [] };
    let i = 0;
    for (const f of files) {
        onStep?.(++i, files.length);
        try {
            const head = new Uint8Array(await f.slice(0, 2).arrayBuffer());
            if (head[0] === 0x50 && head[1] === 0x4B) await readZip(await f.arrayBuffer(), out, 0);
            else readText(await f.text(), f.name, out);
        } catch (e) {
            console.warn('[bookcafe]', f.name, e);
            out.bad.push(f.name);
        }
    }
    return out;
}

// Same rules the server uses for file names, so two themes can never overwrite each other's file.
const fileKey = n => n.replace(/[/?<>\\:*|"\x00-\x1f\x80-\x9f]/g, '').replace(/[. ]+$/, '').toLowerCase();
const same = (a, b) => Object.keys(a).every(k => k === 'name' || b[k] === undefined || JSON.stringify(a[k]) === JSON.stringify(b[k]));

/** Decides final names. Exact copies are skipped, other clashes get a number. */
export async function plan(themes) {
    // Contents only matter when a name is already in use.
    const used = new Set(names().map(fileKey));
    if (themes.some(t => used.has(fileKey(t.name.replace(/["\\]/g, '').trim())))) await full();
    const taken = new Map([...(cache?.values() || [])].filter(t => option(t.name)).map(t => [fileKey(t.name), t]));
    for (const n of [...names(), ...removed]) if (!taken.has(fileKey(n))) taken.set(fileKey(n), null);
    const add = [];
    let copies = 0, renamed = 0;
    for (const t of themes) {
        const base = t.name.replace(/["\\]/g, '').trim().slice(0, 100) || '이름 없는 테마';
        let name = fileKey(base) ? base : '이름 없는 테마';
        let n = 1, copy = false;
        const root = name;
        while (taken.has(fileKey(name))) {
            const other = taken.get(fileKey(name));
            if (other && same(t, other)) { copy = true; break; }
            name = `${root} (${++n})`;
        }
        if (copy) { copies++; continue; }
        if (n > 1) renamed++;
        const theme = { ...t, name };
        taken.set(fileKey(name), theme);
        add.push(theme);
    }
    return { add, copies, renamed };
}

export const hasImport = t => typeof t.custom_css === 'string' && t.custom_css.includes('@import');

/** SillyTavern asks about @import once per theme. The user has already answered for the whole batch, so those windows are answered before they are ever painted. */
function answerImports() {
    const style = document.createElement('style');
    style.textContent = 'dialog.bookcafe-quiet, dialog.bookcafe-quiet::backdrop { opacity: 0 !important; visibility: hidden !important; animation-duration: 1ms !important; transition: none !important; }';
    document.head.append(style);
    const answer = d => {
        if (!d.textContent.includes('@import')) return;
        d.classList.add('bookcafe-quiet');
        d.querySelector('.popup-button-ok')?.click();
    };
    const see = new MutationObserver(list => { for (const { addedNodes } of list) for (const n of addedNodes) if (n.nodeName === 'DIALOG') answer(n); });
    see.observe(document.body, { childList: true });
    return () => { see.disconnect(); setTimeout(() => style.remove(), 1000); };
}

/** Hands the themes to SillyTavern's own importer one by one, so they can be used without a reload. */
export async function addAll(themes, onStep) {
    const input = document.getElementById('ui_preset_import_file');
    const keep = pu().theme;
    const done = [], failed = [], fresh = [];
    let errors = 0;
    const { success, error } = toastr;
    const settle = themes.some(hasImport) ? answerImports() : null;
    // One summary is shown at the end instead of a message for every theme.
    toastr.success = function (m, title, ...r) { return title === 'Theme imported' ? undefined : success.call(this, m, title, ...r); };
    toastr.error = function (m, title, ...r) { if (/import UI theme/i.test(title || '')) errors++;
        return /import UI theme|could not be saved/i.test(title || '') ? undefined : error.call(this, m, title, ...r); };
    try {
        const hand = t => {
            const dt = new DataTransfer();
            dt.items.add(new File([JSON.stringify(t)], 'theme.json', { type: 'application/json' }));
            input.files = dt.files;
            input.dispatchEvent(new Event('change', { bubbles: true })); // the file is taken before this returns
        };
        // Several at a time: on a far-away server the waiting is what costs. Themes that make SillyTavern ask go alone.
        const queue = [...themes].sort((a, b) => hasImport(a) - hasImport(b));
        for (let n = 0; queue.length;) {
            const batch = queue.splice(0, hasImport(queue[0]) ? 1 : Math.max(1, Math.min(8, queue.filter(t => !hasImport(t)).length)));
            const from = errors, end = Date.now() + 40000;
            batch.forEach(hand);
            const there = () => batch.filter(t => option(t.name)).length;
            while (there() + errors - from < batch.length && Date.now() < end) {
                await wait(20);
                onStep?.(n + there(), themes.length);
            }
            pu().theme = keep;
            for (const t of batch) if (option(t.name)) { done.push(t.name); cache?.set(t.name, t); fresh.push(t); } else failed.push(t.name);
            n += batch.length;
        }
    } finally {
        settle?.();
        toastr.success = success;
        toastr.error = error;
        pu().theme = keep;
        select().value = keep;
        save();
    }
    recall();
    fresh.forEach(t => looks.set(t.name, study(t)));
    remember();
    onStep?.(themes.length, themes.length);
    return { done, failed };
}

// ---------- editing ----------
export function nameProblem(name, old) {
    if (!fileKey(name)) return '이름을 써 주세요.';
    if (/["\\]/.test(name)) return '따옴표(")와 역슬래시(\\)는 이름에 쓸 수 없어요.';
    if (fileKey(name) === fileKey(old || '')) return '지금 이름과 다르게 써 주세요.';
    if ([...names(), ...removed].some(n => fileKey(n) === fileKey(name))) return '이미 쓰고 있거나 방금 지운 이름이에요. 다른 이름을 써 주세요.';
    return '';
}

/** Saves a changed Custom CSS into a theme that already exists. It becomes the running theme. */
export async function saveCss(name, css) {
    if (current() !== name) apply(name);
    const box = document.getElementById('customCSS');
    box.value = css;
    $(box).trigger('input');
    await wait(30);
    await saveCurrent();
}

export async function saveAs(theme, name) {
    const { failed } = await addAll([{ ...theme, name }]);
    if (failed.length) throw new Error('save failed');
    const s = settings();
    if (s.photos?.[theme.name]) s.photos[name] = [...s.photos[theme.name]];
    if (s.colors[theme.name]) s.colors[name] = s.colors[theme.name];
    s.shelves.forEach(x => { if (x.items.includes(theme.name)) x.items.push(name); });
    save();
}

/** The new file is written before the old one is removed, so a failure can never lose the theme. */
export async function rename(old, name) {
    const wasCurrent = current() === old;
    const { failed } = await addAll([{ ...await read(old), name }]);
    if (failed.length) throw new Error('rename failed');
    const s = settings();
    const swap = list => list.map(n => n === old ? name : n);
    s.fav = swap(s.fav); s.recent = swap(s.recent);
    s.shelves.forEach(x => { x.items = swap(x.items); });
    if (s.photos?.[old]) { s.photos[name] = s.photos[old]; delete s.photos[old]; }
    if (s.colors[old]) { s.colors[name] = s.colors[old]; delete s.colors[old]; }
    if (wasCurrent) apply(name);
    save();
    return (await remove([old])).length === 1;
}

// ---------- removing / exporting ----------
export async function remove(list, onStep) {
    const s = settings();
    const gone = [];
    const todo = list.filter(n => n !== current());
    let n = 0;
    const worker = async () => {
        for (let name; (name = todo.shift()) !== undefined;) {
            try { await post('/api/themes/delete', { name }); } catch (e) { console.warn('[bookcafe]', e); continue; }
            option(name)?.remove();
            cache?.delete(name);
            looks?.delete(name);
            removed.add(name);
            gone.push(name);
            onStep?.(++n, list.length);
        }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    remember();
    const g = new Set(gone);
    s.fav = s.fav.filter(n => !g.has(n));
    s.recent = s.recent.filter(n => !g.has(n));
    s.shelves.forEach(x => { x.items = x.items.filter(n => !g.has(n)); });
    for (const n of gone) { const list = s.photos[n] || []; delete s.photos[n]; delete s.colors[n]; for (const p of list) dropPhoto(p); }
    save();
    return gone;
}

export async function download(list) {
    if (list.some(n => !ready(n))) await full();
    const themes = [];
    for (const n of list) themes.push(await packPictures(await read(n)));
    let blob, name;
    if (themes.length === 1) {
        blob = new Blob([JSON.stringify(themes[0], null, 4)], { type: 'application/json' });
        name = `${fileKey(themes[0].name) || 'theme'}.json`;
    } else {
        const zip = new (await loadZip())();
        themes.forEach(t => zip.file(`${t.name.replace(/[/?<>\\:*|"]/g, '')}.json`, JSON.stringify(t, null, 4)));
        blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
        name = `themes-${themes.length}.zip`;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// ---------- pictures ----------
const base64 = blob => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
});
const FORMAT = { 'image/png': 'png', 'image/apng': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/bmp': 'bmp' };

/** `part`: { x, y, w, h } in the picture's own pixels, or nothing for all of it. */
async function shrink(file, max, part) {
    const bmp = await createImageBitmap(file);
    const { x, y, w, h } = part || { x: 0, y: 0, w: bmp.width, h: bmp.height };
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(bmp, x, y, w, h, 0, 0, c.width, c.height);
    bmp.close();
    const b = await new Promise(r => c.toBlob(r, 'image/webp', .82));
    return b || file;
}

/** Stores a picture on the SillyTavern server. Covers are made small so the shelf stays light. */
export async function upload(file, cover) {
    let blob = file;
    if (cover || !FORMAT[file.type]) blob = await shrink(file, cover ? 480 : 2400);
    const format = FORMAT[blob.type];
    if (!format) throw new Error('format');
    const image = (await base64(blob)).split(',')[1];
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const { path } = await (await post('/api/images/upload', { image, format, filename, ch_name: cover ? 'bookcafe-covers' : 'bookcafe' })).json();
    return '/' + String(path).replace(/\\/g, '/').replace(/^\/+/, '').split('/').map(p => encodeURIComponent(decodeURIComponent(p))).join('/');
}

/** A chip photo: the small one is the part that shows on the chip, the large one is the whole picture for looking at closely and cutting again. */
export async function uploadCover(file, part) {
    const small = await upload(await shrink(file, 480, part), true);
    if (part.fit) settings().fit[small] = part.fit;
    try { settings().big[small] = await upload(await shrink(file, 1600), false); } catch (e) { console.warn('[bookcafe]', e); /* the small one is shown instead */ }
    return small;
}
/** How a photo sits on its chip: [middle x, middle y (both 0 to 1), zoom, how much of it shows (0 to 100)]. */
export const fitOf = path => settings().fit[path];
export const bigPhoto = path => settings().big[path] || path;
export const photoFile = async path => { const r = await fetch(bigPhoto(path)); if (!r.ok) throw new Error(`photo ${r.status}`); return r.blob(); };
/** Shows another part of a photo that is already there. The whole picture stays as it was. */
export async function recut(name, path, file, part) {
    const s = settings(), small = await upload(await shrink(file, 480, part), true), list = s.photos[name];
    s.big[small] = bigPhoto(path); s.fit[small] = part.fit;
    list[list.indexOf(path)] = small;
    dropPhoto(path);
}

export function dropPhoto(path) {
    const { photos, big, fit } = settings();
    if (Object.values(photos).some(l => l.includes(path))) return; // another version still uses it
    const large = big[path];
    delete big[path]; delete fit[path];
    const used = p => Object.values(photos).some(l => l.includes(p)) || Object.values(big).includes(p);
    for (const p of [path, large]) if (p && !used(p)) post('/api/images/delete', { path: decodeURIComponent(p) }).catch(() => { /* the leftover file is harmless */ });
}

const isFont = u => /\.(woff2?|ttf|otf|eot)([?#]|$)/i.test(u) || /^data:(font|application)/i.test(u) || /fonts\.g/i.test(u);

/** Finds every place in the CSS that holds a picture, including empty ones waiting for a link. */
export function slots(css) {
    // Comments are blanked, not removed, so positions stay true.
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, m => ' '.repeat(m.length));
    const found = [];
    const re = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*))\s*\)/g;
    for (let m; (m = re.exec(bare));) {
        const url = (m[1] ?? m[2] ?? m[3] ?? '').trim();
        if (isFont(url) || url.startsWith('#') || /^data:image\/svg/i.test(url)) continue;
        const before = bare.slice(Math.max(0, m.index - 1500), m.index);
        if (/@import\s*$/.test(before) || /@font-face\s*\{[^}]*$/.test(before)) continue;
        const filled = /^(https?:|data:|\/|\.{0,2}\/|[\w%-]+\/)/i.test(url) || /\.(png|jpe?g|webp|gif|avif|bmp|svg)([?#]|$)/i.test(url);
        const same = filled && found.find(f => f.url === url);
        const at = [m.index, m.index + m[0].length];
        if (same) { same.at.push(at); continue; }
        const prop = /([\w-]+)\s*:[^;{}]*$/.exec(before)?.[1] || '';
        const sel = /([^{};]+)\{[^{}]*$/.exec(before)?.[1]?.trim().replace(/\s+/g, ' ') || '';
        const raw = css.slice(Math.max(0, m.index - 300), m.index);
        const note = /\/\*+\s*([^*\n]{2,40}?)\s*\*+\/[^;{}]*$/.exec(raw)?.[1]
            || /^[^\n]*?\/\*+\s*([^*\n]{2,40}?)\s*\*+\//.exec(css.slice(at[1], at[1] + 120).split('\n')[0])?.[1];
        found.push({ url: filled ? url : '', at: [at], label: note || PLACES.find(([r]) => r.test(prop.startsWith('--') ? prop : sel))?.[1] || (prop.startsWith('--') ? prop.slice(2) : sel.split(',')[0]).slice(0, 40) || '그림' });
    }
    // Places that an author left empty: '--banner-image: none;'
    for (const m of bare.matchAll(/(--[\w-]*(?:im(?:g|age)|pic|photo|banner|wallpaper|avatar|사진|그림|이미지)[\w-]*\s*:)[ \t]*(none|""|'')?[ \t]*(?=[;}\n])/gi)) {
        const from = m.index + m[1].length, prop = m[1].slice(2).replace(/\s*:$/, '');
        if (/size|position|repeat|width|height|radius|opacity|filter|blend|attachment/i.test(prop)) continue;
        const note = /^[^\n]*?\/\*+\s*([^*\n]{2,40}?)\s*\*+\//.exec(css.slice(from, from + 160).split('\n')[0])?.[1];
        found.push({ url: '', at: [[from, m.index + m[0].length]], label: note || PLACES.find(([r]) => r.test(prop))?.[1] || prop.slice(0, 40) });
    }
    // A theme without any place for a picture can still get one behind the chat.
    if (!found.length) found.push({ url: '', at: [], add: true, label: '배경 그림' });
    const was = memo(css);
    for (const s of found) {
        const old = s.url && was.find(w => w[0] === s.url);
        if (old || s.url && css.includes(added(s.url))) { s.back = true; s.before = old ? /url\(\s*["']?([^"')]*)/.exec(old[1])?.[1] || '' : ''; }
    }
    return found;
}
const PLACES = [[/send_form|send_textarea|input/i, '입력창'], [/top-bar|top-settings|topbar/i, '위쪽 막대'], [/is_user="?true|user/i, '내 말풍선 쪽'],
    [/is_user="?false|char|bot/i, '캐릭터 말풍선 쪽'], [/avatar/i, '프로필 사진 쪽'], [/nav-panel|drawer/i, '옆 창'], [/#bg|body|html|back|bg/i, '배경'], [/#chat|#sheld/i, '채팅창'], [/\.mes/i, '말풍선']];

// What a picture replaced is written down at the very end of the CSS, so it stays with the theme through renaming and copying: [new address, old text].
const MEMO = /\n?\/\* bookcafe-was (.*?) \*\//gs;
function memo(css) { try { return JSON.parse([...css.matchAll(MEMO)].pop()?.[1] || '[]'); } catch { return []; } }
const withMemo = (css, was) => css.replace(MEMO, '') + (was.length ? `\n/* bookcafe-was ${JSON.stringify(was).replace(/\*\//g, '*\\/')} */` : '');
const quoted = url => url.replace(/["\\\n]/g, encodeURIComponent);
const added = url => `\n/* 배경 그림 */\n#bg1, #bg_custom { background-image: url("${quoted(url)}") !important; background-size: cover !important; background-position: center !important; }\n`;

/** Puts new pictures in their places. Where `back` is true, what the author had there returns instead. */
export function fill(css, list, urls, back = []) {
    let was = memo(css);
    const edits = [], gone = [];
    list.forEach((s, i) => {
        if (!back[i] && (!urls[i] || s.add)) return;
        const old = s.url && was.find(w => w[0] === s.url), own = s.url && css.includes(added(s.url));
        if (old) was = was.filter(w => w !== old);
        if (back[i]) { if (own) gone.push(added(s.url)); else if (old) edits.push(...s.at.map(a => [a, old[1]])); return; }
        if (!own) was.push([quoted(urls[i]), old ? old[1] : css.slice(...s.at[0])]);
        edits.push(...s.at.map(a => [a, `url("${quoted(urls[i])}")`]));
    });
    for (const [[from, to], text] of edits.sort((a, b) => b[0][0] - a[0][0])) css = css.slice(0, from) + text + css.slice(to);
    for (const block of gone) css = css.replace(block, () => '');
    css = css.replace(MEMO, '');
    list.forEach((s, i) => { if (s.add && urls[i]) css += added(urls[i]); });
    return withMemo(css, was);
}
/** A big picture that was written into the CSS itself is kept as a file, so the theme does not grow by remembering it. */
export async function lighten(css) {
    const was = memo(css);
    let changed = false;
    for (const w of was) {
        const data = w[1].length > 4000 && /data:image\/[^"')\s]+/.exec(w[1])?.[0];
        if (!data) continue;
        try { w[1] = `url("${quoted(await upload(await (await fetch(data)).blob(), false))}")`; changed = true; } catch { /* kept as it is */ }
    }
    return changed ? withMemo(css, was) : css;
}

/** Pictures kept on this server are put inside the file, so a downloaded theme works anywhere. */
async function packPictures(t) {
    if (!t.custom_css?.includes('/user/images/')) return t;
    const list = slots(t.custom_css);
    const urls = await Promise.all(list.map(async s => {
        if (!/^\/?user\/images\//.test(s.url)) return null;
        try { const r = await fetch(s.url.replace(/^\/?/, '/')); return r.ok ? await base64(await r.blob()) : null; } catch { return null; }
    }));
    return { ...t, custom_css: fill(t.custom_css, list, urls).replace(MEMO, '') };
}
