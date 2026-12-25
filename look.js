// Works out how a theme looks and which themes belong together, without rendering any of them.
const paints = new WeakMap();
const clean = s => s.trim().replace(/\s+/g, ' ').replace(/^body(\.[\w-]+)* /, '').replace(/^#chat (?=\.)/, '').replace(/^\.mes (?=\.)/, '').replace(/'/g, '"');
const WANT = {
    '#chat': 'chat', '#sheld': 'chat', '#top-bar': 'bar', '#top-settings-holder': 'bar', '#send_form': 'send',
    '.mes': 'both', '.mes[is_user="true"]': 'user', '.mes[is_user="false"]': 'bot',
    '.mes_text': 'text', '.mes_text q': 'quote', '.mes_text em': 'em', '.mes_text i': 'em',
};

export function quick(t) {
    const flat = Number(t.chat_display ?? 0) !== 1;
    return {
        text: t.main_text_color || '#ddd', em: t.italics_text_color || '#aaa', quote: t.quote_text_color || '#e8a87c',
        bar: t.blur_tint_color || '#222', send: t.blur_tint_color || '#222', chat: t.chat_tint_color || '#181818',
        user: flat ? 'transparent' : t.user_mes_blur_tint_color || 'transparent',
        bot: flat ? 'transparent' : t.bot_mes_blur_tint_color || 'transparent',
        line: t.border_color || '#8884', round: Number(t.avatar_style ?? 0) === 0,
    };
}

/** Adds the colours that the theme sets from its Custom CSS. Costs a few ms, so callers do it when idle. */
export function paint(t) {
    if (paints.has(t)) return paints.get(t);
    const p = quick(t);
    paints.set(t, p);
    if (!t.custom_css) return p;
    try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(t.custom_css);
        const vars = {
            '--SmartThemeBodyColor': p.text, '--SmartThemeEmColor': p.em, '--SmartThemeQuoteColor': p.quote,
            '--SmartThemeBlurTintColor': p.bar, '--SmartThemeChatTintColor': p.chat, '--SmartThemeBorderColor': p.line,
            '--SmartThemeUserMesBlurTintColor': t.user_mes_blur_tint_color, '--SmartThemeBotMesBlurTintColor': t.bot_mes_blur_tint_color,
        };
        const hits = [];
        for (const r of sheet.cssRules) {
            if (!r.selectorText || r.selectorText.length > 600) continue;
            for (const raw of r.selectorText.split(',')) {
                const s = clean(raw);
                if (s === ':root' || s === 'html' || s === 'body') {
                    for (const k of r.style) if (k.startsWith('--')) vars[k] = r.style.getPropertyValue(k).trim();
                } else if (WANT[s]) hits.push([WANT[s], r.style]);
            }
        }
        const solve = (v, d = 0) => d > 6 ? '' : v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (_, k, f) => solve(vars[k] ?? f ?? '', d + 1));
        const color = v => { v = v && solve(v).trim(); return v && CSS.supports('color', v) && !/^(inherit|initial|unset|currentcolor)$/i.test(v) ? v : ''; };
        const back = st => {
            const c = color(st.getPropertyValue('background-color'));
            const b = solve(st.getPropertyValue('background') || st.getPropertyValue('background-image') || '').trim();
            // Pictures are left out on purpose: a shelf of them would be slow.
            if (b && /gradient\(/.test(b) && !b.includes('url(') && CSS.supports('background', b)) return b;
            return c || color(b);
        };
        for (const [v, k] of [['--SmartThemeBodyColor', 'text'], ['--SmartThemeEmColor', 'em'], ['--SmartThemeQuoteColor', 'quote'], ['--SmartThemeChatTintColor', 'chat'], ['--SmartThemeBorderColor', 'line']]) p[k] = color(vars[v]) || p[k];
        p.bar = p.send = color(vars['--SmartThemeBlurTintColor']) || p.bar;
        for (const [k, st] of hits) {
            if (k === 'text' || k === 'quote' || k === 'em') { p[k] = color(st.getPropertyValue('color')) || p[k]; continue; }
            const b = back(st);
            if (!b) continue;
            if (k === 'both') p.user = p.bot = b; else p[k] = b;
        }
    } catch (e) { console.debug('[bookcafe] preview', t.name, e); }
    return p;
}

