import {tis} from './tis.js'
export const tar = Object.freeze(Object.keys(tis).reduce((o,k)=>{
    o[k] = (v, ...w) => tis.ary(v) && v.every(x=>tis[k](x, ...w));
    return o;
}, {}));
