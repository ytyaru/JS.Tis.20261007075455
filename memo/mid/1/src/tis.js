const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const Ns = Ts.map(T=>T.name.toLowerCase());
const Ps = Ns.map(N=>'boolean'===N ? 'bln' : 'function'===N ? 'fn' : N.slice(0,3));
const Fs = Ns.map((N,i)=>'object'===N ? v=>null!==v && N===typeof v : v=>N===typeof v);
const eqTv = (e,T,v) => 'function'===typeof e ? (e(T) && e(v)) : (e===T && e===v);
const tisNun = (T,v) => (eqTv(undefined,T,v) || eqTv(null,T,v) || eqTv(Number.isNaN,T,v));
//const tisNun = (T,v) => ((undefined===T && undefined===v) || (null===T && null===v) || (Number.isNaN(T) && Number.isNaN(v)));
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
