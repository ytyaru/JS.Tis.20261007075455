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
/*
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
*/
// ES6クラス or ES5擬似クラス（アロー関数やメソッドではないがfunction定義関数ではありえる）
const isNewable = v => {try {Reflect.construct(String, [], v); return true; } catch {return false;}};
const isCls = v => isRun(v) && isNewable(v) && /^[A-Z]/.test(v?.name);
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
isCls.is  = (v,C)=>isCls(v) && v===C;
isCls.of  = (v,C)=>isCls(v) && C.isPrototypeOf(v);
isCls.sub = (v,C)=>isCls(v) && C.isPrototypeOf(v) && v!==C;
const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
}
//isIns.is  = (v,C) => isIns(v) && (v instanceof C) && v.constructor===C;
//isIns.of  = (v,C) => isIns(v) && (v instanceof C);
//isIns.sub = (v,C) => isIns(v) && (v instanceof C) && v.constructor!==C;
isIns.of  = (v,C) => isIns(v) && (v instanceof C);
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
        tis[a][b] = v => tnu[a](v) && tnu[b](v);
        for (let c of ['evn','odd']) {
            tis[a][b]    = v => tnu[a](v) && tnu[b](v);
            tis[a][b][c] = v => tnu[a](v) && tnu[b](v) && tnu[c](v);
        }
    }
    mkRng(tis[a]);
}
mkRng(tis.num);
['int','fin'].map(a=>mkRng(tis.inf[a]));
function* getNestFns(obj, currentPath = '') {
    for (const key of Object.keys(obj)) {
        const fn = obj[key];
        const path = currentPath ? `${currentPath}.${key}` : key;
        if (typeof fn === 'function') {
            yield {fn, path};
            yield* getNestFns(fn, path);
        }
    }
}
function getFn(obj, path) {
    if (!path) return obj;
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
}
const fob = Object.freeze({
    iter: getNestFns,
    get: getFn,
    set: (P,fn,path,mkFn) => {
        for (let n of path.split('.')) {
            P[n] = mkFn(P,fn,path);
            P = P[n];
        }
    },
});
const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    rng: (v,a,b)=>rng.try(v.length,a,b),
}
/*
for (let {fn,path} of fob.iter(tis)) {
    if (tis.ary!==fn) {
        for (let l of Object.keys(tar)) {
            tis.ary[l] = v => tis.ary(v) && tar[l](v);
            fob.set(tis.ary[l], fn, path, (P,fn,path)=>(...a)=>P(...a) && a[0].every(x=>fn(x,...a.slice(1))));
        }
    }
}
*/
for (let l of Object.keys(tar)) {
    tis.ary[l] = v => tis.ary(v) && tar[l](v);
    for (let {fn,path} of fob.iter(tis)) {
        if (tis.ary===fn) continue;
        fob.set(tis.ary[l], fn, path, (P,fn,path)=>(...a)=>P(...a) && a[0].every(x=>fn(x,...a.slice(1))));
    }
}




/*

失礼しました。tis の全階層（中間ノードも含む）の関数を動的に生成するために fob.set を設計されたのですね。意図を完全に理解しました。
その設計意図を活かしつつ、なぜタイムアウト（無限再帰）が起きているのかの真の原因と、全階層を生成したまま直す方法をお伝えします。

タイムアウトの真の原因：ジェネレータの「リアルタイム走査」

getNestFns がジェネレータ関数（function*）であるため、ループの途中で tis.ary に新しく生やした関数を、getNestFns 自身がリアルタイムで拾ってしまい、無限に深い階層を生成し続けています。
javascript
for (let {fn,path} of fob.iter(tis)) { // ← ここでジェネレータを回しながら…
  if (tis.ary===fn) continue;
  fob.set(tis.ary[l], ...); // ← tis.ary[l] の配下に新しいプロパティを追加している！
}

コードは注意してご使用ください。
1. fob.iter(tis) が tis.ary に到達する。
2. if (tis.ary === fn) continue; で tis.ary 自体はスキップするが、ジェネレータ内の yield* getNestFns(tis.ary, 'ary') は実行される。
3. その中で tis.ary.emp や、さっき追加したばかりの tis.ary.emp.str などを発見して yield する。
4. するとループがそれを拾い、さらにその奥（tis.ary.emp.ary.emp.str...）を生成し、それをまたジェネレータが拾う……という無限増殖ループに陥っています。
（ソースコード内のコメントアウトされていた最初の書き方でも同じ現象が起きます）

解決策：fob.iter(tis) を先に配列化（スナップショット化）する

tis.ary にプロパティを追加する前に、[...fob.iter(tis)] で元の tis の関数一覧を確定させてからループを回せば、無限増殖は止まります。
javascript
// 先に元の tis の全パスを配列として確定させる
const tisEntries = [...fob.iter(tis)].filter(({path}) => path !== 'ary' && !path.startsWith('ary.'));

for (let l of Object.keys(tar)) {
  tis.ary[l] = v => tis.ary(v) && tar[l](v);
  for (let {fn, path} of tisEntries) {
    fob.set(
      tis.ary[l], 
      fn, 
      path, 
      (P, fn, path) => (...a) => P(...a) && a[0].every(x => fn(x, ...a.slice(1)))
    );
  }
}

コードは注意してご使用ください。

もう1つの注意点：fob.set の上書き時の挙動

全階層を生成する場合、現在の fob.set のままだと、深い階層を処理するときに親階層の関数が「子階層の判定関数（fn）」で上書きされてしまいます。
• 例：path = 'int.pos.evn' を処理するとき、n = 'int' の段階で tis.ary.emp.int の中身が tis.int ではなく tis.int.pos.evn の判定になってしまいます。
これを防ぐには、fob.set 内で各階層のパス（currentPath）に対応する本来の関数（fob.get(tis, currentPath)）を使うか、「すでに P[n] が定義済みなら上書きしない」ようにします（tisEntries は親から順に出力されるため、親が最初にセットされた時点で正しい関数が入っています）。
javascript
set: (P, fn, path, mkFn) => {
  for (let n of path.split('.')) {
    if (!P[n]) { // まだ作られていない階層だけ作成する
      P[n] = mkFn(P, fn, path);
    }
    P = P[n];
  }
},

コードは注意してご使用ください。
これなら、int → int.pos → int.pos.evn の順にすべての階層の関数が正しい判定ロジックで作られ、かつ上書きによる破壊も起きません。
この修正（[...fob.iter(tis)] での事前取得と、if (!P[n]) のガード）を適用してテストを再実行してみていただけますか？もし別のエラーや期待と違う挙動が出た場合は、その内容をお知らせください。
*/
