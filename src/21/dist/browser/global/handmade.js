(function(){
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
//const isUns = v => v<Number.MIN_SAFE_INTEGER || Number.MAX_SAFE_INTEGER<v;
const tis = {
    nun: v=>'und nul nan'.split(' ').some(n=>tis[n](v)),
    und: v=>undefined===v,
    nul: v=>null===v,
    nan: v=>Number.isNaN(v),

    bln: v=>'boolean'===typeof v,
    num: isNum,
    inf: v=>[Infinity,-Infinity].includes(v),
    fin: v=>Number.isFinite(v) && isSafe(v),
//    fin: v=>Number.isFinite(v) && !isUns(v),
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
const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    mul: v=>1 < v.length,
}
for (let n of ['str','ary']) {
    for (let m of Object.keys(tar)) {
        tis[n][m] = (v,...a) => tis[n](v,...a) && tar[m](v);
    }
}
const rng = Object.freeze({
    three: (...args) => {
//    three: (v,a,b) => {
//        if (![v,a,b].some(x=>['int','fin','big'].some(n=>tis[n](x)))) {throw new TypeError(`Not v,a,b is int/fin/big`)}
        if (3!==args.length) {throw new TypeError(`Expected 3 arguments.`)}
        const [v,a,b] = args;
        const min = a < b ? a : b;
        const max = a < b ? b : a;
        return a===b ? -2 : v<min ? -1 : max<v ? 1 : 0;
    },
//    is: (...a) => 0===rng.three(...a),
    is: (...a) => {
        const r = rng.three(...a);
        return 0===r ? true : -2===r ? (()=>{throw TypeError(`min===max`)}) : false;
    },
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
/*
const p2 = (v, bit, signed) => {
    rng.try(bit, 1, 53);
    const b = signed ? bit - 1 : bit;
    const half = 2 ** (b - 1);
    const max = (half - 1) + half;
    const min = signed ? -half : 0;
    return rng.is(v, min, max);
};
*/
const p2 = (v, bit, signed) => {
    rng.try(bit, 1, 53);
    const half = 2 ** (bit - 1); // 符号の有無に関わらず 2^(bit-1) にする (bit=8 なら 128)
    //const max = signed ? half - 1 : (half - 1) + half; // 127 または 255
    const max = half - 1 + (signed ? 0 : half); // 127 または 255
    const min = signed ? -half : 0; // -128 または 0
    return rng.is(v, min, max);
};
const p2b = (v, bit, signed) => {
  rng.try(bit, 64, 4096);
  const b = BigInt(bit);
  const limit = 1n << (signed ? b - 1n : b);
  const min = signed ? -limit : 0n;
  const max = limit - 1n;
  return rng.is(v, min, max);
};
for (let s of ['s','u']) {
    for (let b of [8,16,32]) {
        tis.int[`${s}${b}`] = v => tis.int(v) && p2(v,b,'s'===s);
    }
    for (let b of [64,128,256,512,1024]) {
        tis.big[`${s}${b}`] = v => tis.big(v) && p2b(v,b,'s'===s);
    }
}
const setNB1 = (P,E,b) => P[b] = v => P(v) && E[b](v);
const setNB2 = (P,E,b,c) => P[c] = v => P(v) && E[b](v) && E[c](v);
for (let a of ['int','fin']) {
    for (let b of Object.keys(tnu)) {
        setNB1(tis[a],tnu,b);
        if (!['evn','odd'].includes(b)) {
            for (let c of ['evn','odd']) {
                setNB2(tis[a][b],tnu,b,c);
            }
        }
    }
}
for (let b of Object.keys(tnu)) {
    setNB1(tis.big,tbi,b);
    if (!['evn','odd'].includes(b)) {
        for (let c of ['evn','odd']) {
            setNB2(tis.big[b],tbi,b,c);
        }
    }
}
for (let n of ['int','fin','big']) {
    tis[n].rng = (...a) => {
        if (!a.every(x=>tis[n](x))) {throw new TypeError(`The types of arguments v, a, and b should be standardized to ${n}.`)}
        return rng.tree(...a);
    }
}
globalThis.tis = tis;

/**
 * 外部に定義した共通のバリデーション・ラッパー生成関数
 * （ロード時に一度だけ各ノードごとに生成されます）
 */
function createTowFunction(validator, currentPath) {
    return function(...args) {
        if (!validator(...args)) {
            throw new TypeError(`Type mismatch for method '${currentPath}'.`);
        }
        return true; // 成功時は true を返却
    };
}

function mkTow(obj, currentPath = '') {
    if (typeof obj === 'function') {
        const towFn = createTowFunction(obj, currentPath);

        // 関数オブジェクトに紐づくプロパティ（cls.es6 など）を再帰的に処理
        for (const key of Object.getOwnPropertyNames(obj)) {
            if (['length', 'name', 'prototype', 'caller', 'arguments'].includes(key)) {
                continue;
            }
            const sub = obj[key];
            const subPath = currentPath ? `${currentPath}.${key}` : key;
            if (typeof sub === 'function' || (sub !== null && typeof sub === 'object')) {
                towFn[key] = mkTow(sub, subPath);
            } else {
                towFn[key] = sub;
            }
        }

        return towFn;
    } else if (obj !== null && typeof obj === 'object') {
        const result = {};
        for (const key of Object.keys(obj)) {
            const sub = obj[key];
            const subPath = currentPath ? `${currentPath}.${key}` : key;
            result[key] = mkTow(sub, subPath);
        }
        return result;
    } else {
        return obj;
    }
}
globalThis.tow = mkTow(tis);
})();
