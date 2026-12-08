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
isCls.is = (v,C)=>isCls(v) && v===C;
isCls.of = (v,C)=>isCls(v) && C.isPrototypeOf(v);
const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
}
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
    ary: v => Array.isArray(v),
//    ary: (v,fn)=>Array.isArray(v) && (fn ? v.every(x=>fn(x)) : true),
    pob: v=>isObj(v) && Object.prototype===Object.getPrototypeOf(v), // Plain Object
    nob: v=>isObj(v) && null===Object.getPrototypeOf(v),             // None Prototype Object
    ins: isIns,
    run: isRun,
    cls: isCls,
    fn: isFn,
};



const isSz = (a, ...sz) => 0===sz.length ? true
    : (1===sz.length) ? (a.length===sz[0])
    : (sz[0]<=a.length && a.length<=sz[1]);

/*
//const mkAyFn = (fn,isC) => (isC ? myAyFn2 : myAyFn1)(fn);
//const mkAyFn = (v, fn, args, lens) => {
//const mkAyFn = (fn) => (v, args, lens) => {
const mkAyFn = (fn,isC) => (isC ? ayFn([]) : ayFn)(fn);
//const ayFn = (v, args, lens) => {
const ayFn = (v, ...args) => {
    if (!Array.isArray(v)) {return false}
    if (!lens.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
    return isSz(v, ...w) && v.every(x=>fn(x, ...args));
}
*/
const mkAyFn1 = fn => (v, ...w) => {
    if (!Array.isArray(v)) {return false}
    if (!w.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
    //return isSz(v, ...w) && v.every(x=>tis[k](x));
    //return isSz(v, ...w) && v.every(x=>p[k](x));
    return isSz(v, ...w) && v.every(x=>fn(x));
};
const mkAyFn2 = fn => (v, C, ...w) => {
    if (!Array.isArray(v)) {return false}
    if (!w.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
    //return isSz(v, ...w) && v.every(x=>tis[k](x));
    //return isSz(v, ...w) && v.every(x=>p[k](x));
    return isSz(v, ...w) && v.every(x=>fn(x,C));
};

    /*
const mkAyFn = (p, k) => (v, ...w) => {
    if (!Array.isArray(v)) {return false}
    if (!w.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
    //return isSz(v, ...w) && v.every(x=>tis[k](x));
    return isSz(v, ...w) && v.every(x=>p[k](x));
};
*/
tis.ary = Object.freeze(Object.keys(tis).reduce((o,k)=>{o[k] = mkAyFn1(tis[k]); return o;}, tis.ary);
mkAyFn()
/*
tis.ary = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    o[k] = (v, ...w) => {
        if (!Array.isArray(v)) {return false}
        if (!w.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
        return isSz(v, ...w) && v.every(x=>tis[k](x));
    }
    return o;
}, tis.ary);
*/
for (let A of 'cls ins'.split(' ')) {
//    tis.ary[A] = mkAyFn1(tis); // これはもう上記で実行済みなのでここでやる必要ない。
    for (let B of 'is of'.split(' ')) {
        tis.ary[A][B] = mkAyFn2(tis[A]);
        for (let C of 'es6 es6 nat'.split(' ')) {
            tis.ary[A][B][C] = mkAyFn2(tis[A][B]);
        }
    }
}
for (let A of [...Object.keys(fnNms), 'nat']) {// s,g,a,ag
    tis.ary.fn[A] = mkAyFn1(tis.fn[A]);
}
for (let A of 'b nb'.split(' ')) {
    tis.ary.fn.nat[A] = mkAyFn1(tis.fn.nat[A]);
}

/*
tis.ary = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    o[k] = (v, ...w) => Array.isArray(v) ? (w.every(z=>tis.int(z))
        ? (isSz(v, ...w) && v.every(x=>tis[k](x)))
        : v.every(x=>tis[k](x, ...w)))
        : false;
    return o;
}, tis.ary);
*/
tis.obj = isObj;
//export const R = (o, ...keys) => tis.obj(o) && keys.every(k=>Object.hasOwn(o,k));
//export const tob = Object.freeze(Object.keys(tis).reduce((o,k)=>{
tis.obj = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    //o[k] = (v, ...w) => tis.obj(v) && v.every(x=>tis[k](x, ...w));
    //o[k] = (k, o, ...a) => tis.obj(o) && Object.hasOwn(o, k) && tis[k](o.k, ...a));
//    o[k] = (k, o, ...a) => isObj(o) && Object.hasOwn(o, k) && tis[k](o[k], ...a));
    o[k] = (o, k, ...a) => isObj(o) && Object.hasOwn(o, k) && tis[k](o[k], ...a));
    return o;
}, isObj));
//}, R));

