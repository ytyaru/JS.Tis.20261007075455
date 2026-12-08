import {tis} from './tis.js'
/*
export const tar = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    o[k] = (v, ...w) => tis.ary(v) && v.every(x=>tis[k](x, ...w));
    return o;
}, {}));
*/
const isSz = (a, ...sz) => 0===sz.length ? true
    : (1===sz.length) ? (a.length===sz[0])
    : (sz[0]<=a.length && a.length<=sz[1]);
const mkAyFn = fn => (v, C, ...lens) => {
    if (!Array.isArray(v)) return false;
    if (tis.int(C) && lens.length<2) {lens.unshift(C); C=undefined;}
    if (!lens.every(z=>tis.int(z))) {throw new TypeError(`Invalid arguments. From the second argument onwards, the arguments should represent a variable number of elements. Examples: (a), (a, 3), (a, 2, 5).`)}
    return isSz(v, ...lens) && v.every(x=>fn(x, C));
}
//tis.ary = Object.freeze(Object.keys(tis).reduce((o,k)=>{o[k] = ayFn(tis[k]); return o;}, tis.ary);
//delete tis.ary.ary;
//tis.ary = Object.freeze(Object.keys(tis).filter(k=>k!=='ary').reduce((o,k)=>{o[k] = ayFn(tis[k]); return o;}, tis.ary);
//for (let k of Object.keys(tis).filter(k=>k!=='ary')) {
//    tis.ary[k] = ayFn(tis[k]);
//}
export const tar = Object.freeze(Object.keys(tis).filter(k=>k!=='ary').reduce((o,k)=>{o[k] = mkAyFn(tis[k]); return o;}, tis.ary));
for (let A of 'cls ins'.split(' ')) {
//    tis.ary[A] = mkAyFn1(tis); // これはもう上記で実行済みなのでここでやる必要ない。
    for (let B of 'is of'.split(' ')) {
        tar[A][B] = mkAyFn(tis[A]);
        for (let C of 'es6 es6 nat'.split(' ')) {
            tar[A][B][C] = mkAyFn(tis[A][B]);
        }
    }
}
//for (let A of [...Object.keys(fnNms), 'nat']) {// s,g,a,ag
for (let A of 's g a ag nat'.split(' ')) {// s,g,a,ag
    tar.fn[A] = mkAyFn(tis.fn[A]);
}
for (let A of 'b nb'.split(' ')) {
    tar.fn.nat[A] = mkAyFn(tis.fn.nat[A]);
}
