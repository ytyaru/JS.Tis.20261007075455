import {rng} from './rng.js';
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
