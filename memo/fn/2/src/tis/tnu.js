import {rng} from './rng.js';
export const tnu = {
//    is: 'number'===typeof v,
    nan: v=>Number.isNaN(v),
    inf: v=>[Infinity,-Infinity].includes(v),
    fin: v=>Number.isFinite(v),
//    uns: v=>Number.isInteger(v),
//    uns: v=>v<Number.MIN_SAFE_INTEGER || Number.MAX_SAFE_INTEGER<v,
    uin: v=>v<Number.MIN_SAFE_INTEGER,
    uax: v=>Number.MAX_SAFE_INTEGER<v,
    uns: v=>tnu.uin(v) || tnu.uax(v),
    int: v=>Number.isSafeInteger(v),
    pos: v=>0<v,
    neg: v=>v<0,
    nop: v=>v<=0,
    non: v=>0<=v,
    evn: v=>0===(v%2),
    odd: v=>0!==(v%2),

    rng: (v,a,b)=>0===rng.try(v,a,b),
}
