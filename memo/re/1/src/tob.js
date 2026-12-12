import {tis} from './tis.js'
Object.hasOwn(k, v, ...w)
export const R = (o, ...keys) => tis.obj(o) && keys.every(k=>Object.hasOwn(o,k));
export const tob = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    //o[k] = (v, ...w) => tis.obj(v) && v.every(x=>tis[k](x, ...w));
//    o[k] = (k, o, ...a) => tis.obj(o) && Object.hasOwn(o, k) && tis[k](o.k, ...a));
//    o[k] = (o, k, ...a) => isObj(o) && Object.hasOwn(o, k) && tis[k](o[k], ...a));
    o[k] = (o, k, ...a) => tis.obj(o) && Object.hasOwn(o, k) && tis[k](o[k], ...a));
    return o;
}, R));
//}, {}));
