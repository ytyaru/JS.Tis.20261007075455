import {rng} from './rng.js';
const th = l => {if(!(Number.isInteger(l) && 0<=l)){throw new TypeError(`Length should be an integer greater than or equal to 0.`)} return l;}
export const tar = {
    emp: v=>0===v.length,
    one: v=>1===v.length,
    has: v=>0 < v.length,
    mul: v=>1 < v.length,
    evn: v=>0===(v.length%2),
    odd: v=>0!==(v.length%2),
    rng: (v,a,b)=>0===rng(v.length,a,b),
    eq: (v,l)=>l===v.length,
    ne: (v,l)=>l!==v.length,
    gt: (v,l)=>l < v.length,
    lt: (v,l)=>v.length < l,
    ge: (v,l)=>l<=v.length,
    le: (v,l)=>v.length <= l,
}
