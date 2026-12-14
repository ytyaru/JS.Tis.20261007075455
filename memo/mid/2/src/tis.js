const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const Ns = Ts.map(T=>T.name.toLowerCase());
const Ps = Ns.map(N=>'boolean'===N ? 'bln' : 'function'===N ? 'fn' : N.slice(0,3));
const Fs = Ns.map((N,i)=>'object'===N ? v=>null!==v && N===typeof v : v=>N===typeof v);
const eqTv = (e,T,v) => 'function'===typeof e ? (e(T) && e(v)) : (e===T && e===v);
const tisNun = (T,v) => (eqTv(undefined,T,v) || eqTv(null,T,v) || eqTv(Number.isNaN,T,v));
const tisTof = (T,v) => {
    const i = Ts.indexOf(T);
    return -1===i ? (v instanceof T) : Fs[i](v);
}
export const tis = (T, v) => tisNun(T,v) ? true : tisTof(T,v);
for (let i=0; i<Ts.length; i++) {tis[Ps[i]] = Fs[i];}
const getTag = v => Object.prototype.toString.call(v).slice(8, -1);
[undefined,null].map(x=>tis[getTag(x).toLowerCase().slice(0,3)]=v=>x===v);
tis.nan = v=>Number.isNaN(v);
tis.nun = v=>['und','nul','nan'].some(n=>tis[n](v));
// nullable
for (let n of Object.keys(tis).filter(n=>'nul'!==n && 'nun'!==n)) {tis.nul[n] = v=>null===v || tis[n](v)}
// not
tis.not = {nul:v=>!tis.nul(v)};
//for (let n of Object.keys(tis)) {tis.not[n] = v=>!tis[n](v)}
for (let n of Object.keys(tis)) {
    tis.not[n] = v=>!tis[n](v);
    tis.not.nul[n] = v=>!tis.nul[n](v);
}

// 数系（not nanable & not unsafable (& not infinitable)）
// int|fin|inf
// int.pos|neg|nop|non evn|odd rng(min,max) (s|u)(8|16|32)
// fin.pos|neg|nop|non evn|odd rng(min,max)
// inf.pos|neg
// 数able系（num = nanable infinitable unsafable）
// nan.int|fin  nanable
// inf.int|fin  infinitable
// uns.int|fin  unsafable
// nan.inf.int|fin  nannable infinitable
// nan.uns.int|fin  nannable unsafable
// inf.uns.int|fin  infinitable unsafable
// 限定
// int|fin.(s|u)(8|16|32)
// (pos|env|rng)
// (pos|neg|nop|non).(evn|odd)
// (pos|neg|nop|non).(evn|odd).rng

// 参照系
// ref|ary|obj|pob|nob|fob|ins
// run|cls|fnb|fn
// fob = function object = 0 < Object.keys(fn).length
// fn  = function        = 0===Object.keys(fn).length
// fnb = fob or fn

//export const tof = (v,C) => v instanceof C;
/*
// instance.is|of|sub
('constructor' in v) && v.constructor===C
('constructor' in v) && v.constructor
('constructor' in v) && v.constructor
(Object.hasOwn(v,'constructor')) && v.constructor
*/
/*
// instance.is|of|sub
const ins = v=> ?;
ins.is = (v,C) => ins(v) && C===v.constructor;
ins.of = (v,C) => v instanceof C,
ins.sub = (v,C) => ins.of(v,C) && C!==v.constructor;
*/
