// Which picture, which binding and how wide: everything the shelves need to know about a name.
export const POST = 14, CARD = 32;
export const WIDTH = [34, 36, 34, 38, 36, 38, 48, 50, 48, 50];
export const PROPS = [['cat', 62], ['plant', 66], ['lamp', 68], ['globe', 74], ['bush', 78], ['radio', 84], ['pile', 90]];
// A word in the name picks the drawing. Otherwise the series does, so a series shares one look.
const WORDS = [
    ['cup', /커피|카페|라떼|모카|초코|코코아|찻잔|홍차|녹차|말차|우유|카푸치노|macaron|마카롱|coffee|cafe|latte|mocha|cocoa|cappuccino|(^|\W)tea|matcha/i],
    ['cat', /고양이|냥|야옹|강아지|멍|토끼|(^|\W)(cat|kitty|dog|bunny)/i], ['flower', /꽃|벚|장미|봄|정원|튤립|라벤더|flower|rose|sakura|cherry|blossom|spring|garden|lavender|lily|iris/i],
    ['snow', /눈꽃|겨울|눈사람|얼음|설원|서리|산맥|크리스마스|snow|winter|(^|\W)ice|frost|glacier|christmas/i], ['rain', /소나기|장마|우산|빗|(^|\s)비(\s|$|오)|안개|창문|창가|rain|storm|mist|fog|window/i],
    ['sea', /바다|파도|해변|여름|물결|고래|등대|호수|ocean|(^|\W)sea|wave|beach|summer|marine|aqua|harbor|lagoon|lake/i], ['space', /우주|별|은하|토성|행성|성운|star|space|galaxy|cosmo|planet|nebula|azure|celestial/i],
    ['moon', /달|밤|새벽|자정|꿈|노을|moon|night|midnight|dream|luna|dawn|dusk|sunset/i], ['forest', /숲|나무|잎|초록|가을|forest|wood|tree|leaf|fern|willow|maple|birch|autumn|green/i],
    ['cloud', /구름|하늘|솜사탕|바람|cloud|sky|cotton|wind/i], ['city', /도시|기차|역|골목|네온|거리|마을|city|town|neon|cyber|street|metro/i],
    ['lamp', /등불|램프|라디오|(^|\s)방|서재|일기|lamp|light|room|desk|diary|dark/i], ['books', /책|도서|종이|노트|편지|book|paper|note|letter|library|novel/i],
];
const ALL = WORDS.map(w => w[0]);
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
export function pick(name, series) {
    const n = name.normalize('NFC');
    for (const [k, re] of WORDS) if (re.test(n)) return k;
    return ALL[hash(series || n) % ALL.length];
}
/** Long titles get a thick book, so they fit in two lines. */
export function size(name) {
    let w = 0;
    for (const c of name.normalize('NFC')) w += /[\u1100-\uffff]/.test(c) ? 1 : c === ' ' ? .35 : .62;
    return w > 5.9 ? 6 + hash(name) % 4 : hash(name) % 6;
}
