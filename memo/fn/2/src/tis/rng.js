export const rng = Object.freeze({
    three: (v,a,b) => {
        const min = a < b ? a : b;
        const max = a < b ? b : a;
        return a===b ? -2 : v<min ? -1 : max<v ? 1 : 0;
    },
    is: (...a) => 0===rng.three(...a),
    try: (...a) => {
        const r = rng.three(...a);
//        if (-2===r) {throw TypeError(`範囲定義に失敗しました。a,bは同値でない数であるべきです。`)}
//        if (-2===r) {throw TypeError(`Failed to define the range. 'a' and 'b' must be distinct values.`)}
        if (-2===r) {throw TypeError(`min===max`)}
        if (-1===r) {throw RangeError(`v<min`)}
        if ( 1===r) {throw RangeError(`max<v`)}
        return true;
    },
});
/*
export const rng = (v,a,b) => {// -2:範囲定義不正, -1:負超過, 1:正超過, 0:範囲内
    const min = a < b ? a : b;
    const max = a < b ? b : a;
    return a===b ? -2 : v<min ? -1 : max<v ? 1 : 0;
}
*/

/*
const vrng = (a,b) => {
    if (a===b) {throw new RangeError(`a===b`)}
    const min = a < b ? a : b;
    const max = a < b ? b : a;
    return [min,max];
}
export const rng = (v,a,b) => {
    const [min,max] = vrng(a,b);
    if (v<min) {throw new RangeError(`v<min`)}
    if (max<v) {throw new RangeError(`max<v`)}
    return min<=v && v<=max;
}

export const rng = (v,a,b) => {
    if (a===b) {throw new RangeError(`a===b`)}
    const min = a < b ? a : b;
    const max = a < b ? b : a;
    if (v<min) {throw new RangeError(`v<min`)}
    if (max<v) {throw new RangeError(`max<v`)}
    return min<=v && v<=max;
}
export const rng = (v,a,b) => {// -2:範囲定義不正, -1:負超過, 1:正超過, 0:範囲内
    const min = a < b ? a : b;
    const max = a < b ? b : a;
    return a===b ? -2 : v<min ? -1 : max<v ? 1 : 0;
}

export const rng = (v,a,b) => {
    if (a===b) {throw new RangeError(`a===b`)}
    const min = a < b ? a : b;
    const max = a < b ? b : a;
    return min<=v && v<=max;
}
*/