function rgba(c) {
    let m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+)(%?))?/i.exec(c);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? m[4] / 100 : +m[4]];
    if ((m = /^#([\da-f]{3,8})$/i.exec(c))) {
        const h = m[1].length < 6 ? [...m[1]].map(x => x + x).join('') : m[1];
        return [0, 2, 4].map(o => parseInt(h.slice(o, o + 2), 16)).concat(h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1);
    }
    return null;
}
const over = (c, u) => c && [0, 1, 2].map(i => Math.round(c[i] * c[3] + u[i] * (1 - c[3])));
const css = c => `rgb(${c.join()})`;
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (a, b, k) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k));

const toHsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const x = Math.max(r, g, b), n = Math.min(r, g, b), k = x - n, m = (x + n) / 2;
    const h = !k ? 0 : x === r ? ((g - b) / k + 6) % 6 : x === g ? (b - r) / k + 2 : (r - g) / k + 4;
    return [h * 60, k ? k / (1 - Math.abs(2 * m - 1)) : 0, m];
};
const fromHsl = ([h, s, m]) => { const a = s * Math.min(m, 1 - m); return [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return Math.round(255 * (m - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Dyes for a spine: the theme's hues, calmed down to what cloth and leather look like. */
export function dyes(p) {
    const under = light(p.text) > .5 ? [32, 32, 38] : [247, 246, 244];
    // A gradient counts by its first colour.
    const first = /gradient\(/.test(p.chat) ? p.chat.match(/rgba?\([^)]*\)|#[\da-f]{3,8}/i)?.[0] || '' : p.chat;
    const bg = over(rgba(first), under) || under;
    const chroma = c => Math.max(...c) - Math.min(...c);
    const sides = [first, p.user, p.bot, p.bar].map(c => over(rgba(c), bg)).filter(Boolean);
    const quote = over(rgba(p.quote), bg) || [200, 160, 110], em = over(rgba(p.em), bg) || quote;
    let base = sides.reduce((a, c) => chroma(c) > chroma(a) + 6 ? c : a, bg);
    if (chroma(base) < 24) base = mix(base, chroma(quote) > chroma(em) ? quote : em, .3);
    let [h, s, m] = toHsl(base);
    const pale = lum(bg) > .45;
    const cloth = fromHsl([h, clamp(s, .12, pale ? .36 : .5), pale ? clamp(m, .62, .76) : clamp(m, .2, .4)]);
    const [qh, qs] = toHsl(chroma(quote) > 20 ? quote : em);
    // The second colour stays clearly darker or lighter than the cloth.
    const label = fromHsl([qh, clamp(qs, .15, .48), pale ? .36 : lum(cloth) < .06 ? .34 : .17]);
    const foil = pale ? mix(fromHsl([qh, .5, .3]), [120, 72, 28], .5) : mix([232, 194, 112], fromHsl([qh, clamp(qs, 0, .7), .7]), .25);
    const on = c => { let t = lum(c) > .22 ? mix([44, 22, 22], c, .08) : mix([250, 236, 204], c, .06); return css(t.map(Math.round)); };
    return { cloth, label, foil, title: { cloth: on(cloth), label: on(label), paper: 'rgb(62,32,26)' } };
}

export function light(color) {
    let m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(color);
    if (!m && (m = /^#([\da-f]{3,8})/i.exec(color))) {
        const h = m[1].length < 6 ? [...m[1]].map(c => c + c).join('') : m[1];
        m = [0, 0, 2, 4].map((o, i) => i ? parseInt(h.slice(o, o + 2), 16) : 0);
    }
    return m ? (m[1] * .299 + m[2] * .587 + m[3] * .114) / 255 : .8;
}

// ---------- names ----------
const CHO = [...'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ'];
export const sorter = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });
export function initial(name) {
    const c = name.normalize('NFC').match(/[\p{L}\p{N}]/u)?.[0] || '#';
    const code = c.charCodeAt(0) - 0xAC00;
    if (code >= 0 && code < 11172) return CHO[Math.floor(code / 588)];
    if (/[a-z]/i.test(c)) return c.toUpperCase();
    return /\d/.test(c) ? '0-9' : '그 외';
}

// ---------- series ----------
const COMMON = new Set(('dark light the my new simple theme themes ui css ver version day night black white pink blue red green purple yellow brown gray grey mobile pc st sillytavern silly '
    + '테마 다크 라이트 새 내 심플 블랙 화이트 핑크 블루 레드 그린 퍼플 옐로우 브라운 그레이 모바일 낮 밤 검정 하양 분홍 파랑 초록 보라 이름 없는').split(' '));
const words = n => n.normalize('NFC').toLowerCase().replace(/\bv?\d+(\.\d+)*\b/g, ' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const key = n => words(n).find(w => !COMMON.has(w) && (/[가-힣]/.test(w) ? w.length > 1 : w.length > 2)) || '';

const marks = new WeakMap();
function fingerprint(t) {
    if (marks.has(t)) return marks.get(t);
    const css = (t.custom_css || '').replace(/\/\*[\s\S]*?\*\//g, '');
    const set = new Set();
    for (const m of css.matchAll(/([^{}]+)\{/g)) set.add(m[1].trim().replace(/\s+/g, ' '));
    let sig = null;
    if (set.size >= 12) {
        sig = new Uint32Array(48).fill(0xffffffff);
        for (const s of set) {
            let h = 2166136261;
            for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
            for (let i = 0; i < 48; i++) {
                let x = Math.imul(h ^ (i * 0x9E3779B1), 0x85EBCA6B);
                x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x = (x ^ (x >>> 16)) >>> 0;
                if (x < sig[i]) sig[i] = x;
            }
        }
    }
    marks.set(t, sig);
    return sig;
}

export const breathe = () => new Promise(r => setTimeout(r, 0));

/** Groups themes that share a series name or were built from the same Custom CSS. */
export async function series(themes) {
    const up = themes.map((_, i) => i);
    const find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    const join = (a, b) => { up[find(b)] = find(a); };
    const byKey = new Map(), sigs = [];
    let t0 = performance.now();
    for (const [i, t] of themes.entries()) {
        const k = key(t.name);
        if (k) byKey.has(k) ? join(byKey.get(k), i) : byKey.set(k, i);
        const s = fingerprint(t);
        if (s) {
            for (const [j, o] of sigs) {
                let eq = 0;
                for (let n = 0; n < 48; n++) if (s[n] === o[n]) eq++;
                if (eq >= 31) join(j, i);
            }
            sigs.push([i, s]);
        }
        if (performance.now() - t0 > 8) { await breathe(); t0 = performance.now(); }
    }
    const groups = new Map();
    themes.forEach((t, i) => { const r = find(i); groups.has(r) ? groups.get(r).push(t) : groups.set(r, [t]); });
    const out = [], rest = [];
    for (const g of groups.values()) {
        if (g.length < 2) { rest.push(...g); continue; }
        const count = {};
        g.forEach(t => { const k = key(t.name); if (k) count[k] = (count[k] || 0) + 1; });
        const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
        let shown = `${g[0].name} 계열`;
        if (best?.[1] > 1) {
            const own = g.filter(t => key(t.name) === best[0]).map(t => t.name.normalize('NFC').trim());
            shown = own[0].match(new RegExp(best[0], 'i'))?.[0] || best[0];
            // 'Paper Diary Pink' and 'Paper Diary Blue' are the 'Paper Diary' series.
            const parts = own.map(n => n.split(/\s+/));
            let n = 0;
            while (parts.every(p => p[n] && p[n] === parts[0][n])) n++;
            const start = parts[0].slice(0, n).join(' ');
            if (start.toLowerCase().includes(best[0])) shown = start;
        }
        out.push({ title: shown || g[0].name, items: g });
    }
    out.sort((a, b) => b.items.length - a.items.length || sorter.compare(a.title, b.title));
    if (rest.length) out.push({ title: out.length ? '한 권짜리' : '모든 테마', items: rest, single: true });
    return out;
}
