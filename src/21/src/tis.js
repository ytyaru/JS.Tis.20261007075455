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
// ES6クラス or ES5擬似クラス（アロー関数やメソッドではないがfunction定義関数ではありえる）
const isNewable = v => {try {Reflect.construct(String, [], v); return true; } catch {return false;}};
// クラス判定には先頭一字が大文字であることが条件。ES6クラスであっても同じ。これはES5擬似クラス・トランスパイル対策。
const isClLk = v => isNewable(v) && /^[A-Z]/.test(v?.name);
const isCls = v => isRun(v) && isClLk(v);
const isFn = v => isRun(v) && !isClLk(v);
// isFn.s|g|a|ag(v) メソッド作成
Object.keys(fnNms).map(n=>isFn[n]=v=>isFnType(v,n) && !isCls(v));
const isNatCode = s => /\[native code\]/.test(s);
isFn.nat = v => isFn(v) && isNatCode(getCode(v));
const isBnd = v => v.name.startsWith('bound ') && !v.hasOwnProperty('prototype');
//isFn.nat.b  = v => isFn.nat(v) &&  isBnd(v); // bound
//isFn.nat.nb = v => isFn.nat(v) && !isBnd(v); // not bound
isFn.bnd = v => isFn.nat(v) &&  isBnd(v); // bound
isFn.nbn = v => isFn.nat(v) && !isBnd(v); // not bound native

const getCode = v => isRun(v) ? Function.prototype.toString.call(v)
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim() // コメント削除
    .replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '""') // 文字列リテラル（'' , "" , ``）を空文字に置換
    .replace(/\/([^\/\n\\]|\\.)+\/[gimsuy]*/g, '//') : ''; // 正規表現リテラルを除外
