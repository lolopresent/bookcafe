// Works out how a theme looks and which themes belong together, without rendering any of them.
const clean = s => s.trim().replace(/\s+/g, ' ').replace(/^body(\.[\w-]+)* /, '').replace(/^#chat (?=\.)/, '').replace(/^\.mes (?=\.)/, '').replace(/'/g, '"');
const WANT = {
    '#chat': 'chat', '#sheld': 'chat', '#top-bar': 'bar', '#top-settings-holder': 'bar', 
    '.mes': 'both', '.mes[is_user="true"]': 'user', '.mes[is_user="false"]': 'bot',
    '.mes_text': 'text', '.mes_text q': 'quote', '.mes_text em': 'em', '.mes_text i': 'em',
};

// Where a theme may paint its real background when the chat area itself is see-through, best first.
const GROUND = ['body', 'html', '#bg1', '#bg_custom', '#sheld', '#chat', '#form_sheld', '#send_form', '.drawer-content', '#left-nav-panel', '#right-nav-panel', '.popup', '.mes', '.mes_block', '.mes_text', '#top-bar', '#top-settings-holder'];
const STOP = /(?:rgb|hsl|oklch|oklab|lch|lab)a?\([^()]*\)|#[\da-f]{3,8}\b/gi;

export function quick(t) {
    const flat = Number(t.chat_display ?? 0) !== 1;
    return {
        text: t.main_text_color || '#ddd', em: t.italics_text_color || '#aaa', quote: t.quote_text_color || '#e8a87c',
        bar: t.blur_tint_color || '#222', chat: t.chat_tint_color || '#181818',
        user: flat ? 'transparent' : t.user_mes_blur_tint_color || 'transparent',
        bot: flat ? 'transparent' : t.bot_mes_blur_tint_color || 'transparent',
        line: t.border_color || '#8884',
    };
}

/** Adds the colours that the theme sets from its Custom CSS. Costs a few ms, so callers do it when idle. */
export function paint(t) {
    const p = quick(t);
    if (!t.custom_css) return p;
    try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(t.custom_css);
        const vars = {
            '--SmartThemeBodyColor': p.text, '--SmartThemeEmColor': p.em, '--SmartThemeQuoteColor': p.quote,
            '--SmartThemeBlurTintColor': p.bar, '--SmartThemeChatTintColor': p.chat, '--SmartThemeBorderColor': p.line,
            '--SmartThemeUserMesBlurTintColor': t.user_mes_blur_tint_color, '--SmartThemeBotMesBlurTintColor': t.bot_mes_blur_tint_color,
        };
        const hits = [], grounds = [];
        for (const r of sheet.cssRules) {
            if (!r.selectorText || r.selectorText.length > 600) continue;
            for (const raw of r.selectorText.split(',')) {
                const s = clean(raw);
                if (s === ':root' || s === 'html' || s === 'body') {
                    for (const k of r.style) if (k.startsWith('--')) vars[k] = r.style.getPropertyValue(k).trim();
                } else if (WANT[s]) hits.push([WANT[s], r.style]);
                const at = GROUND.indexOf(s.replace(/::?(before|after)$/, '').split(/[ >]+/).pop());
                if (at >= 0) grounds.push([at, r.style]);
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
        p.bar = color(vars['--SmartThemeBlurTintColor']) || p.bar;
        for (const [k, st] of hits) {
            if (k === 'text' || k === 'quote' || k === 'em') { p[k] = color(st.getPropertyValue('color')) || p[k]; continue; }
            const b = back(st);
            if (!b) continue;
            if (k === 'both') p.user = p.bot = b; else p[k] = b;
        }
        const solid = c => { const v = rgba(c); return v && v[3] >= .4; };
        grounds.sort((a, b) => a[0] - b[0]);
        const wash = st => { // the first solid colour, or the most colourful stop of a gradient
            const c = color(st.getPropertyValue('background-color'));
            if (c && solid(c)) return c;
            const b = solve(st.getPropertyValue('background') || st.getPropertyValue('background-image') || '');
            return (b.replace(/url\([^)]*\)/g, '').match(STOP) || []).filter(solid).sort((x, y) => lch(rgba(y))[1] - lch(rgba(x))[1])[0] || (solid(color(b)) ? color(b) : '');
        };
        for (const [, st] of grounds) if (p.back = wash(st)) break;
        // Last hope: a variable that is named like a background.
        if (!p.back) for (const k in vars) if (!k.startsWith('--Smart') && /bg|back|surface|paper|base/i.test(k) && solid(color(vars[k]))) { p.back = color(vars[k]); break; }
    } catch (e) { console.debug('[bookcafe] preview', t.name, e); }
    return p;
}

const seen = new Map();
let pen = null;
/** Reads any CSS colour the browser understands: names, hex, rgb(), hsl(), oklch()... */
function rgba(c) {
    c = String(c || '').trim();
    if (!c || !CSS.supports('color', c)) return null;
    if (seen.has(c)) return seen.get(c);
    let v;
    const m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+)(%?))?\s*\)$/i.exec(c);
    if (m) v = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? m[4] / 100 : +m[4]];
    else {
        pen ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1);
        const d = pen.getImageData(0, 0, 1, 1).data;
        v = [d[0], d[1], d[2], d[3] / 255];
    }
    seen.set(c, v);
    return v;
}
const over = (c, u) => c && [0, 1, 2].map(i => Math.round(c[i] * c[3] + u[i] * (1 - c[3])));
const css = c => `rgb(${c.join()})`;
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (a, b, k) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k));

