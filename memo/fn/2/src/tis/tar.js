import {rng} from './rng.js';
const th = l => {if(!(Number.isInteger(l) && 0<=l)){throw new TypeError(`Length should be an integer greater than or equal to 0.`)} return l;}
export const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    mul: v=>1 < v.length,
    evn: v=>0===(v.length%2),
    odd: v=>0!==(v.length%2),
    rng: (v,a,b)=>0===rng.try(v.length,a,b),
    eq: (v,l)=>th(l)===v.length,
    ne: (v,l)=>th(l)!==v.length,
    gt: (v,l)=>th(l) < v.length,
    lt: (v,l)=>v.length < th(l),
    ge: (v,l)=>th(l)<=v.length,
    le: (v,l)=>v.length <= th(l),
}
