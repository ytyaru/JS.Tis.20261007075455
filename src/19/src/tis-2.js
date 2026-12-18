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
const thC = C => {if(!isCls(C)){throw new TypeError(`C is not class. :${C}`)} return C;}
//isCls.is  = (v,C)=>isCls(v) && v===C;
//isCls.of  = (v,C)=>isCls(v) && C.isPrototypeOf(v);
//isCls.sub = (v,C)=>isCls.of(v) && v!==C;
isCls.is  = (v,C)=>thC(C) && v===C;
isCls.of  = (v,C)=>thC(C) && C.isPrototypeOf(v);
isCls.sub = (v,C)=>isCls.of(v,C) && v!==C;
const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
}
//isIns.of  = (v,C) => isIns(v) && (v instanceof C);
//isIns.is  = (v,C) => isIns.of(v,C) && v.constructor===C;
//isIns.sub = (v,C) => isIns.of(v,C) && v.constructor!==C;

//isIns.of  = (v,C) => isIns(v) && (v instanceof thC(C));
isIns.of  = (v,C) => thC(C) && isIns(v) && (v instanceof C);
isIns.is  = (v,C) => isIns.of(v,C) && v.constructor===C;
isIns.sub = (v,C) => isIns.of(v,C) && v.constructor!==C;

