var x=e=>(e/=255)<=.04045?e/12.92:((e+.055)/1.055)**2.4,E=e=>Math.round(255*Math.max(0,Math.min(1,e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055)));function b([e,o,A]){e=x(e),o=x(o),A=x(A);let t=Math.cbrt(.4122214708*e+.5363325363*o+.0514459929*A),a=Math.cbrt(.2119034982*e+.6806995451*o+.1073969566*A),n=Math.cbrt(.0883024619*e+.2817188376*o+.6299787005*A),p=1.9779984951*t-2.428592205*a+.4505937099*n,s=.0259040371*t+.7827717662*a-.808675766*n;return[.2104542553*t+.793617785*a-.0040720468*n,Math.hypot(p,s),(Math.atan2(s,p)*180/Math.PI+360)%360]}function m(e,o,A){let t=o*Math.cos(A*Math.PI/180),a=o*Math.sin(A*Math.PI/180),n=(e+.3963377774*t+.2158037573*a)**3,p=(e-.1055613458*t-.0638541728*a)**3,s=(e-.0894841775*t-1.291485548*a)**3;return[4.0767416621*n-3.3077115913*p+.2309699292*s,-1.2684380046*n+2.6097574011*p-.3413193965*s,-.0041960863*n-.7034186147*p+1.707614701*s]}function f(e,o,A){let t=m(e,o,A);for(let a=0;a<12&&t.some(n=>n<-.002||n>1.002);a++)t=m(e,o*=.88,A);return t.map(E)}var V=[..."ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ"],z=new Intl.Collator("ko",{numeric:!0,sensitivity:"base"});var K=new Set("dark light the my new simple theme themes ui css ver version day night black white pink blue red green purple yellow brown gray grey mobile pc st sillytavern silly 테마 다크 라이트 새 내 심플 블랙 화이트 핑크 블루 레드 그린 퍼플 옐로우 브라운 그레이 모바일 낮 밤 검정 하양 분홍 파랑 초록 보라 이름 없는".split(" "));var v=14,u=46,g=[["cat",78],["plant",66],["lamp",68],["globe",74],["bush",78],["radio",84],["pile",90]],N=e=>{let o=7;for(let A of e)o=Math.imul(o^A.codePointAt(0),16777619);return o^=o>>>15,o>>>0};function y(e,o){let A=h=>{let i=0;for(let r of h)i+=r.length>1?18:/[\ufe0f\u200d]/.test(r)?0:/[\u1100-\uffff]/.test(r)?15.6:/\d/.test(r)?13.6:/[A-Za-z]/.test(r)?11.8:9;return i},t=e.normalize("NFC").split(/\s+/).filter(Boolean).map(A),a=h=>{let i=1,r=0;for(let d of t)for(r&&r+7.5+d>h&&(i++,r=0),r+=(r?7.5:0)+d;r>h;)i++,r-=h;return i},n=N(o||e),p=["head","foot","lines"][n%3],s={head:45,foot:57,lines:49}[p],l=74+(n>>>5)%4*4,c=a(l*2-s);for(;l<90&&a(l*2-s)>1;)l+=2;return c=a(l*2-s),{kind:p,over:c>3,h:l,w:c===1?21:c===2?26:35}}var w=e=>{let[o,A,t]=b(e),a=.5+o*.6,n=(p,s)=>f(Math.max(.09,Math.min(.985,o+p)),A*s,t);return[f(Math.max(.1,o*.42),Math.min(.09,A),t),n(-.16*a,1),n(-.085*a,1.05),e,n(.06,.95),n(.13,.75)]},k=e=>`rgb(${e.join()})`;function C(e){return w(e.cloth).map((o,A)=>`--c${A}:${k(o)};`).join("")+w(e.label).map((o,A)=>A&&A<5?`--a${A}:${k(o)};`:"").join("")}var B=`/* Pixel art, 1 dot = 2px. */
:host(.night){--row:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABsBAMAAAAfy6TRAAAAJFBMVEXLilSkZjyIUDBrPChIJhk+KDM1ISwoGCIpFyIeERocDhAVCxO7VUagAAAA9ElEQVR42u2ZQQ7CIBBFP4S1kRuQXsFbewXvYjiBXKAZXRilkNRWoZbqn03DMHn8zp92gzqhbmgQ2BzQiE8TrnBNU1p0+Zy5JIVrmlLBlEtIE7vCNU0hkMCfBjr28A+A/mMRyyjUNIXAPGQSKOxhCWUlhZqmbA8o7wKFPZwJdJzD9oB+bYWOpkwB3fZf2dPl6kD3bYWepswbdF36/+OXsi7Qs4cEEthsKNv8nVSmsIsXfwHAqP5O/L0iLzFpKvRRsk0e8RAAQK+fWzbZNcMqAEZiSUgZGB5lrvaxlxaoLjt93KQAvKoIANQe6rCwKeVzeKwMvAGKoTazGT+EIQAAAABJRU5ErkJggg==);--post:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAABsBAMAAABUT7V5AAAAElBMVEWwcT+PVzN0QytXMR8sFxIVCxDutvi+AAAAKUlEQVR42mN2+Chtz8TAwMBADsFIiuL/5NlBHbfQ2HLSQ4OKTmOkkR0A2/cGZXnRu+kAAAAASUVORK5CYII=)}
:host(.day){--row:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABsBAMAAAAfy6TRAAAAJFBMVEXgpGnAf0mkZjqFUzyFUC96SjVqPixkOipbNCJWMB8/IRksFxInGPqPAAABAUlEQVR42u2ZQQ6CMBREh4YFS7xB0xOYeAXPwrlYexovIOkFDC4JMehCsZSooK1SdP6qv528TP8AG6IN/JYAgcEB49PB3kgde4YSYsr7rb2xdOwZiodQdqW94dozFAIJ/Gmg5Az/AKjfNvEZh4KhENivZhDYcIYulIkcCoYyP2DzKrDhDEcCJZ/D8IB6aoeSoQwB5fyvrJmyd6D8tkPNUMY96ML1+8c3ZVqg5gwJJDDYihbB/5PqOczqvF2WAB76z+r8ouhLYgDKtEVlLF+Vqisv2kUlbgplncZdFYCkNpLCZphSQHJU7ZktiAy/BJ5dEqXt/N5xlCJWvkNZ+wauPAPP4oE17bjEcfIAAAAASUVORK5CYII=);--post:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAABsBAMAAABUT7V5AAAAElBMVEXgpGnAf0mkZjqFUC9bNCIsFxKr5ogCAAAAKUlEQVR42mN2+Chtz8TAwMBADsFIiuL/5NlBHbfQ2HLSQ4OKTmOkkR0A2/cGZXnRu+kAAAAASUVORK5CYII=)}
.p-cat{width:78px;height:96px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACcAAAAwCAYAAACScGMWAAAEZ0lEQVR42u1ZTWgbRxh9MkvBERTSYspCEZTmEsssBQlRxYfNoSsF2mAMDRgTkYvxrRDiHFos5xDLpJTIGAI9FN0EiSElENxCFJVi0dZugkRhsXwICiluqSihbjHYCoawPcizmt0d7czsWhBoPxCrnZ0dvfl+3zcCjiQRP2uRD45ZyLq7e4dS6yvk5ermQ3vQSGcsAGg01yNhQQEAvbaMKPSN2dwBABRLJWjxGIx0xgoK0L1hs7kD/XQIcADQbj+3r/WfSkiOz0gDpIGRDSdbJnBakwI3RN8kWybO77ft+9XvuwBl/KQvsLBmJUIArkVVG2ByfEYI4HEB84Crn9Ici53fb9sAry7eQPaDhNCiZnMnFChfzQFAdPojAMAUgNX7DQBA5bsGVHUE1UoNRlb3XInoqRiQigEA9m9/c/zg+gkdMKxrV2LHkh+Z4NaiqkNjskLem5pIYC2qOoIscLQSYOAAG9NGmdd+INeiKlbaL8KDe5Xkf3CvPLh3T73zH9Tc1OT7+Dx/DWHnLn31WKpWD7mpDUvei2eEdyszV1hzpFAPSp62njnud/cOLakK4SxBPfm0cN1rvomEJ9n2m+sGJioRwsGKpZIDHE2bWKD+un7LHnvz2ifMqkLWINVhfjaF5PiMMP2P0CTx6uINf2efcFKm/GIZhYUcs2S5NSYLDAAU2vZGOoPJS7PcnJRfLAMACgs5x3cRU9K/98brr0WENEdrcPLSbN/k6daeI1UUv/aMEY0F6eYifi0dDTKIBDElF5wbpAxQWlNhe9+IaDdlpMWT61FDJAWMVgR5TxFt8749c8bx7MONDfu7+1mQBrxu9qpUUus284poN/Xiaa+CzP/5O+o/F4DWl93FLm5g6a237efZkNWkbj5EUstY3B3t7h1a65st6869Tct6eWhZL7uHMdYv0/YnET9rP7tzb9MqfHHbsv5pCR3a0O/S6/uyEh4hePKoieTFP/DkUdOTgINwt0CtIYsQHKkdADB96yRofwnja0f+JhYQbkKwer9hJ2EeIMLdeAdBf+/3FOA+hVJ4Jq1War7tn9ukW+a20HzPGUulhmpFggkXl8swsrrjh1j9LD1G5hKQPCkul20FcGk6rTUjqzM5Hu8kYEwbxZg2yqXljeZ65MHdngKGTww75isygaCqIw7/83suE7VaPMZUwhDPD4h5RNksmbdlbkuZdsvcRuegg/xKjQ+uWqnZ5uknNxc+456n5Fdq0qejTHBufwsrxI94MnclByOrY/jEMAqXdX/NDboTC10hWA6qp2KOg8GbC15m/OMPj4W6LmLmcxdyKC53qb5by4o7tI10xiqWSgPRBO135y7kMHclZ1uqWqmhc9Bx8EClX2jrqZhwXmNF7PzcxwASdr0kf7zQEUqSPNHa/GwKD+6W/c16MuptCZeKz/Drb3ueuayxLjCvm7Tbz6GqI3bAVSs12w1Y/cbAGhy6l+i3Tueg020rL+tMWi/c4AQVvw3y2sbIoNMBb4N+dOpfsk2YCFKmjQYAAAAASUVORK5CYII=)}
.p-plant{width:66px;height:102px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACEAAAAzCAMAAAAuJJHNAAAAkFBMVEUAAADoeFoaDBS/3H56tVhDiUrEQz8jYDoUOjANHyKPJTNaFSYvDRv/tYoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADG+ep1AAAAMHRSTlMA/////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADWsa+wAAABXElEQVR42q2UgY6DIBBE7QKFRe//f/eYWUCw1jPmpm1i9DHMbA3LMktElkuJc17+AK4RAs4HeUYwIQg14iMxE9ICRBTxB6eacCf8KeE8ifIsehBRronwQagzGaF3iJiOu+hAJFgMhCziWcKIUIlyW5qBcBQKwhKk8itDCda49yj+zjMBidT7VMJjeZE2i4lQIjORcGlpLSUIbwQ2gYX2kVjVYEAgUb5J98IwMSQUwRqEMkur67FRMCnW0yIOM5MWkUSCZmARhogAopoFgL4HVP2LlBYGSH83i2JDtAPtJcHAMDHswQA7oAgjtasCoQG+BLT3RREwHgkVH84L7VtYa4I12IRllO/A0CbWYfFhW88ybRyvb/pX4v1N94ny12xnmg4I2NS9y1XOeV3X+QC5QWQSPyQM2J4Q70uiBhmJ44F4g8gHYntKvC4IBNmJkxjDVL8TeSI2OT37R/X7v0nXFyF9lxEEAAAAAElFTkSuQmCC)}
.p-bush{width:78px;height:102px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACcAAAAzCAMAAAAjOuGKAAAAkFBMVEUAAAAaDBQjYDpDiUoNHiMUOjB8s+JKfcC/3H56tVgvS48dKlz/8NLA5vZVKiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAS3dj+AAAAMHRSTlMA//////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADYnhDzAAABoklEQVR42r2TjW6DMAyEc4m9JXTt+z/u7hxSEKUUaWgWgjZ8ufNPSGkJpDMBtDMgaq1nQFQjCZzijJI4ZNFmLhcrR6TyI9gKuVxwJFjbk8t79oho9A3Gcs6FESw2jk11tNY5N2J8BLzC1JEWptk8B5d5ecBYyUmqtOD4x53WvNx0wxNrqrN1R24xL3zNK56LnJWmxEpuxclFwcHpsbZV1qrSeQtO73WtsASpsROswNmXzgWmwNIbSE1rxjqceYbcoMrSG0iNJUa9XJWcCaKyaWH0kNZSY+HFkc26FKHeQ3ID5EDZZvkC5JSTqQMxP8LDuVZ3Nce40POGstFAGDMHxNSqdpo4LUWrrIuqrPkYaFxzXo9HNy2BdEpthLZFchwS5cgldK1BBaY+l9KUbmQRXI4kuoX3cnv7ss8zCq4vxtyWo4oRaeESxkjefiedS+u9R9zH7/1fOSyheeBNFbjvxxbE1368cN/78Wo8cXUW4a9pmm63m70WdJYL5y2315/LuelnG/Y3Lnzv4fu+3NGYy7i54DW3f7wu56YNZ/h4pHcO8y+urhb4CocBxAAAAABJRU5ErkJggg==)}
.p-lamp{width:68px;height:102px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAzCAMAAADFEyrOAAAAkFBMVEUAAAD52nj/9sQaDBTEQz/irUN0QByxdSp6tVi/3H5DiUojYDo9HRYUOjANHyIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABInQCDAAAAMHRSTlMA//////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADYnhDzAAAA2klEQVR42s3UwQ6EIAwEUHAWRVj9/8/dqijYAjV7ci4m8jKGCDXmCm4xleBzC/4kzllrBwo9nENLnKRqckmrpihp1egkiYIIg1KcBu2Sag0rqdXoJAlOSiNKRI0sETWQ4jRol7CaVFIlR01dlIYdNhk8Iezgu8F9+1fhIKaXV5F59h6KIBOgCCIRSolKfJcgeL+LuLbNLkJcOh8KW+LSI5EAibW366gJMgTWV/zpfHab63nQ1VRav2ahmziCvY8wItPIxqHNOcA0crK9ZOE7wygiprdO2NUuL/MP9gQMQ0IqER8AAAAASUVORK5CYII=)}
.p-globe{width:74px;height:96px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAwCAMAAAChW0MZAAAAkFBMVEUAAAAaDBTA5vZ8s+K/3H56tVh0QBz/9sRDiUodKlwvS4/52nixdSojYDrirUMQFDJKfcAUOjCmXzN8QSfPikhVKiA1Ghrwu3T/+vAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADykKr+AAAAMHRSTlMA////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC8HsbuAAABsUlEQVR42qXVyZaDIBAF0CCBIIqCmuH/v7RrQjBiNv2W4Z4qKTjkdjtE5dwuA4sPzAC5gkJ2N7RcMTqzSbVRJ9Fat5iqDbN4Yoi6O6RSOvphqhmiO8e4oqKfKibo8/mAYqZPTNp9MAaUqxSwUR0+ihGoAAqbGyrGSg24O2PwZ0aBEDbHYiMxKtU5YwS5kLp7S+H3OocCUUg6K+99T4obEiMCKN2zCqSsKqoLgU0p5RKpsVaQhEbLt0Op5Ptca3jo4wkaQUcFC/X5aZNRANTPopDpTFDtI/GIalXFZZS41JeCRnR8eW5YStQ0DJGNnB2rIKVmiwqLxSgIrpcDJYMjNBPiYjHu447EUkGiJlG8fbxVmN7UCtnkY742SQyVLoiVpysRjsi4ojKjbbHpZfyhIGa9T2x6CrevEbARWJ15xtJHhAxSCMV+I2HjXGIbCJgdJXhyto3w/bIAbcnlO6cq8vPRnB7DaH8RHh2p278VPuHS8aonLGzv95vUtixrExLZFbBlfZ6HupHaNlILovX5zdSy7VnYAHq9TqzKSuaMgK0lTyINRHt8PfM6kh/DUM3/vj+V7Cm7l8KCQQAAAABJRU5ErkJggg==)}
.p-radio{width:84px;height:70px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAjCAMAAADVEmihAAAAkFBMVEUAAACPJTMaDBTEQz/oeFr/tYr/9MdVMDA+IicdEBkrFx8vDRv52njs06zJpoz/+vDD0NZbP0qScGoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACpUAXWAAAAMHRSTlMA////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABdHdWBAAAA3UlEQVR42s2U2w6DIAxABTZs2cDL/3/syqVYZ1RctmSHxNTm5Gh8sOsa0V2zOeqvmz+J/s3j9SljupJ5b0RfUm+NfKj2Eb55JsyzsFL7DMCZShLmA+DiwiaMLazVmoVd1RC1SVUER5s3lTZVFdFDVbxpqkZ3Q1WXJpnH6tJE53BfhSWZolm1LFmpAiAfV6rDMFhvxFC+AFQcR0lg1bKqCBBNRKSNpy/kwySGoqpapCamjfU+zHJgNSquNLMaQpgnObCa5JRExUzrYVGVQpTiBqmecFF9NKF0yy8j070AQN4WOpvf5PkAAAAASUVORK5CYII=)}
.p-pile{width:90px;height:96px;background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC0AAAAwCAMAAACyjAPtAAAAkFBMVEUAAAAaDBRKfcBDiUoOGSr/8NLs06x8s+IvS496tVgjYDroeFr/+vCPJTPEQz/irUNkOXz52ngvDRsVDSCScGqQWaBBJVrJpox8QSdVKiC5oKzo1timXzPPikgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADC+XnQAAAAMHRSTlMA//////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAACQAfL9AAABR0lEQVR42sWS65KCMAxGjdJ6Q2N2qxQX3/81N23sUrQtxT97ZrjMlwMTQlarV+AOLzdF4Acm1zq91r6Dp6YT1lqB72Zl59nBWtsqpWBWtsPweFhHr3RZB62UFbXvtTblbkBr1Wqh64xRxdd7m2Er2F1Rj21uxLVTbDzYxnnQ/bvtPpL7lmeqbHeY+RE+bZOW4Y+JPcbxM3BliNwZIhuemc+T9jV6X8j8/kb2hUG8vCGZmi7vjO12LLZvDOLtDcki23f4PYtMBfYM0T7HWIJqO0wFNgzRJoeUwlS8jZi1pfShfWAQDzmkFGa40G5qkYHDkSE6Jhnz8DPn7WgJ4cwQnZNIHi2htxHTtuSxfWIQT0kkj5dwgc3r+lWFW1nYMkTbPGMRqm2ZIawZonUeKcpUvI1YsKX4kb1jEHd5pCgzXGg3zZKVhXpWv6FTOJJYCCGbAAAAAElFTkSuQmCC)}
/* The café has its own look, day or night. Dots are 2px. */
:host { font: 15px/1.5 var(--px); color: var(--ink); --px: "Cafe Gowun", "Pretendard", "Noto Sans KR", sans-serif; --rh: 216px; --mark: var(--gold); }
:host(.night) { --bg: #1e131f; --face: #38222f; --ink: #fbe9cb; --sub: #cfae9c; --line: #0d070d; --hi: #6b4350; --lo: #21131d; --gold: #f2b84b; --on-gold: #2a1410; --bad: #ff9b86; --paper: #f1dcb4; --paper2: #cda878; --pen: #3b2018; }
:host(.day) { --bg: #f3dfb9; --face: #fff2d6; --ink: #3a2018; --sub: #7b5342; --line: #4a281c; --hi: #ffffff; --lo: #dcbb8b; --gold: #b5472e; --on-gold: #fff5e0; --bad: #a82222; --paper: #fff6de; --paper2: #dcbf90; --pen: #3b2018; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
[hidden] { display: none !important; }
button, input { font: inherit; color: inherit; margin: 0; }
button { background: none; border: 0; padding: 0; cursor: pointer; touch-action: manipulation; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: square; stroke-linejoin: miter; flex: none; display: block; }
h1, h2, h3, h4, .main, .plain, .quiet, .tabs button, .peek .line b { font-family: var(--px); font-weight: 400; }

.veil { position: fixed; inset: 0; background: rgba(8,4,8,.6); display: grid; place-items: center; pointer-events: auto; }
.room { width: min(1000px, 100vw); height: min(860px, 100dvh); display: flex; flex-direction: column; background: var(--bg); overflow: hidden; position: relative; border: 4px solid var(--line); }
@media (max-width: 1040px), (max-height: 880px) { .room { width: 100vw; height: 100dvh; border: 0; padding-top: env(safe-area-inset-top); } }

.room > .head { display: flex; align-items: center; gap: 8px; padding: 10px 10px 4px 16px; }
.head h1 { font-family:"Cafe Galmuri",var(--px); font-size: 21px; line-height: 1.3; margin: 0; flex: 1; white-space: nowrap; }
.head h1 small { font-family: var(--px); font-size: 12px; color: var(--sub); margin-left: 10px; }
.icon { width: 44px; height: 44px; display: grid; place-items: center; flex: none; }
.icon.on { color: var(--bad); } .icon.on svg { fill: currentColor; }
/* Pixel buttons: corners cut by one dot, lit from above. */
.main, .plain { min-height: 38px; margin: 2px; padding: 0 13px; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; white-space: nowrap; background: var(--face); box-shadow: 0 -2px var(--line), 0 2px var(--line), -2px 0 var(--line), 2px 0 var(--line), inset 0 2px var(--hi), inset 0 -3px var(--lo); }
.main { background: var(--gold); color: var(--on-gold); box-shadow: 0 -2px var(--line), 0 2px var(--line), -2px 0 var(--line), 2px 0 var(--line), inset 0 2px rgba(255,255,255,.45), inset 0 -3px rgba(60,10,10,.35); }
.main:active, .plain:active { transform: translateY(2px); }
.quiet { min-height: 44px; padding: 0 10px; font-size: 14px; white-space: nowrap; }
button:disabled { opacity: .45; cursor: default; }
.warn { color: var(--bad) !important; }

.tools { display: flex; align-items: center; gap: 8px; padding: 0 12px 8px 12px; }
.tabs { display: flex; gap: 2px; }
.tabs button { min-height: 42px; padding: 0 8px; font-size: 14px; color: var(--sub); white-space: nowrap; }
.tabs button[aria-pressed=true] { color: var(--ink); box-shadow: inset 0 -4px var(--gold); }
.find { flex: 1; min-width: 0; max-width: 260px; margin-left: auto; display: flex; align-items: center; gap: 6px; padding: 0 10px; background: var(--face); box-shadow: inset 0 0 0 2px var(--line), inset 0 4px var(--lo); }
.find svg { width: 16px; color: var(--sub); }
.find input { flex: 1; min-width: 0; width: 0; height: 38px; background: none; border: 0; outline: 0; font-size: 16px; }
.find:focus-within { box-shadow: inset 0 0 0 2px var(--gold); }
input::placeholder { color: var(--sub); opacity: 1; }

.list { position: relative; flex: 1; overflow: hidden auto; overscroll-behavior: contain; touch-action: pan-y; display: flex; flex-direction: column; border-top: 4px solid var(--line); background: var(--line); scrollbar-width: thin; }
.hero { flex: none; height: 202px; position: relative; background: 50% 66% / max(100%, 830px) auto no-repeat; }
@media (min-width: 900px) { .hero { background-position: 50% 50%; } }
:host(.night) .hero { background-image: url(img/night.png); } :host(.day) .hero { background-image: url(img/day.png); }
.talk { position: absolute; left: 14px; right: 14px; bottom: 4px; max-width: 520px; margin: 0 auto; display: flex; align-items: center; gap: 10px; padding: 6px 10px 6px 14px; background: var(--bg); box-shadow: 0 -2px var(--line), 0 2px var(--line), -2px 0 var(--line), 2px 0 var(--line), inset 0 0 0 2px var(--gold); }
.talk > div { flex: 1; min-width: 0; } .talk p { margin: 0; color: var(--sub); font-size: 12px; line-height: 1.3; }
.talk h2 { margin: 1px 0 0; font-size: 16px; line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.case { flex: 1 0 auto; position: relative; padding: 0 20px 100px; background: var(--row) 0 0 / 320px var(--rh); image-rendering: pixelated; }
.case::before, .case::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 14px; background: var(--post) 0 0 / 14px var(--rh); image-rendering: pixelated; pointer-events: none; }
.case::after { left: auto; right: 0; transform: scaleX(-1); }
.board { height: var(--rh); padding-bottom: 20px; display: flex; align-items: flex-end; contain: strict; }
.prop { margin: 0 auto 0 auto; flex: none; background-size: 100% 100%; image-rendering: pixelated; pointer-events: none; }
.note { margin: 24px auto; max-width: 340px; padding: 18px; text-align: center; background: var(--face); display: grid; gap: 14px; justify-items: center; word-break: keep-all; box-shadow: 0 -2px var(--line), 0 2px var(--line), -2px 0 var(--line), 2px 0 var(--line); }


.spine {
  position:relative; flex:none; contain:layout style;
  --cover:color-mix(in oklab,var(--c3) 78%,#cfb899);
  background:linear-gradient(90deg,#24162033, #fff2 10%,transparent 21% 82%,#24162033),
    linear-gradient(transparent 10px,#fff7de80 10px 12px,transparent 12px calc(100% - 12px),#fff7de80 0 calc(100% - 10px),transparent 0),var(--cover);
  border:1px solid #432e29; border-radius:4px 4px 1px 1px;
  box-shadow:inset 0 2px #fff3; transition:transform .25s ease,filter .2s;
}
/* A photo is printed into the lower part of an ordinary cover and fades out towards the name. */
.photo-spine::after { content: ""; position: absolute; left: 4px; right: 4px; top: 40%; bottom: 20px; opacity: .62; pointer-events: none; image-rendering: auto;
  background: linear-gradient(90deg, rgba(255,250,235,.22) 4px, transparent 4px calc(100% - 6px), rgba(10,4,10,.28) calc(100% - 6px)), var(--photo) 50% / cover; -webkit-mask-image: linear-gradient(transparent, #000 75%); mask-image: linear-gradient(transparent, #000 75%); }
.photo-spine.foot::after { bottom: 28px; } .photo-spine.head::after { bottom: 14px; }
.spine b { position: absolute; left: 0; right: 2px; top: 26px; bottom: 18px; margin: 0 auto; width: max-content; max-width: calc(100% - 8px); writing-mode: vertical-lr; font: 400 12px/16px var(--px); text-align: start; word-break: keep-all; overflow-wrap: anywhere; }

.spine b {
  position:absolute; inset:24px 0 14px; margin:auto; z-index:1;
  writing-mode:vertical-lr; text-orientation:mixed; text-align:center;
  font:700 14px/17px var(--names,serif); font-synthesis:none;
  width:max-content; height:fit-content; max-width:calc(100% - 6px); max-height:calc(100% - 38px);
  overflow:hidden; overflow-wrap:anywhere; word-break:keep-all;
  padding:4px 3px; color:#39291e; background:#fff4dd; border:1px solid #94795a;
  box-shadow:0 0 0 1px #fff4dd,0 2px 2px #30182366;
}
.spine u { display:none; position:absolute; top:-24px; left:calc(50% - 10px); width:20px; height:15px;
  background:#ffda78; clip-path:polygon(0 0,100% 0,100% 28%,82% 28%,82% 57%,64% 57%,64% 82%,56% 82%,56% 100%,44% 100%,44% 82%,36% 82%,36% 57%,18% 57%,18% 28%,0 28%); }
.spine.now { outline:2px solid #ffda78; outline-offset:-2px; }
.now u { display:block; animation:cafe-bob 1.8s ease-in-out infinite; }
@keyframes cafe-bob { 50% { transform:translateY(-4px) } }
.spine.fav::before { content:""; position:absolute; right:3px; top:-5px; width:16px; height:26px; z-index:2;
  background:linear-gradient(90deg,#762e28,#ac4838 22% 78%,#762e28);
  box-shadow:inset 0 2px #db9574; clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%); }
@media (hover:hover) { .spine:not(.now):hover { transform:translateY(-5px); } }
.picking .spine:not(.picked) { filter:brightness(.55); }
.picking .spine.picked { transform:translateY(10px); box-shadow:0 4px 6px #241019aa; }
@media (prefers-reduced-motion:reduce) { .now u { animation:none } .spine { transition:none } }
.spine b span, .card-tab b span { text-orientation: upright; text-transform: uppercase; letter-spacing: -.17em; }
.spine b .two, .card-tab b .two { text-combine-upright: all; letter-spacing: 0; } .spine b .num, .card-tab b .num { letter-spacing: -.05em; }

.card-tab { position:relative; flex:none; width:42px; height:154px; margin:0 2px;
  color:#422919; background:#ffedcb; border:2px solid #b78a58; border-radius:4px 4px 0 0; }
.card-tab small { display:block; font:15px/26px var(--px); }
.card-tab.one { height:98px; }
.one b { font:22px/36px "Cafe Galmuri",var(--px); }
.one small { border-top:1px solid #bb9163; }
.long b { position:absolute; inset:32px 0 4px; margin:auto; writing-mode:vertical-lr;
  font:14px/36px var(--px); white-space:nowrap; overflow:hidden; }
.long small { position:absolute; inset:0 0 auto; border-bottom:1px solid #bb9163; }
.pickbar { position: absolute; left: 0; right: 0; bottom: 0; background: var(--bg); border-top: 4px solid var(--line); padding: 10px 12px max(10px, env(safe-area-inset-bottom)); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.pickbar strong { flex: 1 0 auto; padding-left: 4px; font: 400 14px var(--px); }

.sheet { position: absolute; inset: 0; background: rgba(8,4,8,.6); display: grid; place-items: center; padding: 16px; z-index: 3; pointer-events: auto; }
.card { width: min(440px, 100%); max-height: 100%; overflow-y: auto; background: var(--bg); padding: 20px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; overscroll-behavior: contain; touch-action: pan-y; border: 2px solid var(--line); box-shadow: inset 0 0 0 2px var(--gold); }
.card.wide { width: min(560px, 100%); }
.card h3 { margin: 0; font-size: 18px; line-height: 1.4; overflow-wrap: anywhere; } .card p { margin: 0; color: var(--sub); word-break: keep-all; overflow-wrap: anywhere; }
.card h4 { margin: 0; font-size: 15px; }
.acts { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.field { display: flex; gap: 8px; } .field input { flex: 1; min-width: 0; height: 42px; padding: 0 12px; border: 2px solid var(--line); background: var(--face); font-size: 16px; }
.opts { display: grid; gap: 6px; } .opt { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 12px; background: var(--face); box-shadow: inset 0 0 0 2px var(--line); text-align: left; }
.opt span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .opt small { color: var(--sub); } .opt svg { color: var(--gold); } .opt .off { opacity: 0; }
.meter { height: 14px; border: 2px solid var(--line); background: var(--face); overflow: hidden; } .meter i { display: block; height: 100%; background: var(--gold); transform-origin: left; transform: scaleX(0); }
.top { display: flex; align-items: center; } .top h3 { flex: 1; } .block { display: grid; gap: 8px; padding-top: 14px; border-top: 2px solid var(--line); }
.photos { display: flex; gap: 8px; flex-wrap: wrap; } .photo { width: 76px; height: 96px; overflow: hidden; position: relative; background: var(--face); border: 2px solid var(--line); display: grid; place-items: center; color: var(--sub); }
.photo img { width: 100%; height: 100%; object-fit: cover; } .photo button { position: absolute; top: 0; right: 0; width: 34px; height: 34px; display: grid; place-items: center; }
.photo button svg { width: 22px; height: 22px; padding: 4px; background: rgba(0,0,0,.7); color: #fff; } .photo em { position: absolute; left: 0; right: 0; bottom: 0; font-size: 11px; font-style: normal; line-height: 1.7; text-align: center; background: rgba(0,0,0,.65); color: #fff; }
.slot { display: flex; align-items: center; gap: 10px; } .slot .pic { width: 56px; height: 56px; border: 2px solid var(--line); background: var(--face); flex: none; display: grid; place-items: center; color: var(--sub); overflow: hidden; } .slot .pic img { width: 100%; height: 100%; object-fit: cover; }
.slot div { flex: 1; min-width: 0; } .slot div b { display: block; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .slot small { color: var(--sub); } .slot .hot { color: var(--gold); }
.none { flex: 1; display: grid; place-items: center; min-height: 200px; color: #fbe9cb; }

.peek { position: fixed; left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top) + var(--topBarBlockSize, 40px) + 12px); width: min(430px, calc(100vw - 20px)); pointer-events: auto; background: var(--bg); padding: 6px; border: 2px solid var(--line); box-shadow: inset 0 0 0 2px var(--gold), 0 6px rgba(0,0,0,.35); }
.peek .line { display: flex; align-items: center; } .peek .line .icon { width: 40px; } .peek .line b { flex: 1; min-width: 0; font-size: 15px; line-height: 1.5; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.peek .acts { flex-wrap: nowrap; padding: 0 4px 4px; } .peek .acts button { flex: 1; padding: 0 6px; font-size: 13px; }
@media (max-width: 480px) { .pickbar button { flex: 1; padding: 0 6px; } .pickbar strong { flex: 1 0 100%; } .sheet:not(.busy) { place-items: end stretch; padding: 24px 0 0; } .sheet:not(.busy) .card { width: 100%; padding-bottom: max(18px, env(safe-area-inset-bottom)); } }
.dyes { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.dye { width: 40px; height: 40px; margin: 2px; position: relative; display: grid; place-items: center; background: var(--d); box-shadow: 0 -2px var(--line), 0 2px var(--line), -2px 0 var(--line), 2px 0 var(--line), inset 0 3px rgba(255,255,255,.25), inset 0 -4px rgba(0,0,0,.22); cursor: pointer; }
.dye input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.dyes .sel { outline: 3px solid var(--gold); outline-offset: 3px; }

@media (max-width: 480px) { .room > .head { gap: 4px; padding-right: 6px; } .quiet { padding: 0 6px; } .head h1 small { margin-left: 6px; } }

.hint { flex: none; margin: 0; padding: 8px 14px; font-size: 13px; text-align: center; color: var(--ink); background: var(--bg); word-break: keep-all; }

/* Names on two lines read from the left column to the right one. */
@media (max-width: 400px) { .room > .head { padding-left: 12px; gap: 2px; } .room > .head h1 { font-size: 20px; } .room > .head h1 small { margin-left: 4px; } .room > .head .quiet { padding: 0 4px; } .room > .head .main { padding: 0 9px; } .room > .head .icon { width: 38px; } }
`;var U="https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkGothic-Bd.woff2",M=216,S=(e,o)=>o.split(/([A-Za-z0-9À-ɏ&!?.]+)/).filter(Boolean).map((A,t)=>/^[A-Za-z0-9À-ɏ&!?.]/.test(A)?e(/^\d\d$/.test(A)?"span.two":/^\d+$/.test(A)?"span.num":"span",{},A):A),q=({h:e,L:o,here:A})=>({css:()=>(document.getElementById("bookcafe_gowun")||document.head.append(e("style",{id:"bookcafe_gowun",textContent:'@font-face{font-family:"Cafe Gowun";src:url("https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/gowundodum/GowunDodum-Regular.ttf");font-display:swap}'})),B.replaceAll("url(img/",`url(${A("./").split("?")[0]}img/`)),tone:"cloth",font:["Cafe Galmuri","https://cdn.jsdelivr.net/npm/galmuri@2.38.1/dist/Galmuri11.woff2","400"],names:{maru:["마루 부리","MaruBuri","https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Regular.woff2"],gothic:["부크크 고딕","Bookk Gothic",U],myungjo:["부크크 명조","Bookk Myungjo","https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkMyungjo-Bd.woff2"]},words:{name:"테마 북카페",unit:"책장",color:"책 색",photo:"표지 사진",cover:"표지",back:"책장 보기",adding:"책장에 꽂는 중",colorHelp:"책장에 꽂힌 책의 색이에요.",photoHelp:`책등에 보이는 사진이에요.
여러 장 넣고, 눌러서 표지를 바꿔요.`},dye:t=>`${C(t)}color:${t.title()};`,item:({t,shape:a})=>({el:e(`button.spine.${a.kind}${a.over?".over":""}`,{},e("b",{},...S(e,t.name)),e("u")),shape:a}),tint(t,a,n){t.el.classList.toggle("photo-spine",!!n),t.el.style.cssText=`${a}width:${t.shape.w*2}px;height:${t.shape.h*2}px;${n?`--photo:url("${n}")`:""}`},head(t){let a=t.title.length===1;return e(`button.card-tab.${a?"one":"long"}`,{},e("b",{},...a?[t.title]:S(e,t.title)),e("small",{},t.items.length+"권"))},hero:(t,a)=>[e("div.talk",{},e("div",{},e("p",{},"지금 쓰는 테마"),e("h2",{},t)),a)],layout({groups:t,view:a,width:n}){let p=n-v*2-12,s=[],l=null,c=0,h=(i,r)=>{(!l||c<r)&&(l={cls:"board",high:M,things:[]},c=p,s.push(l)),l.things.push(i),c-=r,l.left=c};for(let i of t){(i.shelf||a==="mine"||l&&c<u+70&&i.items.length)&&(l=null),h({g:i},u);for(let r of i.items){let d=y(r.name,o.key(r.name));h({t:r,shape:d},d.w*2)}}s.forEach((i,r)=>{let d=g.filter(([,R])=>R+10<=i.left);d.length&&(i.extra=`prop.p-${d[(r*5+2)%d.length][0]}`)});for(let i=s.length;i&&i<3;i++)s.push({cls:"board",high:M,things:[],extra:`prop.p-${g[i*3%g.length][0]}`});return{rows:s,style:""}}});export{q as default};
