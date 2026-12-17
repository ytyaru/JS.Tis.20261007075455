import {tnu} from './tis/tnu.js';
import {tfn} from './tis/tfn.js';
import {tob} from './tis/tob.js';
import {tar} from './tis/tar.js';
import {fob} from './tis/fob.js';
const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const Ns = Ts.map(T=>T.name.toLowerCase());
const Ps = Ns.map(N=>'boolean'===N ? 'bln' : 'function'===N ? 'fn' : N.slice(0,3));
const Fs = Ns.slice(0,5).map((N,i)=>v=>N===typeof v);
Fs.push(tfn.is); Fs.push(tob.is);
export const tis = (T, v) => {
    const i = Ts.indexOf(T);
    return -1===i ? Array===T ? Array.isArray(v) : (v instanceof T) : Fs[i](v);
}
//for (let i=0; i<Ts.length; i++) {tis[Ps[i]] = Fs[i];}
for (let i=0; i<Ts.slice(0,5).length; i++) {tis[Ps[i]] = Fs[i];}

tis.ref = v => tfn.is(v) || tob.is(v);
tis.run = v => tfn.is(v);
tis.fn  = v => tfn.is(v) && !tfn.isCls(v);
tis.cls = tfn.isCls;
['n','a','g','ag'].map(n=>tis.fn[n]=tfn.kind[n].is);
['a','g'].map(n=>tis.fn[n].has=tfn.kind[n].has);
Object.keys(tfn.info).map(k=>tis.fn[k]=v=>tis.fn(v) && tfn.info[k](v));
for (let k of Object.keys(tcl.kind)) {
    tis.cls[k] = v => tfn.isCls(v) && tcl.kind[k](v);
    for (let e of Object.keys(tcl.ext)) {
        tis.cls[e]    = v => tfn.isCls(v) && tcl.kind[e](v);
        tis.cls[k][e] = v => tfn.isCls(v) && tis.cls[e](v);
    }
}

tis.obj = v => tob.is(v);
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
const mkRng = is => is.rng = (v,a,b) => {
    if ([a,b].every(x=>is(x))) {throw TypeError(``)}
    return is(v) && tnu.rng(v,a,b);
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
[tis.nan, tis.inf, tis.nan.inf].map(a=>['int','fin'].map(b=>mkRng(a[b])));
/*
[tis.num, tis.nan.int, tis.nan.fin, tis.inf.int, tis.inf.fin, tis.nan.inf.int, tis.nan.inf.fin].map(f=>mkRng(f));
mkRng(tis.num);
mkRng(tis.nan.int);
mkRng(tis.nan.flt);
mkRng(tis.inf.int);
mkRng(tis.inf.flt);
mkRng(tis.nan.inf.int);
mkRng(tis.nan.inf.flt);
*/

tis.int.p2 = tnu.p2;
for (let s of ['s','u']) {
    for (let b of [8,16,32]) {
        tis.int[`${s}${b}`] = v=>tnu.p2(v,b,'s'===s);
    }
}

/*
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
*/

/*
// not系は不要。非not系の結果がfalseの場合と同じだから
// ネストの末端までやりたいんだが
for (let k of keys) {
    tis.not[k] = (...a) => !tis[k](...a);
}
*/

// tis.ary|nul ...
for (let {fn,path} of fob.iter(tis)) {
    if (tis.ary!==fn) {
        for (let l of 'emp one has mul evn odd rng eq ne gt lt ge le'.split(' ')) {
//            tis.ary[l][t] = (...a) => tis.ary[l](a[0]) && v.every(x=>tis[k](x));
            let P = tis.ary[l];
            for (let n of path.split('.')) {
                //P[n] = (...a) => P(a[0]) && v.every(x=>fn(...a));
                P[n] = (...a) => tis.ary[l](...a) && a[0].every(x=>fn(...a));
                P = P[n];
            }
        }
    }
    if (!['und','nul'].includes(fn)) {
//        tis.nul[k] = v => tis.nul(v) && tis[k](v);
//        tis.nul[k] = (...a) => tis.nul(v) && fn(...a);
        let P = tis.nul;
        for (let n of path.split('.')) {
            P[n] = (...a) => tis.nul(v) || fn(...a);
            P = P[n];
        }
    }
}
for (let {fn,path} of fob.iter(tis)) {
    if (tis.ary!==fn) {
        for (let l of 'emp one has mul evn odd rng eq ne gt lt ge le'.split(' ')) {
            //fob.set(tis.ary[l], (P,fn,path)=>(...a)=>P(a[0]) && a[0].every(x=>fn(x,...a.slice(1))));
            fob.set(tis.ary[l], (P,fn,path)=>(...a)=>tis.ary[l](...a) && a[0].every(x=>fn(x,...a.slice(1))));
        }
    }
    if (!['und','nul'].includes(fn)) {
        fob.set(tis.nul, (P,fn,path)=>(...a)=>tis.nul(a[0]) || fn(...a));
    }
}
// tis.nul.ary.has.nul.str(a)
// tis.nul.ary.has.nul.str(a)
for (let {fn,path} of fob.iter(tis)) {
    if (!['und','nul','ary'].includes(fn)) {
        fob.set(tis.nul, (P,fn,path)=>(...a)=>tis.nul(a[0]) || fn(...a));
    }
}
for (let {fn,path} of fob.iter(tis)) {
    if (tis.ary!==fn) {
        tis.nul.ary = v => tis.nul(v) || (tis.ary(v) && v.every(x=>tis.ary(x)));
        for (let l of 'emp one has mul evn odd rng eq ne gt lt ge le'.split(' ')) {
            //fob.set(tis.ary[l], (P,fn,path)=>(...a)=>P(a[0]) && a[0].every(x=>fn(x,...a.slice(1))));
            fob.set(tis.ary[l], (P,fn,path)=>(...a)=>tis.ary[l](...a) && a[0].every(x=>fn(x,...a.slice(1))));
            tis.nul.ary[l] = (...a) => tis.nul(v) || (tis.ary(v) && tar[l](...a));
            fob.set(tis.nul.ary[l], (P,fn,path)=>(...a)=>tis.nul(v) || (P(...a) && a[0].every(x=>fn(x,...a.slice(1)))));
            //fob.set(tis.nul.ary[l], (P,fn,path)=>(...a)=>tis.nul.ary[l](...a) && a[0].every(x=>fn(x,...a.slice(1))));
        }
    }
}