'es6 es5 nat'.split(' ').map(n=>isIns[n]=(v,C)=>isIns(v) && isCls[n](v?.constructor));
for (let P of [isCls,isIns]) {
    for (let l of ['es6','es5','nat']) {
        for (let m of ['is','of','sub']) {
            P[l][m] = (v, C) => P[m](v, C) && isCls[l](P === isIns ? v?.constructor : v);
        }
    }
}
export const tis = {
    nun: v=>'und nul nan'.split(' ').some(n=>tis[n](v)),
    und: v=>undefined===v,
    nul: v=>null===v,
    nan: v=>Number.isNaN(v),

    bln: v=>'boolean'===typeof v,
    num: isNum,
    inf: v=>[Infinity,-Infinity].includes(v),
    fin: v=>Number.isFinite(v) && (v<=Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER<=v),
    int: v=>Number.isSafeInteger(v),
    big: v=>'bigint'===typeof v,
    str: v=>'string'===typeof v,
    sym: v=>'symbol'===typeof v,

    ref: v=>isObj(v) || isRun(v),
    obj: isObj,
    ary: v => Array.isArray(v),
    pob: v=>isObj(v) && Object.prototype===Object.getPrototypeOf(v), // Plain Object
    nob: v=>isObj(v) && null===Object.getPrototypeOf(v),             // None Prototype Object
    ins: isIns,
    run: isRun,
    cls: isCls,
    fn: isFn,
};
tis.nan.inf = v=> tis.nan(v) || tis.inf(v);
tis.nan.fin = v=> tis.nan(v) || tis.fin(v);
tis.nan.int = v=> tis.nan(v) || tis.int(v);
tis.nan.inf.int = v=> tis.nan(v) || tis.inf(v) || tis.int(v);
tis.inf.int = v=> tis.inf(v) || tis.int(v);
tis.inf.fin = v=> tis.inf(v) || tis.fin(v);
export const rng = Object.freeze({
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
const mkRng = is => is.rng = (v,a,b) => {
    if ([a,b].every(x=>is(x))) {throw TypeError(`min,max:${a},${b}`)}
    return is(v) && rng.try(v,a,b);
}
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
    mkRng(tis[a]);
}
//mkRng(tis.num); // NaN,null,undefinedなどの非有限数が含まれている型は範囲指定にその値を使われるとバグるため禁止
['int','fin'].map(a=>mkRng(tis.inf[a]));



// Nullable API
/*
// トップレベルだけでなく全ネスト関数オブジェクトを対象にしたいのだが、どうしたらDRYに記述できる？
for (let k of Object.keys(tis).filter(k=>'nul'!==k)) {
    tis.nul[k] = (...a)=>tis.nul(...a) || tis[k](...a);
}
*/

/*
// 関数ツリーを再帰的に複製し、各ノードの関数を wrapper で包むヘルパー
const mapFnTree = (source, wrapper, excludeKeys = []) => {
    const clone = {};
    for (const key of Object.keys(source)) {
        if (excludeKeys.includes(key)) continue;
        
        const target = source[key];
        if (typeof target === 'function') {
            // 関数自体をラップ
            const wrappedFn = (...args) => wrapper(target, ...args);
            // 子プロパティがあれば再帰的にコピーして生やす
            Object.assign(wrappedFn, mapFnTree(target, wrapper));
            clone[key] = wrappedFn;
        }
    }
    return clone;
};
// 1. tis.nul への生やし込み
//Object.assign(tis.nul, mapFnTree(tis, (fn, v, ...a) => tis.nul(v) || fn(v, ...a), ['nul']));
Object.assign(tis.nul, mapFnTree(tis, (fn, v, ...a) => fn(v, ...a) || tis.nul(v), ['nul']));
*/



const buildFnTree = (rootFn, source, wrapper, excludeKeys = []) => {
    for (const key of Object.keys(source)) {
        if (excludeKeys.includes(key)) continue;

        const target = source[key];
        if (typeof target === 'function') {
            const wrappedFn = (...args) => wrapper(target, ...args);
            // 子プロパティがあれば再帰的に同じ関数オブジェクト自身へ生やす
            buildFnTree(wrappedFn, target, wrapper);
            rootFn[key] = wrappedFn;
        }
    }
    return rootFn;
};
// Nullable型 (tis.nul 自身をルート関数として全ネストを生やす)
buildFnTree(
    tis.nul,
    tis,
    (fn, v, ...a) => fn(v, ...a) || tis.nul(v),
    ['nul']
);



/*
//const th = l => {if(!(Number.isInteger(l) && 0<=l)){throw new TypeError(`Length should be an integer greater than or equal to 0.`)} return l;}
const th = l => {if(!tis.int.non(l)){throw new TypeError(`l!=tis.int.non`)} return l;}
export const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    mul: v=>1 < v.length,
    evn: v=>0===(v.length%2),
    odd: v=>0!==(v.length%2),
    eq: (v,l)=>th(l)===v.length,
    ne: (v,l)=>th(l)!==v.length,
    gt: (v,l)=>th(l) < v.length,
    lt: (v,l)=>v.length < th(l),
    ge: (v,l)=>th(l)<=v.length,
    le: (v,l)=>v.length <= th(l),
    rng: (v,a,b)=>{
        if (![a,b].every(x=>tis.int.non(x))) {throw new TypeError(`a,b!=tis.int.non`)}
        return rng.try(v.length,a,b);
    },
}
*/
/*
for (const k of Object.keys(tar)) {
    const l = tar[k].length-1;
    // 1. まず tis.ary[k] 自体を「配列＋長さチェック関数」として定義する
    tis.ary[k] = (v, ...a) => tis.ary(v) && tar[k](v, ...a);
    tis.ary[k] = mapFnTree(tis, (fn, v, ...a) => tis.ary(v) && tar[k](v, ...a.slice(0,l)) && v.every(x => fn(x, ...a.slice(l))), ['ary']);
}
*/
// Array詳細型 (tis.ary.emp, tis.ary.emp.str などすべて関数オブジェクトとして生成)
/*
for (const k of Object.keys(tar)) {
    const l = tar[k].length - 1;
    tis.ary[k] = buildFnTree(
        (v, ...a) => tis.ary(v) && tar[k](v, ...a),
        tis,
//        (fn, v, ...a) => tis.ary(v) && tar[k](v, ...a.slice(0, l)) && v.every(x => fn(x, ...a.slice(l))),
        'emp'===k
            ? (fn, v, ...a) => tis.ary(v) && (tar[k](v, ...a.slice(0, l)) || v.every(x => fn(x, ...a.slice(l))))
            : (fn, v, ...a) => tis.ary(v) &&  tar[k](v, ...a.slice(0, l)) && v.every(x => fn(x, ...a.slice(l))),
        ['ary']
    );
}
*/


const th = l => { if (!tis.int.non(l)) throw new TypeError(`l!=tis.int.non`); return l; };
const thRng = (a, b) => {
    if (![a, b].every(x => tis.int.non(x))) throw new TypeError(`a,b!=tis.int.non`);
    if (a === b) throw new TypeError(`min===max`);
};
const lenChks = [null, th, thRng];// 引数の数（v以外）に応じたバリデーター配列 [0個, 1個, 2個]
export const tar = {
    emp: v => 0 === v.length,
    one: v => 1 === v.length,
    has: v => 0 < v.length,
    mul: v => 1 < v.length,
    evn: v => 0 === (v.length % 2),
    odd: v => 0 !== (v.length % 2),
    eq:  (v, l) => l === v.length,
    ne:  (v, l) => l !== v.length,
    gt:  (v, l) => l < v.length,
    lt:  (v, l) => v.length < l,
    ge:  (v, l) => l <= v.length,
    le:  (v, l) => v.length <= l,
    rng: (v, a, b) => rng.try(v.length, a, b),
};
// Array詳細型 (tis.ary.emp, tis.ary.emp.str などすべて関数オブジェクトとして生成)
for (const k of Object.keys(tar)) {
    const l = tar[k].length - 1;
    const chkLen = lenChks[l]; // 引数の数に応じた長さバリデーターを自動取得

    tis.ary[k] = buildFnTree(
        // 1. 要素型なし（例: tis.ary.eq(v, l)）
        (v, ...a) => {
            chkLen?.(...a);
            return tis.ary(v) && tar[k](v, ...a);
        },
        tis,
        // 2. 要素型あり（例: tis.ary.eq.str(v, l) / tis.ary.emp.str(v)）
        (fn, v, ...a) => {
            const lenArgs = a.slice(0, l);
            const itemArgs = a.slice(l);
            chkLen?.(...lenArgs);
            fn.v?.(...itemArgs); // ← 要素型側の引数チェック（後述）

            if (!tis.ary(v)) return false;
            return ('emp' === k)
                ? (0 === v.length || v.every(x => fn(x, ...itemArgs)))
                : (tar[k](v, ...lenArgs) && v.every(x => fn(x, ...itemArgs)));
        },
        ['ary']
    );
}

// Nullable型にArray詳細型を生やす
buildFnTree(tis.nul.ary, tis.ary, (fn, v, ...a) => fn(v, ...a) || tis.nul(v));


/*
// Nullable型にArray詳細型を生やす
buildFnTree(
    tis.nul,
    tis.ary,
    (fn, v, ...a) => fn(v, ...a) || tis.nul(v),
    ['nul']
);
*/


/*
for (const k of Object.keys(tar)) {
    tis.ary[k] = mapFnTree(tis, (fn, v, ...a) => tis.ary(v) && tar[k](v, ...a.slice(0,tar[k].length-1)) && v.every(x => fn(x, ...a.slice(tar[k].length-1))), ['ary']);
}
*/

/*
for (const [name, check, argCount] of lenChecks) {
    tis.ary[k] = mapFnTree(tis, (fn, v, ...args) => {
        if (!tis.ary(v)) return false;
        const lenArgs = args.slice(0, argCount);
        const itemArgs = args.slice(argCount);
        // emp の場合は length===0 なら要素チェックをスキップ（everyは空配列でtrueを返すためそのままでも可）
        return check(v, ...lenArgs) && v.every(x => fn(x, ...itemArgs));
    }, ['ary']);
}
*/

/*
// トップレベルだけでなく全ネスト関数オブジェクトを対象にしたいのだが、どうしたらDRYに記述できる？
for (let k of Object.keys(tis).filter(k=>'ary'!==k) {
    tis.ary.emp[k] = (v,...a)=>tis.ary(v) && (0===v.length || v.every(x=>tis[k](x,...a)));
    tis.ary.has[k] = (v,...a)=>tis.ary(v) &&  0 < v.length && v.every(x=>tis[k](x,...a)) ;
    tis.ary.one[k] = (v,...a)=>tis.ary(v) &&  1===v.length && v.every(x=>tis[k](x,...a)) ;
    tis.ary.mul[k] = (v,...a)=>tis.ary(v) &&  1 < v.length && v.every(x=>tis[k](x,...a)) ;
    tis.ary.rng[k] = (v,...a)=>tis.ary(v) && rng.try(v.length,...a.slice(0,2)) && v.every(x=>tis[k](x,...a.slice(2))) ;
    tis.ary.eq[k]  = (v,l,...a)=>tis.ary(v) && l===v.length && v.every(x=>tis[k](x,...a));
    tis.ary.ne[k]  = (v,l,...a)=>tis.ary(v) && l!==v.length && v.every(x=>tis[k](x,...a));
    tis.ary.gt[k]  = (v,l,...a)=>tis.ary(v) && l < v.length && v.every(x=>tis[k](x,...a));
    tis.ary.ge[k]  = (v,l,...a)=>tis.ary(v) && l <= v.length && v.every(x=>tis[k](x,...a));
    tis.ary.lt[k]  = (v,l,...a)=>tis.ary(v) && v.length < l && v.every(x=>tis[k](x,...a));
    tis.ary.le[k]  = (v,l,...a)=>tis.ary(v) && v.length <= l && v.every(x=>tis[k](x,...a));
}
// tis.ary.rng.cls.es6.is(v,2,5,MyCls);
*/
