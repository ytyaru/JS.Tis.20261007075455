function* getNestFns(obj, currentPath = '') {
    for (const key of Object.keys(obj)) {
        const fn = obj[key];
        const path = currentPath ? `${currentPath}.${key}` : key;
        if (typeof fn === 'function') {
            yield {fn, path};
            yield* getFns(fn, path);
        }
    }
}
function getFn(obj, path) {
    if (!path) return obj;
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
}
export const fob = Object.freeze({
    iter: getNestFns,
    get: getFn,
    set: (P,mkFn) => {
        for (let n of path.split('.')) {
//            P[n] = (...a) => tis.nul(v) || fn(...a);
            P[n] = mkFn(P,fn,path);
            P = P[n];
        }
    },
    /*
    set: (obj, P, mkFn) => {
        for (let {fn, path} of getNestFns(obj)) {
            for (let n of path.split('.')) {
//                P[n] = (...a) => tis.nul(v) || fn(...a);
                P[n] = mkFn(fn,path);
                P = P[n];
            }
        }
    },
    */
});
