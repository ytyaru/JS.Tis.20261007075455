// (v)のみ。(v,C)などの拡張引数一切なしAPIに限定する。
const isObj = v=>null!==v && 'object'===typeof v;
const isRun = v=>'function'===typeof v;
const fnNms = Object.freeze({
    s:'',
    a:'Async',
    g:'Generator',
    ag:'AsyncGenerator'
});
const getFnNm = f => fnNms[f] ?? (() => { throw new TypeError(`Invalid f. Valid keys: ${Object.keys(fnNms)}`); })();
const isFnType = (v,f)=>isRun(v) && (f ? v.constructor.name === `${getFnNm(f)}Function` : true);
const isNum = v=>'number'===typeof v;
const isCls = v => {
    if (!isRun(v)) return false;
    if (isFnType(v,'s')) return /^[A-Z]/.test(v.name); // functionなら先頭一字目が大文字ならクラスと判定
    try { // 中身を実行させないために、ダミーのProxyを挟んでnewを試みる
        const TargetProxy = new Proxy(v, { construct() { return {}; } });
        new TargetProxy();
        return true;
    // Arrow functionやメソッド、ビルトインの一部(parseIntなど)はここでエラーになる
    } catch (err) {return false;}
}
const isFn = v => isRun(v) && !isCls(v);
// isFn.s|g|a|ag(v) メソッド作成
Object.keys(fnNms).map(n=>isFn[n]=v=>isFnType(v,n) && !isCls(v));
const isNatCode = s => /\[native code\]/.test(s);
isFn.nat = v => isFn(v) && isNatCode(getCode(v));
const isBnd = v => v.name.startsWith('bound ') && !v.hasOwnProperty('prototype');
isFn.nat.b  = v => isFn.nat(v) &&  isBnd(v); // bound
isFn.nat.nb = v => isFn.nat(v) && !isBnd(v); // not bound
const getCode = v => isRun(v) ? Function.prototype.toString.call(v)
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim() // コメント削除
    .replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '""') // 文字列リテラル（'' , "" , ``）を空文字に置換
    .replace(/\/([^\/\n\\]|\\.)+\/[gimsuy]*/g, '//') : ''; // 正規表現リテラルを除外
const isEs6ClsCode = s => /^\s*class\b/.test(s); 
isCls.es6 = v => isEs6ClsCode(getCode(v)); 
isCls.nat = v => isCls(v) && /\[native code\]/.test(getCode(v)); // isCls(v)がないとNative関数との区別不能になる
const isEs5ClsCode = s => !(isEs6ClsCode(s) || isNatCode(s));
isCls.es5 = v => isCls(v) && isEs5ClsCode(getCode(v));
//isCls.is = (v,C)=>isCls(v) && v===C;
//isCls.of = (v,C)=>isCls(v) && C.isPrototypeOf(v);
//is,ofの他にsubも追加したいが保留。(v,C)のように複数引数あるとaryと掛け合わさると複雑化するので。
const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
}
/*
isIns.is = (v,C) => isIns(v) && (v instanceof C) && v.constructor===C;
isIns.of = (v,C) => isIns(v) && (v instanceof C);
'es6 es5 nat'.split(' ').map(n=>isIns[n]=(v,C)=>isIns(v) && isCls[n](v?.constructor));
for (let P of [isCls,isIns]) {
    for (let m of ['is','of']) {
        for (let l of ['es6','es5','nat']) {
            P[m][l] = (v, C) => P[m](v, C) && isCls[l](P === isIns ? v?.constructor : v);
        }
    }
}
*/
'es6 es5 nat'.split(' ').map(n=>isIns[n] = v => isIns(v) && isCls[n](v.constructor));

const isAry = v => Array.isArray(v);
isAry.emp = v => isAry(v) && 0===v.length;
isAry.one = v => isAry(v) && 1===v.length;
isAry.has = v => isAry(v) && 0 < v.length;
isAry.mul = v => isAry(v) && 1 < v.length;
isAry.evn = v => isAry(v) && (0===v.length % 2);
isAry.odd = v => isAry(v) && (1===v.length % 2);
isAry.has.evn = v => isAry(v) && 0 < v.length && (0===v.length % 2);
isAry.has.odd = v => isAry(v) && 0 < v.length && (1===v.length % 2);
isAry.mul.evn = v => isAry(v) && 1 < v.length && (0===v.length % 2);
isAry.mul.odd = v => isAry(v) && 1 < v.length && (1===v.length % 2);
// 本当はlen(l),rng(min,max)も追加したいがcls.es6.of(v,C)と掛け合わさると引数が複雑化するので保留

