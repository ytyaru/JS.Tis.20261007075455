import {tfn} from './tis/tfn.js';
import {tob} from './tis/tob.js';
const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
//const Ts = [Boolean, Number, String, BigInt, Symbol];
const Ns = Ts.map(T=>T.name.toLowerCase());
const Ps = Ns.map(N=>'boolean'===N ? 'bln' : 'function'===N ? 'fn' : N.slice(0,3));
//const Fs = Ns.map((N,i)=>'object'===N ? v=>null!==v && N===typeof v : v=>N===typeof v);
const Fs = Ns.slice(0,5).map((N,i)=>v=>N===typeof v);
Fs.push(tfn.is);
Fs.push(tob.is);
export const tis = (T, v) => {
    const i = Ts.indexOf(T);
    //return -1===i ? (v instanceof T) : Fs[i](v);
    return -1===i ? Array===T ? Array.isArray(v) : (v instanceof T) : Fs[i](v);
}
for (let i=0; i<Ts.length; i++) {tis[Ps[i]] = Fs[i];}

tis.ref = v => tfn.is(v) || tob.is(v);
tis.run = v => tfn.is(v);
//tis.fn  = v => tfn.is(v) && !tfn.isCls(v);
tis.cls = v => tfn.isCls(v);
['n','a','g','ag'].map(n=>tis.fn[n]=tfn.kind[n].is(v));
['a','g'].map(n=>tis.fn[n].has=tfn.kind[n].has(v));
/*
tis.fn.n  = v => tis.fn(v) && tfn.kind.n.is(v);
tis.fn.a  = v => tis.fn(v) && tfn.kind.a.is(v);
tis.fn.g  = v => tis.fn(v) && tfn.kind.g.is(v);
tis.fn.ag = v => tis.fn(v) && tfn.kind.ag.is(v);
tis.fn.a.has  = v => tis.fn(v) && tfn.kind.a.has(v);
tis.fn.g.has  = v => tis.fn(v) && tfn.kind.g.has(v);
*/
//tis.obj = v => tob.is(v);
['ary','pob','nob','ins'].map(n=>tis[n]=tob.kind[n]);


tis.und = v => undefined===v;
tis.nul = tob.kind.nul;
tis.nan = v => Number.isNaN(v);