// OKLCH keeps a colour looking like itself while its lightness changes.
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => Math.round(255 * Math.max(0, Math.min(1, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));
export function lch([r, g, b]) {
    r = lin(r); g = lin(g); b = lin(b);
    const x = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), y = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), z = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const A = 1.9779984951 * x - 2.428592205 * y + .4505937099 * z, B = .0259040371 * x + .7827717662 * y - .808675766 * z;
    return [.2104542553 * x + .793617785 * y - .0040720468 * z, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function raw(L, C, H) {
    const A = C * Math.cos(H * Math.PI / 180), B = C * Math.sin(H * Math.PI / 180);
    const x = (L + .3963377774 * A + .2158037573 * B) ** 3, y = (L - .1055613458 * A - .0638541728 * B) ** 3, z = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * x - 3.3077115913 * y + .2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - .3413193965 * z, -.0041960863 * x - .7034186147 * y + 1.707614701 * z];
}
export function rgb(L, C, H) {
    let c = raw(L, C, H);
    for (let i = 0; i < 12 && c.some(v => v < -.002 || v > 1.002); i++) c = raw(L, C *= .88, H);
    return c.map(gam);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The theme's own surfaces and accents as solid colours, strongest first in each list. */
export function palette(p) {
    const under = lum(over(rgba(p.text), [128, 128, 128]) || [220, 220, 220]) > .3 ? [30, 30, 34] : [250, 249, 247];
    const thick = c => /gradient\(/.test(c || '') || rgba(c)?.[3] >= .4;
    if (!thick(p.chat)) p = { ...p, chat: [p.back, p.bar, p.bot].find(thick) || p.chat };
    const stops = /gradient\(/.test(p.chat) ? p.chat.match(/(?:rgb|hsl|oklch|oklab|lch|lab)a?\([^()]*\)|#[\da-f]{3,8}/gi) || [] : [p.chat];
    const cols = stops.map(c => over(rgba(c), under)).filter(Boolean);
    // A gradient is represented by its most colourful stop.
    const bg = cols.sort((a, b) => lch(b)[1] - lch(a)[1])[0] || under;
    const flat = c => /gradient\(/.test(c) ? c.match(/(?:rgb|hsl|oklch|oklab|lch|lab)a?\([^()]*\)|#[\da-f]{3,8}/i)?.[0] : c;
    const on = c => { const v = rgba(flat(c)); return v && v[3] > .08 ? over(v, bg) : null; };
    return { bg, surfaces: [on(p.bot), on(p.user), on(p.bar)].filter(Boolean), accents: [on(p.quote), on(p.em), on(p.line), on(p.text)].filter(Boolean) };
}

/** Dyes for a spine: cloth is the theme's background, the second colour is its accent. Both keep their hue. */
export function dyes(p, own, tone) {
    const { bg, surfaces, accents } = palette(p);
    const C = c => lch(c)[1];
    let base = own ? over(rgba(own), bg) : bg;
    // Bubbles speak for the theme when the background itself has next to no colour.
    if (!own && C(base) < .025) base = surfaces.find(c => C(c) > C(base) + .025) || base;
    let [l, c, h] = lch(base);
    const cloth0 = rgb(l, c, h), far = x => Math.hypot(lch(x)[0] - l, (lch(x)[1] - c) * 1.5);
    const lively = [...accents.slice(0, 2), ...surfaces].filter(x => C(x) > .035).sort((a, b) => (C(b) + far(b) * .25) - (C(a) + far(a) * .25))[0] || accents[0] || cloth0;
    let [al, ac, ah] = lch(lively);
    // Everything is shown in pastel: the theme decides the hue, how colourful it is, and whether it is on the pale or the deeper side.
    if (!own) {
        if (c < .03 && ac > .035) { h = ah; c = .05 + ac * .22; } // a colourless background borrows a tint from the accent
        const pale = clamp((l - .3) / .6, 0, 1);
        c = c > .012 ? clamp(c * .8, .06, .095) * (1 - pale * .35) : c;
        l = .825 + pale * .115;
    }
    if (tone === 'cloth') { // book covers: the same hues as faded, greyish cloth, deep for dark themes and pale for light ones
        if (!own) {
            const pale = clamp((l - .825) / .115, 0, 1), sun = Math.cos((h - 100) * Math.PI / 180); // yellow is only yellow when bright, blue only blue when deep
            if (c > .012) { l = (pale < .5 ? .43 + pale * .2 : .74 + pale * .08) + sun * .025; c = .064 - pale * .006 + Math.max(0, sun) * .034; } else l = .36 + pale * .54;
        }
        // The bands: the accent as pale foil on deep covers, as dark leather on bright ones.
        const deep = l < .68, near = Math.abs(((ah - h + 540) % 360) - 180) < 35, foil = near || ac < .02;
        const cloth = rgb(l, c, h), label = deep ? rgb(.85, foil ? .045 : .05, foil ? 88 : ah) : rgb(.45, ac < .02 ? .03 : .055, foil ? h : ah);
        return { cloth, label, mid: label, ink: cloth, title: () => css(deep ? rgb(.975, .025, 88) : rgb(.18, .04, h)), key: { l, c, h, ah, ac } };
    }
    const cloth = rgb(l, c, h);
    if (ac > .02) ac = clamp(ac * .85, .07, .12);
    // The accent keeps its hue and stays clear of the cloth: deeper on pale ones, almost white on the others.
    al = l > .875 ? l - .19 : Math.min(l + .13, .955);
    const label = rgb(clamp(al, .45, .955), al > l ? ac * .6 : ac, ah);
    const mid = rgb(l > .875 ? .82 : .765, ac > .02 ? ac * .85 : Math.min(c, .04), ac > .02 ? ah : h);
    // The name keeps the hue of the chip and always reads clearly on it.
    const dark = rgb(.2, Math.min(c, .05), h), light = rgb(.97, Math.min(c, .02), h);
    const ink = contrast(dark, cloth) > contrast(light, cloth) ? dark : light;
    const text = accents[accents.length - 1] || [240, 230, 210];
    const title = () => { // the theme's own text colour, moved until it reads well on the cloth
        const up = lum(cloth) < .2;
        let t = text;
        for (let i = 0; i < 10 && contrast(t, cloth) < 7.5; i++) t = mix(t, up ? [255, 252, 244] : [26, 16, 20], .3);
        return css(t);
    };
    return { cloth, label, mid, ink, title, key: { l, c, h, ah, ac } };
}

// Group by the original chat colours, before any binding tint or manual override.
const themeKeys = new WeakMap();
export function themeColorKey(look) {
    if (look && themeKeys.has(look)) return themeKeys.get(look);
    const { bg, surfaces, accents } = palette(colors(look));
    let [l, c, h] = lch(bg);
    if (c < .025) {
        const bubble = surfaces.slice(0, 2).map(x => lch(x)).find(x => x[1] > c + .025);
        if (bubble) [l, c, h] = bubble;
    }
    const key = { l, c, h, ah: accents.length ? lch(accents[0])[2] : h };
    if (look) themeKeys.set(look, key);
    return key;
}

const FAMILY = [[20, '분홍'], [48, '빨강'], [82, '주황·갈색'], [115, '노랑'], [168, '초록'], [222, '청록'], [282, '파랑'], [325, '보라'], [361, '분홍']];
export const RAINBOW = ['빨강', '주황·갈색', '노랑', '초록', '청록', '파랑', '보라', '분홍', '흰색', '회색', '검정'];
export function family({ l, c, h }) {
    if (c < (l > .85 ? .014 : .024)) return l > .82 ? '흰색' : l > .45 ? '회색' : '검정';
    return FAMILY.find(([end]) => h < end)[1];
}

export function light(color) {
    const c = rgba(color);
    return c ? (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255 : .8;
}

// ---------- names ----------
const CHO = [...'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ'];
export const sorter = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });
/** The name as it is looked up: without a tag, emoji or mark in front of it. '🌙 [NEW] 하늘' is found under 하늘. */
const readings = new Map();
function reading(name) {
    let r = readings.get(name);
    if (r === undefined) {
        const n = name.normalize('NFC').replace(/[\uff10-\uff19\uff21-\uff3a\uff41-\uff5a]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)), bare = n.replace(/^(?:[^\p{L}\p{N}[(【]*(?:\[[^\]]*\]|\([^)]*\)|【[^】]*】))+/u, '');
        r = (/[\p{L}\p{N}]/u.test(bare) ? bare : n).replace(/^[^\p{L}\p{N}]+/u, '');
        readings.set(name, r);
    }
    return r;
}
/** Dictionary order: 가나다, then ABC, then numbers, then other scripts. The heading of a name always follows from the same letter. */
const rank = c => c === '그 외' ? 3 : c === '0-9' ? 2 : /[A-Z]/.test(c) ? 1 : 0;
export function inOrder(names) {
    const k = new Map(names.map(n => { const i = initial(n); return [n, [rank(i), i, reading(n)]]; }));
    return (a, b) => { const x = k.get(a), y = k.get(b); return x[0] - y[0] || sorter.compare(x[1], y[1]) || sorter.compare(x[2], y[2]) || sorter.compare(a, b); };
}
export function initial(name) {
    const c = reading(name)[0] || '#', code = c.charCodeAt(0);
    if (code >= 0xAC00 && code < 0xAC00 + 11172) return CHO[Math.floor((code - 0xAC00) / 588)];
    if (/[ㄱ-ㅎ]/.test(c)) return { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' }[c] || c;
    const latin = c.normalize('NFD')[0].toUpperCase();
    if (/[A-Z]/.test(latin)) return latin;
    return /\d/.test(c) ? '0-9' : '그 외';
}

// ---------- series ----------
const COMMON = new Set(('dark light the my new simple theme themes ui css ver version day night black white pink blue red green purple yellow brown gray grey mobile pc st sillytavern silly '
    + '테마 다크 라이트 새 내 심플 블랙 화이트 핑크 블루 레드 그린 퍼플 옐로우 브라운 그레이 모바일 낮 밤 검정 하양 분홍 파랑 초록 보라 이름 없는').split(' '));
const words = n => n.normalize('NFC').toLowerCase().replace(/\bv?\d+(\.\d+)*\b/g, ' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// What stands in brackets is the variant, not the series: 'Nocturne [Rose]'.
const plain = n => { const s = n.normalize('NFC').replace(/\[[^\]]*\]|\([^)]*\)|【[^】]*】/g, ' '); return /[\p{L}\p{N}]/u.test(s) ? s : n; };
/** The word that a series shares. Short words such as 'On' in 'On Air' count together with the next one. */
export const key = n => {
    const w = words(plain(n)), i = w.findIndex(x => !COMMON.has(x));
    if (i < 0) return '';
    if (w[i].length > (/[가-힣]/.test(w[i]) ? 1 : 2)) return w[i];
    return w[i + 1] ? `${w[i]} ${w[i + 1]}` : /[가-힣]/.test(w[i]) ? w[i] : '';
};

function fingerprint(t) {
    const css = (t.custom_css || '').replace(/\/\*[\s\S]*?\*\//g, '');
    const set = new Set();
    for (const m of css.matchAll(/([^{}]+)\{/g)) set.add(m[1].trim().replace(/\s+/g, ' '));
    if (set.size < 12) return '';
    const sig = new Uint32Array(24).fill(0xffffffff);
    {
        for (const s of set) {
            let h = 2166136261;
            for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
            for (let i = 0; i < 24; i++) {
                let x = Math.imul(h ^ (i * 0x9E3779B1), 0x85EBCA6B);
                x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x = (x ^ (x >>> 16)) >>> 0;
                if (x < sig[i]) sig[i] = x;
            }
        }
    }
    return String.fromCharCode(...sig.map(v => 0x100 + (v & 0x3FFF))); // one letter per number: small to store, quick to compare
}

/** Everything the shelves keep about a theme. */
export function study(t) {
    const p = paint(t);
    return [[p.text, p.em, p.quote, p.bar, p.chat, p.user, p.bot, p.line, p.back || ''], fingerprint(t)];
}
const BLANK = { text: '#ddd', em: '#b9a', quote: '#c9a', bar: '#555', chat: '#5b4a44', user: '#6b5a52', bot: '#5b4a44', line: '#777' };
export function colors(look) {
    if (!look) return BLANK; // not read yet
    const [text, em, quote, bar, chat, user, bot, line, back] = look[0];
    return { text, em, quote, bar, chat, user, bot, line, back };
}

/** The real colours of a theme's chat as solid ones: page, both bubbles, letters and quotes. null while they are not known. */
const scenes = new WeakMap();
export function scene(look) {
    if (!look?.[0]?.[0]) return null;
    if (scenes.has(look)) return scenes.get(look);
    const p = colors(look), { bg } = palette(p);
    const on = (c, u) => over(rgba(/gradient\(/.test(c || '') ? c.match(/(?:rgb|hsl|oklch|oklab|lch|lab)a?\([^()]*\)|#[\da-f]{3,8}/i)?.[0] : c), u) || u;
    const bot = on(p.bot, bg), user = on(p.user, bg);
    const out = { page: css(bg), bot: css(bot), user: css(user), text: css(on(p.text, bot)), quote: css(on(p.quote, bot)), mine: css(on(p.text, user)) };
    scenes.set(look, out);
    return out;
}

export const breathe = () => new Promise(r => setTimeout(r, 0));

/** Groups themes by series name. The Custom CSS only decides for themes whose names say nothing, because one author often reuses it for unrelated series. */
export async function series(themes) {
    const named = new Map(), nameless = [];
    let t0 = performance.now();
    for (const t of themes) {
        const k = key(t.name);
        if (k) { named.has(k) ? named.get(k).push(t) : named.set(k, [t]); continue; }
        const s = t.look?.[1], alike = s && nameless.find(g => { let eq = 0; for (let n = 0; n < 24; n++) if (s[n] === g.sig[n]) eq++; return eq >= 15; });
        alike ? alike.items.push(t) : nameless.push({ sig: s || '', items: [t] });
        if (performance.now() - t0 > 8) { await breathe(); t0 = performance.now(); }
    }
    const out = [], rest = [];
    for (const [k, g] of named) {
        if (g.length < 2) { rest.push(...g); continue; }
        // 'Paper Diary Pink' and 'Paper Diary Blue' are the 'Paper Diary' series.
        const parts = g.map(t => plain(t.name).replace(/^[^\p{L}\p{N}]+/u, '').trim().split(/\s+/));
        let n = 0;
        while (parts.every(p => p[n] && p[n].toLowerCase() === parts[0][n].toLowerCase())) n++;
        const start = parts[0].slice(0, n).join(' ');
        out.push({ title: start.toLowerCase().includes(k) ? start : plain(g[0].name).match(new RegExp(k.replace(' ', '[^\\p{L}\\p{N}]+'), 'iu'))?.[0] || k, items: g });
    }
    for (const { items: g } of nameless) g.length < 2 ? rest.push(...g) : out.push({ title: `${g[0].name} 계열`, items: g });
    const az = inOrder(out.map(g => g.title));
    out.sort((a, b) => az(a.title, b.title));
    if (rest.length) out.push({ title: out.length ? '따로 있는 테마' : '모든 테마', items: (z => rest.sort((a, b) => z(a.name, b.name)))(inOrder(rest.map(t => t.name))), single: true });
    return out;
}