export const tis = {
    nun: v=>'und nul nan'.split(' ').some(n=>tis[n](v)),
    und: v=>undefined===v,
    nul: v=>null===v,
    nan: v=>Number.isNaN(v),

    bln: v=>'boolean'===typeof v,
    num: isNum,
    fin: v=>Number.isFinite(v) && (v<=Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER<=v),
    int: v=>Number.isSafeInteger(v),
    big: v=>'bigint'===typeof v,
    str: v=>'string'===typeof v,
    sym: v=>'symbol'===typeof v,

    ref: v=>isObj(v) || isRun(v),
    obj: isObj,
    ary: isAry,
    pob: v=>isObj(v) && Object.prototype===Object.getPrototypeOf(v), // Plain Object
    nob: v=>isObj(v) && null===Object.getPrototypeOf(v),             // None Prototype Object
    ins: isIns,
    run: isRun,
    cls: isCls,
    fn: isFn,
};
//const addAryFn = (fn,k,n) => fn[k] = v => 'emp'===n ? (fn(v) || v.every(x=>tis[k](x))) : (fn(v) && v.every(x=>tis[k](x)));
const addAryFn = (fn, k, n) => fn[k] = v => 'emp' === n
    ? (fn(v) || (Array.isArray(v) && v.every(x => tis[k](x))))
    : (fn(v) && v.every(x => tis[k](x)));
for (let k of Object.keys(tis).filter(k=>'ary'!==k)) {
    for (let n of 'emp one has mul evn odd'.split(' ')) {
        addAryFn(isAry[n], k, n);
        if (['has','mul'].some(x=>x===n)) {
            for (let m of 'evn odd'.split(' ')) {
                addAryFn(isAry[n][m], k, n);
            }
        }
    }
}

/*
// Nullable
for (let k of Object.keys(tis).filter(k=>'nul'!==k)) {
    tis.nul[k] = v => tis.nul(v) || tis[k](v);
    // tis子再起的に全部に対して行いたいのだが、どう実装すべきか
}
*/

/**
 * src の関数ツリーを再帰走査し、dst の同階層にラッパー関数を生やす汎用ヘルパー
 * @param {object} dst        - 生やす先のオブジェクトまたは関数（例: tis.nul, isAry）
 * @param {object} src        - 走査元の関数ツリー（例: tis）
 * @param {Function} wrapFn   - (targetPred, leafPred, pathKeys) => wrappedFn
 * @param {object} [opts]
 * @param {Set<string>} [opts.skipKeys] - スキップするキー（例: 'nul'）
 * @param {object} [opts.rootPred]      - ルート基準となる関数（未指定時は dst が関数なら dst）
 * @param {Set<any>} [opts.visited]     - 循環参照防止用
 */
function extendTree(dst, src, wrapFn, opts = {}) {
    const skipKeys = opts.skipKeys ?? new Set();
    const rootPred = opts.rootPred ?? (typeof dst === 'function' ? dst : null);
    const visited = opts.visited ?? new Set();

    if (!src || (typeof src !== 'function' && typeof src !== 'object')) return dst;
    if (visited.has(src)) return dst;
    visited.add(src);

    for (const key of Object.keys(src)) {
        if (skipKeys.has(key)) continue;

        const childSrc = src[key];
        if (typeof childSrc !== 'function') continue;

        // 自身も関数ならラップして生やす
        if (typeof rootPred === 'function' && typeof dst[key] !== 'function') {
            dst[key] = wrapFn(rootPred, childSrc, [key]);
        }

        // さらに子プロパティ（isFn.nat.b, isAry.has.evn など）があれば再帰
        const subKeys = Object.keys(childSrc);
        if (subKeys.length > 0) {
            if (typeof dst[key] !== 'function' && typeof dst[key] !== 'object') {
                dst[key] = {};
            }
            extendTree(dst[key], childSrc, wrapFn, {
                skipKeys: new Set(), // 子階層では skipKeys を使わない
                rootPred,
                visited: new Set(visited),
            });
        }
    }

    return dst;
}
// Nullable: tis.nul.str, tis.nul.fn.nat.b, tis.nul.ary.has.evn ...
extendTree(
    tis.nul,
    tis,
    (nulPred, leafPred) => v => nulPred(v) || leafPred(v),
    {
        skipKeys: new Set(['nul']),
        rootPred: tis.nul,
    }
);
