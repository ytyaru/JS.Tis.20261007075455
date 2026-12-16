import {tnu} from './tis/tnu.js';
import {tfn} from './tis/tfn.js';
import {tob} from './tis/tob.js';
import {tar} from './tis/tar.js';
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

tis.nan.inf = v=> tnu.nan(v) || tnu.inf(v);
tis.nan.fin = v=> tnu.nan(v) || tnu.fin(v);
tis.nan.int = v=> tnu.nan(v) || tnu.int(v);
tis.nan.inf.int = v=> tnu.nan(v) || tnu.inf(v) || tnu.int(v);
//tis.nan.inf.fin = v=> tnu.nan(v) || tnu.inf(v) || tnu.fin(v);
// tis.num = tis.nan.inf.fin
tis.inf.int = v=> tnu.inf(v) || tnu.int(v);
tis.inf.fin = v=> tnu.inf(v) || tnu.fin(v);
tis.int = tnu.int(v);
tis.fin = tnu.fin(v);
for (let a of ['int','fin']) {
    for (let b of ['pos','neg','nop','non']) {
        tis[a][b] = v => tnu[a](v) && tnu[b](v);
        for (let c of ['evn','odd']) {
            tis[a][b]    = v => tnu[a](v) && tnu[b](v);
            tis[a][b][c] = v => tnu[a](v) && tnu[b](v) && tnu[c](v);
        }
    }
    tis[a].rng = (v,a,b) => tnu[a](v) && tnu.rng(v,a,b);
}
tis.int.p2 = tnu.p2;
for (let s of ['s','u']) {
    for (let b of [8,16,32]) {
        tis.int[`${s}${b}`] = v=>tnu.p2(v,b,'s'===s);
    }
}

const keys = Object.keys(tis);
tis.ary = tob.kind.ary;
for (let t of keys.filter(k=>k!=='ary')) {// ネストの末端までやりたいんだが
    for (let l of 'emp one has mul evn odd rng eq ne gt lt ge le'.split(' ')) {
        tis.ary[l][t] = (...a) => tis.ary[l](a[0]) && v.every(x=>tis[k](x));
    }
}

// ネストの末端までやりたいんだが
for (let k of keys.filter(k=>['und','nul'].every(n=>n!==k))) {
    tis.nul[k] = v => tis.nul(v) && tis[k](v);
}

// ネストの末端までやりたいんだが
for (let k of keys) {
    tis.not[k] = (...a) => !tis[k](...a);
}
