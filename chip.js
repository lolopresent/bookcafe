var M=`/* Theme chips: flat and quiet, so the only colours on the screen are the themes' own. */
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
.art b { position: absolute; left: 0; right: 0; top: 0; padding: 4px 5px 2px; font-size: 12px; font-weight: 700; line-height: 1.28; letter-spacing: -.02em; color: var(--i); }
.art b span { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; word-break: keep-all; overflow-wrap: anywhere; }
.art u { position: absolute; left: 0; right: 0; bottom: 0; height: 9px; background: var(--a); text-decoration: none; font-size: 11px; font-weight: 700; line-height: 16px; text-align: center; }
/* With a picture, the name keeps its place and the label fades into the picture below it. */
.photo b { padding-bottom: 20px; background: linear-gradient(var(--c) calc(100% - 20px), transparent); }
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
@media (max-width: 480px) { .tools { flex-wrap: wrap; gap: 0; } .find { order: -1; flex: 1 0 100%; max-width: none; margin: 0 0 10px; } .tabs { max-width: none; flex: 1 0 100%; } .pickbar button { flex: 1; padding: 0 6px; } .pickbar strong { flex: 1 0 100%; }
  .sheet:not(.busy) { place-items: end stretch; padding: 24px 0 0; } .sheet:not(.busy) .card { width: 100%; border-radius: 14px 14px 0 0; padding-bottom: max(18px, env(safe-area-inset-bottom)); } }

.tools .looks { margin-bottom: 6px; } @media (max-width: 480px) { .tools { gap: 8px; } .tools .looks { margin: 0; } }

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
.tones { display: flex; gap: 6px; padding: 10px 15px 2px; }
.tones button { min-height: 36px; padding: 0 12px; border-radius: 9px; font-size: 14px; font-weight: 600; background: var(--bg); color: var(--sub); }
.tones small { margin-left: 5px; font-size: 12px; font-weight: 500; opacity: .8; }
.tones button[aria-pressed=true] { background: var(--ink); color: var(--bg); }
`;var T=7,j=new Map;function S(t,m,i){let s=`${t}|${m}|${i}|${devicePixelRatio}`;if(j.has(s))return j.get(s);let d=Math.min(4,devicePixelRatio||1),c=Object.assign(document.createElement("canvas"),{width:Math.round(t*d),height:Math.round(m*d)}),e=c.getContext("2d");e.scale(c.width/t,c.height/m);let g=a=>`rgba(20,14,30,${a})`,h=a=>`rgba(255,255,255,${a})`,p=(a,l,x,z,$)=>{e.fillStyle=a,e.fillRect(l,x,z,$)},n=m-T,k=12,o={x:7,y:17,w:t-14,h:n-17-14};p(h(.32),0,0,2.5,n),p(g(.14),t-3,0,3,n),p(h(.5),0,0,t,1.6),p(g(.2),0,n-2.5,t,2.5);let f=t/2-3;for(let a=5;a<15;a+=3.4)for(let[l,x]of[[7,f-14],[f+14,t-15]])p(g(.3),l,a,x-l,1.2),p(h(.4),l,a+1.2,x-l,1);e.beginPath(),e.ellipse(f,10,10.5,4.4,0,0,7),e.fillStyle=g(.24),e.fill(),e.strokeStyle=h(.5),e.lineWidth=.9,e.stroke();for(let a of[8.5,t-8.5])e.beginPath(),e.arc(a,n-7.5,3.2,0,7),e.fillStyle=g(.3),e.fill(),e.beginPath(),e.arc(a,n-7.5,2.2,0,7),e.fillStyle=h(.6),e.fill(),p(g(.5),a-1.6,n-8,3.2,1);e.beginPath(),e.moveTo(t/2-5,n-10),e.lineTo(t/2+5,n-10),e.lineTo(t/2,n-5),e.fillStyle=g(.34),e.fill(),e.lineWidth=1.6,e.strokeStyle=g(.26),e.beginPath(),e.roundRect(o.x-.4,o.y-.4,o.w+.8,o.h+.8,3),e.stroke(),p(h(.45),o.x+1,o.y+o.h+1.2,o.w-2,1.2),e.save(),e.beginPath(),e.rect(o.x,o.y,o.w,o.h),e.clip(),e.fillStyle=h(.14);for(let[a,l]of[[.62,.84],[.9,.97]])e.beginPath(),e.moveTo(o.x+o.w*a,o.y),e.lineTo(o.x+o.w*l,o.y),e.lineTo(o.x+o.w*l-o.h*.45,o.y+o.h),e.lineTo(o.x+o.w*a-o.h*.45,o.y+o.h),e.fill();e.restore(),e.fillStyle=i,e.beginPath(),e.rect(0,0,t,n),e.moveTo(6,0),e.lineTo(t-k,0),e.lineTo(t,k),e.lineTo(t,n-5),e.arcTo(t,n,t-5,n,5),e.lineTo(5,n),e.arcTo(0,n,0,n-5,5),e.lineTo(0,6),e.arcTo(0,0,6,0,6),e.closePath(),e.fill("evenodd");let v=n*.56;p(i,0,v,2,12),p(i,t-2,v,2,12),p(i,0,n,t,T);let b=13,u=t-26,w=Math.floor((u-3)/6),y=(u-3)/w;e.fillStyle="#3b7a60",e.beginPath(),e.roundRect(b,n,u,T,[0,0,2,2]),e.fill();for(let a=0;a<w;a++){let l=b+1.5+y*(a+.5)-1.9;p("#e9ad35",l,n,3.8,5),p("#ffe07a",l,n,1.6,5)}p(g(.25),b,n,u,1.3);let r=`url(${c.toDataURL()})`;return j.set(s,r),r}var R=({h:t,L:m})=>({css:()=>M,font:["Theme Chip","./font/chip.woff2","500 800"],words:{name:"테마 레코드샵",unit:"묶음",color:"칩 색",photo:"칩 사진",cover:"칩",back:"목록으로",adding:"올리는 중",colorHelp:"목록에서 보이는 칩의 색이에요.",photoHelp:"칩에 보이는 사진이에요. 여러 장 넣고, 눌러서 맨 앞 사진을 바꿔요."},dye:i=>`--c:rgb(${i.cloth.join()});--a:rgb(${i.label.join()});--m:rgb(${i.mid.join()});--i:rgb(${i.ink.join()});`,item({t:i,tag:s}){let d=t("span.art",{},t("i.say",{},t("i"),t("i")),t("b",{},t("span",{},i.name)),t("u")),c=t("span.chip",{},d),e=s&&t("em",{},s);return{el:t("button.rec",{},c,e||null),art:d,chip:c,mark:e}},tint(i,s,d,c){let e=d?null:m.scene(c);i.art.classList.toggle("photo",!!d),i.art.classList.toggle("chat",!!e),i.chip.style.cssText=s+(e?`--p:${e.page};--pb:${e.bot};--pu:${e.user};--pt:${e.text};--pq:${e.quote};--pm:${e.mine};`:""),i.art.style.backgroundImage=d?`url("${d}")`:""},head:i=>t("button.sign",{},t("b",{},i.title),t("small",{},`${i.items.length}개`),t("span",{icon:"more"})),hero:(i,s)=>[t("p",{},"지금 쓰는 테마"),t("h2",{},i),s],pack(i,s){let d=t("small");return{badge:d,el:t("button.pack",{},t("span.box",{},t("span.cap",{},t("b",{},i.title),d),t("span.tray",{},s.map(c=>t("i",{style:c})))))}},layout({groups:i,recent:s,view:d,width:c,open:e,flat:g}){let h=c-14,p=Math.max(3,Math.floor(h/(h<480?88:104))),n=Math.floor(h/p),k=n-8,o=Math.max(Math.round(k*1.14),107)+7,f=[],v=r=>f.push({cls:"aisle",high:44,things:[{g:r}]}),b=r=>{for(let a=0;a<r.length;a+=p)f.push({cls:"cells",high:o+12,things:r.slice(a,a+p)})},u=r=>r.items.map(a=>({t:a})),w=Math.max(2,Math.floor(h/186));if(s&&(v(s),b(u(s).slice(0,p))),g)if(d==="name"){let r=i[0]?.isNew,l=(r?i.slice(1):i).flatMap(x=>x.items.map((z,$)=>({t:z,tag:$?"":x.title})));r&&(v(i[0]),b(u(i[0])),l.length&&v({title:"모든 테마",items:l.map(x=>x.t)})),b(l)}else for(let r of i)v(r),b(u(r));else{(f.length||i.length)&&f.push({cls:"gap",high:12,things:[]});for(let r=0;r<i.length;r+=w){let a=i.slice(r,r+w),l=a.find(x=>x.title===e);f.push({cls:"packs",high:112,things:a.map(x=>({pack:x}))}),l&&(v(l),b(u(l)),f.push({cls:"gap.end",high:20,things:[]}))}}let y=r=>`.chip::after{background-image:${S(k,o,r)}}`;return{rows:f,style:`--cell:${n}px;--j:${o}px;--in:${Math.floor((c-n*p)/2)}px;--per:${w}`,css:`${y("#e2e9e6")}:host(.night) ${y("#171d1f")}`}}});export{R as default};
