const isIns = p => p.constructor===p;
const gep = v => {
    const p = Object.getPrototypeOf(v);
    return null===p ? 'nob'
        : Object.prototype===p ? 'pob'
        : isIns(p) ? 'ins'
        : '';
}
export const tob = {
    is: v=>'object'===typeof v,
    kind: {
        nul: v=>null===v,
        ary: v=>Array.isArray(v),
        obj: v=>null!==v && tob.kind.is(v),
    },
};
['pob','nob','ins'].map(n=>tob.kind[n]=v=>tob.is(v) && n===gap(v));