const isEs6ClsCode = s => /^\s*class\b/.test(s); 
isCls.es6 = v => isEs6ClsCode(getCode(v)); 
isCls.nat = v => isCls(v) && /\[native code\]/.test(getCode(v)); // isCls(v)がないとNative関数との区別不能になる
const isEs5ClsCode = s => !(isEs6ClsCode(s) || isNatCode(s));
isCls.es5 = v => isCls(v) && isEs5ClsCode(getCode(v));
const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
}
'es6 es5 nat'.split(' ').map(n=>isIns[n]=v=>isIns(v) && isCls[n](v?.constructor));
const isSafe = v => Number.MIN_SAFE_INTEGER<=v && v<=Number.MAX_SAFE_INTEGER;
export const tis = {
    nun: v=>'und nul nan'.split(' ').some(n=>tis[n](v)),
    und: v=>undefined===v,
    nul: v=>null===v,
    nan: v=>Number.isNaN(v),

    bln: v=>'boolean'===typeof v,
    num: isNum,
    inf: v=>[Infinity,-Infinity].includes(v),
    fin: v=>Number.isFinite(v) && isSafe(v),
    int: v=>Number.isSafeInteger(v),
    big: v=>'bigint'===typeof v,
    str: v=>'string'===typeof v,
    sym: v=>'symbol'===typeof v,

    ref: v=>isObj(v) || isRun(v),
    obj: isObj,
//    ary: v => Array.isArray(v),
//    ary: (v,it) => Array.isArray(v) && (tis.fn(it) ? v.every(x=>it(x)) : true),
    ary: (v,it) => Array.isArray(v) && (tis.und(it) ? true : tis.fn(it) ? v.every(x=>it(x)) : (v=>{throw new TypeError(`'it' is not Function`)})),
    pob: v=>isObj(v) && Object.prototype===Object.getPrototypeOf(v), // Plain Object
    nob: v=>isObj(v) && null===Object.getPrototypeOf(v),             // None Prototype Object
    ins: isIns,
    run: isRun,
    cls: isCls,
    fn: isFn,
};
tis.ary.emp = (v,...a) => tis.ary(v,...a) && 0===v.length;
tis.ary.one = (v,...a) => tis.ary(v,...a) && 1===v.length;
tis.ary.has = (v,...a) => tis.ary(v,...a) && 0 < v.length;
tis.ary.mul = (v,...a) => tis.ary(v,...a) && 1 < v.length;
//const tri = Object.freeze({E:0,G:1,L:-1});
const rng = Object.freeze({
    three: (v,a,b) => {
        const min = a < b ? a : b;
        const max = a < b ? b : a;
        return a===b ? -2 : v<min ? -1 : max<v ? 1 : 0;
    },
    is: (...a) => 0===rng.three(...a),
    try: (...a) => {
        const r = rng.three(...a);
        if (-2===r) {throw TypeError(`min===max`)}
        if (-1===r) {throw RangeError(`v<min`)}
        if ( 1===r) {throw RangeError(`max<v`)}
        return true;
    },
});
const tnu = {
    pos: v=>0<v,
    neg: v=>v<0,
    nop: v=>v<=0,
    non: v=>0<=v,
    evn: v=>0===(v%2),
    odd: v=>0!==(v%2),
}
const tbi = {
    pos: v=>0n<v,
    neg: v=>v<0n,
    nop: v=>v<=0n,
    non: v=>0n<=v,
    evn: v=>0n===(v%2n),
    odd: v=>0n!==(v%2n),
}
const p2 = (v, bit, signed) => {
    rng.try(bit, 1, 53);
    const b = signed ? bit - 1 : bit;
    const half = 2 ** (b - 1);
    const max = (half - 1) + half;
    const min = signed ? -half : 0;
    return rng.try(v, min, max);
};
/*
const p2b = (v, bit, signed) => {
    rng.try(bit, 64, 4096);
    const b = BigInt(bit - (signed ? 1 : 0));
    
    const half = 2n ** (b - 1n);
    const max = (half - 1n) + half;
    const min = signed ? -half : 0n;
    return rng.try(v, min, max);
};
*/
const p2b = (v, bit, signed) => {
  rng.try(bit, 64, 4096);
  const b = BigInt(bit);
  const limit = 1n << (signed ? b - 1n : b);
  const min = signed ? -limit : 0n;
  const max = limit - 1n;
  return rng.try(v, min, max);
};
for (let s of ['s','u']) {
    for (let b of [8,16,32]) {
        tis.int[`${s}${b}`] = v => p2(v,b,'s'===s);
    }
    for (let b of [64,128,256,512,1024]) {
        tis.big[`${s}${b}`] = v => p2b(v,b,'s'===s);
    }
}
const setNB1 = (P,E,b) => P[b] = v => P(v) && E[b](v);
const setNB2 = (P,E,b,c) => P[b] = v => P(v) && E[b](v) && E[c](v);
for (let a of ['int','fin']) {
    for (let b of Object.keys(tnu)) {
        setNB1(tis[a],tnu,b);
//        tis[a][b] = v => tis[a](v) && tnu[b](v);
        if (['evn','odd'].includes(b)) {
            for (let c of ['evn','odd']) {
                setNB2(tis[a],tnu,b,c);
//                tis[a][b][c] = v => tis[a](v) && tnu[b](v) && tnu[c](v);
            }
        }
    }
}
for (let b of Object.keys(tnu)) {
//    tis.big[b] = v => tis.big(v) && tbi[b](v);
    setNB1(tis.big,tbi,b);
    if (['evn','odd'].includes(b)) {
        for (let c of ['evn','odd']) {
//            tis.big[b][c] = v => tis.big(v) && tnu[b](v) && tnu[c](v);
            setNB2(tis.big,tbi,b,c);
        }
    }
}
/*
for (let a of ['int','fin']) {
    for (let b of ['pos','neg','nop','non','evn','odd']) {
        tis[a][b] = v => tis[a](v) && tnu[b](v);
        tis.big[b] = v => tis.big(v) && tbi[b](v);
        if (['evn','odd'].includes(b)) {
            for (let c of ['evn','odd']) {
                tis[a][b][c] = v => tis[a](v) && tnu[b](v) && tnu[c](v);
                tis.big[b][c] = v => tis.big(v) && tnu[b](v) && tnu[c](v);
            }
        }
    }
}
*/
/*
// undefined, null, NaN, [], Infinity, -Infinity, MAX+1, 0.1
tis.un = v => tis.und(v) || tis.nul(v);
tis.unn = v => tis.und(v) || tis.nul(v) || tis.nan(v);
tis.unne = v => tis.unn(v) || tis.ary.emp(v);
tis.unnei = v => tis.unne(v) || tis.inf(v);
tis.unneiu = v => tis.unnei(v) || (tis.num(v) ? !isSafe(v) : false);
tis.unneiuf = v => tis.unnei(v) ||(tis.num(v) ? !tis.ins(v) : false);
// number部品組合せ
tis.nan.inf = v=> tis.nan(v) || tis.inf(v);
tis.nan.fin = v=> tis.nan(v) || tis.fin(v);
tis.nan.int = v=> tis.nan(v) || tis.int(v);
tis.nan.inf.int = v=> tis.nan(v) || tis.inf(v) || tis.int(v);
tis.inf.int = v=> tis.inf(v) || tis.int(v);
tis.inf.fin = v=> tis.inf(v) || tis.fin(v);
const tnu = {
    pos: v=>0<v,
    neg: v=>v<0,
    nop: v=>v<=0,
    non: v=>0<=v,
    evn: v=>0===(v%2),
    odd: v=>0!==(v%2),
}
const p2 = (v, bit, signed) => {
    rng.try(bit, 1, 53);
    const b = signed ? bit - 1 : bit;
    const half = 2 ** (b - 1);
    const max = (half - 1) + half;
    const min = signed ? -half : 0;
    return rng.try(v, min, max);
};
for (let s of ['s','u']) {
    for (let b of [8,16,32]) {
        tis.int[`${s}${b}`] = v => p2(v,b,'s'===s);
    }
}
for (let a of ['big','int','fin']) {
    for (let b of ['pos','neg','nop','non']) {
        tis[a][b] = v => tis[a](v) && tnu[b](v);
        for (let c of ['evn','odd']) {
            tis[a][b]    = v => tis[a](v) && tnu[b](v);
            tis[a][b][c] = v => tis[a](v) && tnu[b](v) && tnu[c](v);
        }
    }
}
const buildFnTree = (rootFn, source, wrapper, excludeKeys = []) => {
    for (const key of Object.keys(source)) {
        if (excludeKeys.includes(key)) continue;
        const target = source[key];
        if (typeof target === 'function') {
            const wrappedFn = (...args) => wrapper(target, ...args);
            buildFnTree(wrappedFn, target, wrapper);
            rootFn[key] = wrappedFn;
        }
    }
    return rootFn;
};

// Nullable型 (tis.nul 自身をルート関数として全ネストを生やす)
buildFnTree(tis.nul, tis, (fn, v, ...a) => tis.nul(v) || fn(v), ['nul']);

// Array詳細型（要素数＋要素型）
const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    mul: v=>1 < v.length,
    evn: v=>0===(v.length%2),
    odd: v=>0!==(v.length%2),
}
for (const k of Object.keys(tar)) {
    const l = tar[k].length - 1;
    tis.ary[k] = buildFnTree(
        (v, ...a) => tis.ary(v) && tar[k](v, ...a),
        tis,
//        (fn, v, ...a) => tis.ary(v) && tar[k](v, ...a.slice(0, l)) && v.every(x => fn(x, ...a.slice(l))),
        'emp'===k
            ? (fn, v, ...a) => tis.ary(v) && (tar[k](v) || v.every(x => fn(x)))
            : (fn, v, ...a) => tis.ary(v) &&  tar[k](v) && v.every(x => fn(x)),
        ['ary']
    );
}

// Nullable型にArray詳細型を生やす
buildFnTree(tis.nul.ary, tis.ary, (fn, v, ...a) => tis.nul(v) || fn(v));
//buildFnTree(tis.nul.ary, tis.ary, (fn, v, ...a) => fn(v, ...a) || tis.nul(v));

// tis.null.ary.emp.cls.es6(v)
*/
