var T=`/* Theme chips: flat and quiet, so the only colours on the screen are the themes' own. */
:host { font: 500 15px/1.5 var(--sans); color: var(--ink); --sans: "Theme Chip", "Pretendard", "Noto Sans KR", sans-serif; --go: #ffc93c; --mark: var(--go); --r: 10px; --gok: #2b2108; }
:host(.night) { --bg: #20282a; --floor: #171d1f; --ink: #edf1ef; --sub: #a3b1ae; --face: #2f3a3c; --line: #36423f; --bad: #ff9d86; --rim: rgba(255,255,255,.16); --tick: #ffc93c; }
:host(.day) { --bg: #f3f6f4; --floor: #e2e9e6; --ink: #1f2b2a; --sub: #566663; --face: #dfe7e4; --line: #cdd8d4; --bad: #b3341c; --rim: rgba(0,0,0,.14); --tick: #8a6200; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
[hidden] { display: none !important; }
button, input { font: inherit; color: inherit; margin: 0; }
button { background: none; border: 0; padding: 0; cursor: pointer; touch-action: manipulation; }
button:focus-visible, input:focus-visible { outline: 3px solid var(--go); outline-offset: 2px; }
svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; flex: none; display: block; }
h1, h2, h3, h4, p { margin: 0; }
h1, h3, h4, .main, .plain, .quiet, .tabs button, .sign b, .rec em, .pickbar strong { font-weight: 700; }

.veil { position: fixed; inset: 0; background: rgba(8,12,12,.6); display: grid; place-items: center; pointer-events: auto; }
.room { width: min(980px, 100vw); height: min(860px, 100dvh); display: flex; flex-direction: column; background: var(--bg); overflow: hidden; position: relative; border-radius: 14px; }
@media (max-width: 1020px), (max-height: 880px) { .room { width: 100vw; height: 100dvh; border-radius: 0; padding-top: env(safe-area-inset-top); } }

.head { display: flex; align-items: center; gap: 6px; padding: 12px 8px 10px 18px; }
.head h1 { font-size: 22px; font-weight: 800; letter-spacing: -.04em; line-height: 1.3; flex: 1; white-space: nowrap; }
.head h1 small { font: 500 12px var(--sans); letter-spacing: 0; color: var(--sub); margin-left: 8px; }
.icon { width: 42px; height: 44px; display: grid; place-items: center; flex: none; }
.icon.on { color: var(--tick); } .icon.on svg { fill: currentColor; }
.main, .plain { min-height: 40px; padding: 0 14px; font-size: 14.5px; line-height: 1.2; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; background: var(--face); }
.main { background: var(--go); color: var(--gok); }
.main:active, .plain:active { opacity: .75; }
.main svg { width: 17px; }
.quiet { min-height: 44px; padding: 0 8px; font-size: 14.5px; white-space: nowrap; }
button:disabled { opacity: .45; cursor: default; }
.warn { color: var(--bad) !important; }

.list { position: relative; flex: 1; overflow: hidden auto; overscroll-behavior: contain; touch-action: pan-y; background: var(--floor); scrollbar-width: thin; }
.hero { display: flex; align-items: center; gap: 8px; padding: 12px 15px 0; }
.hero p { font-size: 13px; color: var(--sub); white-space: nowrap; }
.hero h2 { flex: 1; min-width: 0; font-size: 15px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hero .plain { min-height: 36px; background: var(--bg); }

.tools { display: flex; align-items: flex-end; gap: 10px; padding: 0 12px; background: var(--bg); }
.tabs { display: flex; gap: 3px; flex: 1 1 auto; max-width: 420px; }
.tabs button { flex: 1; min-height: 40px; padding: 0 8px; font-size: 14.5px; color: var(--sub); white-space: nowrap; border-radius: 9px 9px 0 0; }
.tabs button[aria-pressed=true] { background: var(--floor); color: var(--ink); }
.find { flex: 1 1 90px; min-width: 0; max-width: 240px; margin: 0 0 6px auto; display: flex; align-items: center; gap: 6px; padding: 0 10px; border-radius: 9px; background: var(--face); }
.find svg { width: 16px; color: var(--sub); }
.find input { flex: 1; min-width: 0; width: 0; height: 36px; background: none; border: 0; outline: 0; font-size: 16px; }
.find:focus-within { box-shadow: 0 0 0 2px var(--go); }
input::placeholder { color: var(--sub); opacity: 1; }

.case { padding: 0 0 96px; min-height: 60%; }
.aisle { height: 44px; contain: strict; padding: 4px 14px 0; }
.sign { height: 40px; display: flex; align-items: center; gap: 7px; max-width: 100%; }
.sign b { font-size: 16.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sign small { color: var(--sub); font-size: 12px; white-space: nowrap; } .sign svg { width: 17px; color: var(--sub); }
.cells { height: calc(var(--j) + 12px); padding: 0 0 0 var(--in); contain: strict; display: flex; }
.rec { width: var(--cell); height: var(--j); flex: none; position: relative; padding: 0 4px; margin-top: 7px; text-align: left; }
/* A cartridge. Its ridges, screws, contacts and shine are one picture, drawn once per size in chip.js and shared by every chip: hundreds of them stay light. */
.chip { position: relative; display: block; height: 100%; padding: 17px 7px 21px; background: var(--m); }
.chip::after { content: ""; position: absolute; inset: 0; background-size: 100% 100%; background-repeat: no-repeat; pointer-events: none; }
.art { position: relative; display: block; height: 100%; overflow: hidden; background: var(--c) 50% / cover no-repeat; }
.art b { position: absolute; left: 0; right: 0; top: 0; padding: 4px 5px 2px; font-size: 12px; font-weight: 700; line-height: 1.28; letter-spacing: -.02em; color: var(--i); text-align: center; }
.art b span { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; word-break: keep-all; overflow-wrap: anywhere; }
.art u { position: absolute; left: 0; right: 0; bottom: 0; height: 9px; background: var(--a); text-decoration: none; font-size: 11px; font-weight: 700; line-height: 16px; text-align: center; }
/* With a photo, a pale or dark shade of the shell ends where the name ends. The outline of the letters keeps them readable on any photo. */
.photo b::before { content: ""; position: absolute; inset: 0 0 -7px; background: linear-gradient(var(--o) 45%, transparent); opacity: var(--vo); }
.photo b span { position: relative; padding: 2px; margin: -2px; text-shadow: 1.6px 0 0 var(--o), -1.6px 0 0 var(--o), 0 1.6px 0 var(--o), 0 -1.6px 0 var(--o), 1.2px 1.2px 0 var(--o), -1.2px 1.2px 0 var(--o), 1.2px -1.2px 0 var(--o), -1.2px -1.2px 0 var(--o), 0 0 4px var(--o), 0 0 4px var(--o); }
/* Without a photo, a small screen shows a chat in the real colours of the theme. Always the same size, clear of two lines of name. */
.say { display: none; } .chat .say { display: block; position: absolute; left: 0; right: 0; bottom: 9px; height: 31px; background: var(--p); }
.chat b { background: var(--c); } /* a third line covers the top of the screen */
.say i { position: absolute; border-radius: 3px; background: no-repeat var(--pb); }
.say i:first-child { left: 4px; right: 24%; top: 4px; height: 12px; background-image: linear-gradient(var(--pt), var(--pt)), linear-gradient(var(--pq), var(--pq)); background-size: 42% 2px, 70% 2px; background-position: 5px 3px, 5px 7px; }
.say i:last-child { left: 40%; right: 4px; bottom: 4px; height: 9px; background-color: var(--pu); background-image: linear-gradient(var(--pm), var(--pm)); background-size: 62% 2px; background-position: 5px 50%; }
.now .chat .say { bottom: 16px; height: 24px; } .now .chat .say i:first-child { top: 3px; height: 8px; background-size: 42% 0, 70% 2px; background-position: 5px 3px, 5px 3px; } .now .chat .say i:last-child { bottom: 3px; }
.rec em { position: absolute; left: 1px; top: -5px; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 6px; font-size: 12.5px; line-height: 22px; font-style: normal; text-align: center; background: var(--ink); color: var(--bg); }
.now .chip, .picked .chip { background: var(--go); }
.now .art u { display: block; height: 16px; background: var(--go); color: var(--gok); } .now .art u::before { content: "쓰는 중"; }
.fav::after { content: ""; position: absolute; right: 13px; top: -4px; width: 20px; height: 20px; border-radius: 50%; background: #fff url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23d8443a" d="M12 18.4l-5.4-5.3a3.4 3.4 0 0 1 4.8-4.8l.6.6.6-.6a3.4 3.4 0 0 1 4.8 4.8z"/></svg>'); }
.picking .rec:not(.picked) .chip { opacity: .5; }
.picked .art::after { content: ""; position: absolute; right: 3px; bottom: 3px; width: 22px; height: 22px; border-radius: 50%; background: var(--go) url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="%232b2108" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M17.5 8.5l-7.5 7.500-3.500-3.500"/></svg>'); }
.note, .none { margin: 28px auto; max-width: 320px; padding: 0 14px; text-align: center; display: grid; gap: 14px; justify-items: center; word-break: keep-all; color: var(--sub); }

.pickbar { position: absolute; left: 0; right: 0; bottom: 0; background: var(--bg); border-top: 1px solid var(--line); padding: 12px 12px max(10px, env(safe-area-inset-bottom)); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.pickbar strong { flex: 1 0 auto; padding-left: 4px; font-size: 16px; }

.sheet { position: absolute; inset: 0; background: rgba(8,12,12,.6); display: grid; place-items: center; padding: 16px; z-index: 3; pointer-events: auto; }
.card { width: min(440px, 100%); max-height: 100%; overflow-y: auto; background: var(--bg); border-radius: 14px; padding: 20px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; overscroll-behavior: contain; touch-action: pan-y; }
.card.wide { width: min(560px, 100%); }
.card h3 { font: 700 18px/1.4 var(--sans); overflow-wrap: anywhere; } .card p { color: var(--sub); word-break: keep-all; overflow-wrap: anywhere; } .card h4 { font-size: 16px; }
.acts { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.field { display: flex; gap: 8px; } .field input { flex: 1; min-width: 0; height: 42px; padding: 0 12px; border: 0; border-radius: 9px; background: var(--face); font-size: 16px; }
.opts { display: grid; gap: 6px; } .opt { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; border-radius: 9px; background: var(--face); text-align: left; }
.opt span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .opt small { color: var(--sub); } .opt svg { color: var(--tick); } .opt .off { opacity: 0; }
.meter { height: 12px; border-radius: 6px; background: var(--face); overflow: hidden; } .meter i { display: block; height: 100%; background: var(--go); transform-origin: left; transform: scaleX(0); }
.card .top { display: flex; align-items: center; } .card .top h3 { flex: 1; }
.block { display: grid; gap: 8px; padding-top: 14px; border-top: 1px solid var(--line); }
.photos { display: flex; gap: 8px; flex-wrap: wrap; } .photo-card, .photos .photo { width: 84px; height: 84px; border-radius: 6px; overflow: hidden; position: relative; background: var(--face); display: grid; place-items: center; color: var(--sub); }
.photos img { width: 100%; height: 100%; object-fit: cover; } .photos div button { position: absolute; top: 0; right: 0; width: 34px; height: 34px; display: grid; place-items: center; }
.photos div button svg { width: 22px; height: 22px; padding: 4px; border-radius: 6px; background: rgba(0,0,0,.7); color: #fff; } .photos em { position: absolute; left: 0; right: 0; bottom: 0; font-size: 11px; font-style: normal; line-height: 1.7; text-align: center; background: var(--go); color: var(--gok); font-weight: 700; }
.slot { display: flex; align-items: center; gap: 10px; } .slot .pic { width: 56px; height: 56px; border-radius: 6px; background: var(--face); flex: none; display: grid; place-items: center; color: var(--sub); overflow: hidden; } .slot .pic img { width: 100%; height: 100%; object-fit: cover; }
.slot div { flex: 1; min-width: 0; } .slot div b { display: block; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .slot small { color: var(--sub); } .slot .hot { color: var(--ink); font-weight: 700; }
.dyes { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.dye { width: 40px; height: 40px; position: relative; display: grid; place-items: center; border-radius: 9px; background: var(--d); box-shadow: inset 0 0 0 2px var(--rim); cursor: pointer; }
.dye input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.dyes .plain { margin: 0; } .dyes .sel { outline: 3px solid var(--go); outline-offset: 2px; }

.peek { position: fixed; left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top) + var(--topBarBlockSize, 40px) + 12px); width: min(430px, calc(100vw - 20px)); pointer-events: auto; background: var(--bg); padding: 6px 8px 8px; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.3); }
.peek .line { display: flex; align-items: center; } .peek .line .icon { width: 40px; } .peek .line b { flex: 1; min-width: 0; font-size: 16px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.peek .acts { flex-wrap: nowrap; padding: 2px 4px 2px; } .peek .acts button { flex: 1; padding: 0 6px; font-size: 14.5px; }
@media (max-width: 480px) { .pickbar button { flex: 1; padding: 0 6px; } .pickbar strong { flex: 1 0 100%; }
  .sheet:not(.busy) { place-items: end stretch; padding: 24px 0 0; } .sheet:not(.busy) .card { width: 100%; border-radius: 14px 14px 0 0; padding-bottom: max(18px, env(safe-area-inset-bottom)); } }

.tools .plain { margin-bottom: 6px; }

.hint { padding: 8px 15px 2px; font-size: 13px; color: var(--sub); word-break: keep-all; }

/* Cases: one closed box per group, with a few of its chips standing in the tray. */
.packs { height: 112px; padding: 0 10px; contain: strict; display: flex; }
.pack { width: calc(100% / var(--per)); height: 104px; flex: none; padding: 0 5px; text-align: left; }
.box { position: relative; display: flex; flex-direction: column; height: 100%; padding: 0 9px 9px; border-radius: 11px; background: var(--bg); box-shadow: inset 0 0 0 1.5px var(--line); }
.cap { display: flex; align-items: center; gap: 6px; height: 37px; flex: none; }
.cap b { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cap small { flex: none; font-size: 12px; color: var(--sub); white-space: nowrap; }
.hot .cap small { padding: 1px 7px; border-radius: 6px; font-weight: 700; background: var(--go); color: var(--gok); }
.tray { flex: 1; display: flex; justify-content: flex-start; align-items: flex-end; gap: 6px; padding: 0 8px; border-radius: 7px; background: var(--floor); box-shadow: inset 0 -5px 0 var(--line); overflow: hidden; }
.tray i { flex: 0 1 34px; height: 45px; margin-bottom: -2px; border: solid var(--m); border-width: 9px 4px 7px; border-radius: 5px 5px 0 0; background: linear-gradient(var(--c) 76%, var(--a) 76%); }
.pack[aria-expanded=true] .box { box-shadow: inset 0 0 0 2.5px var(--go); }
.pack[aria-expanded=true] .tray { background: var(--face); }
.gap { height: 12px; contain: strict; } .gap.end { height: 20px; background: linear-gradient(var(--line), var(--line)) 50% 9px / calc(100% - 30px) 1.5px no-repeat; }
@media (hover: hover) { .pack:hover .box { box-shadow: inset 0 0 0 2px var(--sub); } }
.hero[hidden] + .case { margin-top: 12px; }
/* A chip photo, large. */
.photos div .look { inset: 0; width: auto; height: auto; cursor: zoom-in; }
.sheet.full:not(.busy) { padding: 0; place-items: stretch; background: rgba(8,12,12,.86); }
.viewer { display: flex; flex-direction: column; min-width: 0; min-height: 0; height: 100%; }
.viewer .line { display: flex; align-items: center; gap: 4px; padding: 8px; background: var(--bg); }
.viewer .line b { min-width: 52px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .viewer .line b:nth-child(2) { font-size: 15px; }
.viewer .line [hidden] + b { padding-left: 10px; } .viewer .line .icon:last-child { margin-left: auto; }
.stage { position: relative; flex: 1; min-height: 0; touch-action: pan-y; }
.stage img { position: absolute; inset: 14px; margin: auto; width: calc(100% - 28px); height: calc(100% - 28px); object-fit: contain; pointer-events: none; user-select: none; }
.viewer .acts { justify-content: center; padding: 10px 12px max(12px, env(safe-area-inset-bottom)); background: var(--bg); } .viewer .acts button { flex: 1; max-width: 220px; }
/* Cutting a photo: exactly what the chip will show, name and all. */
.cut { position: relative; height: 288px; overflow: hidden; border-radius: 10px; background: #0b0f10; touch-action: none; cursor: grab; user-select: none; } .cut:active { cursor: grabbing; }
.cut:focus-visible { outline: 3px solid var(--go); outline-offset: 2px; }
.cut img { position: absolute; left: 50%; top: 50%; max-width: none; transform-origin: 0 0; pointer-events: none; }
.hole { position: absolute; inset: 0; margin: auto; pointer-events: none; box-shadow: 0 0 0 2px var(--go), 0 0 0 600px rgba(8,12,12,.66); }
.hole .art { background: none; transform-origin: 0 0; }
.dials { display: grid; gap: 2px; } .dials label { display: grid; grid-template-columns: 76px minmax(0, 1fr); align-items: center; font-size: 14px; white-space: nowrap; } .dials input { width: 100%; height: 40px; accent-color: var(--go); cursor: pointer; }
.card .top small { font-size: 13px; font-weight: 500; color: var(--sub); }
`;var $=7,j=new Map;function S(t,f,i){let d=`${t}|${f}|${i}|${devicePixelRatio}`;if(j.has(d))return j.get(d);let c=Math.min(4,devicePixelRatio||1),x=Object.assign(document.createElement("canvas"),{width:Math.round(t*c),height:Math.round(f*c)}),e=x.getContext("2d");e.scale(x.width/t,x.height/f);let r=a=>`rgba(20,14,30,${a})`,h=a=>`rgba(255,255,255,${a})`,s=(a,l,k,z,M)=>{e.fillStyle=a,e.fillRect(l,k,z,M)},n=f-$,v=12,o={x:7,y:17,w:t-14,h:n-17-14};s(h(.32),0,0,2.5,n),s(r(.14),t-3,0,3,n),s(h(.5),0,0,t,1.6),s(r(.2),0,n-2.5,t,2.5);let b=t/2-3;for(let a=5;a<15;a+=3.4)for(let[l,k]of[[7,b-14],[b+14,t-15]])s(r(.3),l,a,k-l,1.2),s(h(.4),l,a+1.2,k-l,1);e.beginPath(),e.ellipse(b,10,10.5,4.4,0,0,7),e.fillStyle=r(.24),e.fill(),e.strokeStyle=h(.5),e.lineWidth=.9,e.stroke();for(let a of[8.5,t-8.5])e.beginPath(),e.arc(a,n-7.5,3.2,0,7),e.fillStyle=r(.3),e.fill(),e.beginPath(),e.arc(a,n-7.5,2.2,0,7),e.fillStyle=h(.6),e.fill(),s(r(.5),a-1.6,n-8,3.2,1);e.beginPath(),e.moveTo(t/2-5,n-10),e.lineTo(t/2+5,n-10),e.lineTo(t/2,n-5),e.fillStyle=r(.34),e.fill(),e.lineWidth=1.6,e.strokeStyle=r(.26),e.beginPath(),e.roundRect(o.x-.4,o.y-.4,o.w+.8,o.h+.8,3),e.stroke(),s(h(.45),o.x+1,o.y+o.h+1.2,o.w-2,1.2),e.save(),e.beginPath(),e.rect(o.x,o.y,o.w,o.h),e.clip(),e.fillStyle=h(.14);for(let[a,l]of[[.62,.84],[.9,.97]])e.beginPath(),e.moveTo(o.x+o.w*a,o.y),e.lineTo(o.x+o.w*l,o.y),e.lineTo(o.x+o.w*l-o.h*.45,o.y+o.h),e.lineTo(o.x+o.w*a-o.h*.45,o.y+o.h),e.fill();e.restore(),e.fillStyle=i,e.beginPath(),e.rect(0,0,t,n),e.moveTo(6,0),e.lineTo(t-v,0),e.lineTo(t,v),e.lineTo(t,n-5),e.arcTo(t,n,t-5,n,5),e.lineTo(5,n),e.arcTo(0,n,0,n-5,5),e.lineTo(0,6),e.arcTo(0,0,6,0,6),e.closePath(),e.fill("evenodd");let m=n*.56;s(i,0,m,2,12),s(i,t-2,m,2,12),s(i,0,n,t,$);let w=13,u=t-26,y=Math.floor((u-3)/6),p=(u-3)/y;e.fillStyle="#3b7a60",e.beginPath(),e.roundRect(w,n,u,$,[0,0,2,2]),e.fill();for(let a=0;a<y;a++){let l=w+1.5+p*(a+.5)-1.9;s("#e9ad35",l,n,3.8,5),s("#ffe07a",l,n,1.6,5)}s(r(.25),w,n,u,1.3);let g=`url(${x.toDataURL()})`;return j.set(d,g),g}var C=({mid:t,ink:f})=>{let i=f[0]+f[1]+f[2]<384;return t.map(d=>Math.round(i?255-(255-d)*.16:d*.2)).join()},B=({h:t,L:f})=>({css:()=>T,font:["Theme Chip","./font/chip.woff2","500 800"],words:{name:"테마 패키지",unit:"컬렉션",color:"칩 색",photo:"칩 사진",cover:"칩",back:"목록으로",adding:"올리는 중",colorHelp:"목록에서 보이는 칩의 색이에요.",photoHelp:`칩에 보이는 사진이에요.
누르면 크게 보고, 다시 맞추거나 칩에 쓸 사진을 골라요.`},dye:i=>`--c:rgb(${i.cloth.join()});--a:rgb(${i.label.join()});--m:rgb(${i.mid.join()});--i:rgb(${i.ink.join()});--o:rgb(${C(i)});`,item({t:i,tag:d}){let c=t("span.art",{},t("i.say",{},t("i"),t("i")),t("b",{},t("span",{},i.name)),t("u")),x=t("span.chip",{},c),e=d&&t("em",{},d);return{el:t("button.rec",{},x,e||null),art:c,chip:x,mark:e}},shows:60,veil:i=>({"--vo":+(1-i/100).toFixed(2)}),tint(i,d,c,x,e=this.shows){let r=c?null:f.scene(x);i.art.classList.toggle("photo",!!c),i.art.classList.toggle("chat",!!r),i.chip.style.cssText=d+(r?`--p:${r.page};--pb:${r.bot};--pu:${r.user};--pt:${r.text};--pq:${r.quote};--pm:${r.mine};`:c?Object.entries(this.veil(e)).map(h=>h.join(":")).join(";"):""),i.art.style.backgroundImage=c?`url("${c}")`:""},head:i=>t("button.sign",{},t("b",{},i.title),t("small",{},`${i.items.length}개`),t("span",{icon:"more"})),hero:(i,d)=>[t("p",{},"지금 쓰는 테마"),t("h2",{},i),d],pack(i,d){let c=t("small");return{badge:c,el:t("button.pack",{},t("span.box",{},t("span.cap",{},t("b",{},i.title),c),t("span.tray",{},d.map(x=>t("i",{style:x})))))}},layout({groups:i,view:d,width:c,open:x,flat:e}){let r=c-14,h=Math.max(3,Math.floor(r/(r<480?88:104))),s=Math.floor(r/h),n=s-8,v=Math.max(Math.round(n*1.14),107)+7,o=[],b=p=>o.push({cls:"aisle",high:44,things:[{g:p}]}),m=p=>{for(let g=0;g<p.length;g+=h)o.push({cls:"cells",high:v+12,things:p.slice(g,g+h)})},w=p=>p.items.map(g=>({t:g})),u=Math.max(2,Math.floor(r/186));if(e)if(d==="name"){let p=i[0]?.isNew,a=(p?i.slice(1):i).flatMap(l=>l.items.map((k,z)=>({t:k,tag:z?"":l.title})));p&&(b(i[0]),m(w(i[0])),a.length&&b({title:"모든 테마",items:a.map(l=>l.t)})),m(a)}else for(let p of i)b(p),m(w(p));else{(o.length||i.length)&&o.push({cls:"gap",high:12,things:[]});for(let p=0;p<i.length;p+=u){let g=i.slice(p,p+u),a=g.find(l=>l.title===x);o.push({cls:"packs",high:112,things:g.map(l=>({pack:l}))}),a&&(b(a),m(w(a)),o.push({cls:"gap.end",high:20,things:[]}))}}let y=p=>`.chip::after{background-image:${S(n,v,p)}}`;return{rows:o,art:[n-14,v-38],style:`--cell:${s}px;--j:${v}px;--in:${Math.floor((c-s*h)/2)}px;--per:${u}`,css:`${y("#e2e9e6")}:host(.night) ${y("#171d1f")}`}}});export{B as default};
