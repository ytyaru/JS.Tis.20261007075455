/*
const D = [
    {s:'nun', l:'NullUndefinedNaN', v:null},
    {s:'und', l:'Undefined', v:undefined},
    {s:'nul', l:'Null', v:null},
    {s:'nan', l:'NaN', v:NaN},
    {s:'bln', l:'Boolean', v:false},
    {s:'str', l:'String', v:''},
    {s:'big', l:'BigInt', v:0n},
    {s:'sym', l:'Symbol', v:Symbol()},
    {s:'num', l:'Number', v:0},
    {s:'int', l:'Integer', v:0},
    {s:'fin', l:'Finite', v:0},
    {s:'ref', l:'Reference', v:null},
    {s:'obj', l:'Object', v:{}},
    {s:'nob', l:'NonePrototypeObject', v:Object.create(null)},
    {s:'pob', l:'PlainObject', v:{}},
    {s:'ary', l:'Array', v:[]},
    {s:'ins', l:'Instance', v:null},
    {s:'cls', l:'Class', v:null},
    {s:'run', l:'Run', v:null},
    {s:'fn',  l:'Function', v:null},
];
*/
/*
const D = [
    {s:'nun', l:'NullUndefinedNaN', v:null},
    {s:'und', l:'Undefined', v:undefined},
    {s:'nul', l:'Null', v:null},
    {s:'nan', l:'NaN', v:NaN},
    {s:'bln', l:'Boolean', v:false, f:Boolean},
    {s:'str', l:'String', v:'', f:String},
    {s:'big', l:'BigInt', v:0n, f:BigInt},
    {s:'sym', l:'Symbol', v:Symbol(), f:Symbol},
    {s:'num', l:'Number', v:0, f:Number},
    {s:'int', l:'Integer', v:0, f:Number.isInteger},
    {s:'fin', l:'Finite', v:0, f:Number.isFinite},
    {s:'ref', l:'Reference', v:null},
    {s:'obj', l:'Object', v:{}, f:Object},
    {s:'nob', l:'NonePrototypeObject', v:Object.create(null)},
    {s:'pob', l:'PlainObject', v:{}},
    {s:'ary', l:'Array', v:[], f:Array},
    {s:'ins', l:'Instance', v:null},
    {s:'cls', l:'Class', v:null},
    {s:'run', l:'Run', v:null},
    {s:'fn',  l:'Function', v:null, f:Function},
];
*/

const tis = {};
const tnm = {};
const tlt = {};
const tid = {};

const isObj = v=>null!==v && 'object'===typeof v;
const isRun = v=>'function'===typeof v;
const fnNms = Object.freeze({
    's':'',
    'a':'Async',
    'g':'Generator',
    'ag':'AsyncGenerator'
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
const D = [
    {s:'nun', l:'NullUndefinedNaN', v:null, i:v=>'und nul nan'.split(' ').some(n=>tis[n](v))},
    {s:'und', l:'Undefined', v:undefined, i:v=>undefined===v},
    {s:'nul', l:'Null', v:null, i:v=>null===v},
    {s:'nan', l:'NaN', v:NaN, i:v=>Number.isNaN(v)},
    {s:'bln', l:'Boolean', v:false, f:Boolean, i:v=>'boolean'===typeof v},
    {s:'str', l:'String', v:'', f:String, i:v=>'string'===typeof v},
    {s:'big', l:'BigInt', v:0n, f:BigInt, i:v=>'bigint'===typeof v},
    {s:'sym', l:'Symbol', v:Symbol(), f:Symbol, i:v=>'symbol'===typeof v},
    {s:'num', l:'Number', v:0, f:Number, i:v=>'number'===typeof v},
    {s:'int', l:'Integer', v:0, f:Number.isInteger, i:v=>Number.isSafeInteger(v)},
    {s:'fin', l:'Finite', v:0, f:Number.isFinite, i:v=>Number.isFinite(v) && (v<=Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER<=v)},
    {s:'ref', l:'Reference', v:null, i:v=>isObj(v) || isRun(v)},
    {s:'obj', l:'Object', v:{}, f:Object, i:v=>isObj(v)},
    {s:'nob', l:'NonePrototypeObject', v:Object.create(null), i:v=>isObj(v) && null===Object.getPrototypeOf(v)},
    {s:'pob', l:'PlainObject', v:{}, i:v=>isObj(v) && Object.prototype===Object.getPrototypeOf(v)},
    {s:'ary', l:'Array', v:[], f:Array, i:v=>(v,fn)=>Array.isArray(v) && (fn ? v.every(x=>fn(x)) : true)},
    {s:'ins', l:'Instance', v:null, i:isIns},
    {s:'cls', l:'Class', v:null, i:isCls},
    {s:'run', l:'Run', v:null, i:isRun},
    {s:'fn',  l:'Function', v:null, f:Function, i:isFn},
];
// tis,tnm,tlt,tid
for (let o of D) {
    const {s,l,v,i} = o;
    tis[s] = i;
    tnm[s] = l;
    tlt[s] = v;
    if ('f' in o) {tid[s] = o.f}
}
// tow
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
            towFn[key] = tis.ref(sub) ? mkTow(sub, subPath) : sub;
            //towFn[key] = (typeof sub === 'function' || (sub !== null && typeof sub === 'object')) ? mkTow(sub, subPath) : sub;
            /*
            if (typeof sub === 'function' || (sub !== null && typeof sub === 'object')) {
                towFn[key] = mkTow(sub, subPath);
            } else {
                towFn[key] = sub;
            }
            */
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
const tow = mkTow(tis);
export {tis,tow,tnm,tlt,tid}

