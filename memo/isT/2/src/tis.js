// 例外クラス定義
export class TisArgError extends TypeError { constructor(m = 'Invalid argument.') { super(m); this.name = 'TisArgError'; } }
export class TisArgTypeError extends TisArgError { constructor(m = 'Invalid argument type.') { super(m); this.name = 'TisArgTypeError'; } }
export class TisArgRangeError extends TisArgError { constructor(m = 'Argument out of range.') { super(m); this.name = 'TisArgRangeError'; } }
export class TcbTypeError extends TypeError { constructor(m = 'Callback must be a function.') { super(m); this.name = 'TcbTypeError'; } }
export class TowTypeError extends TypeError { constructor(m = 'Type mismatch.') { super(m); this.name = 'TowTypeError'; } }

// 基本判定
const isObj = v => null !== v && 'object' === typeof v;
const isRun = v => 'function' === typeof v;
const isNum = v => 'number' === typeof v;

// 関数・クラス・インスタンス判定
const fnNms = Object.freeze({
    s: '',
    a: 'Async',
    g: 'Generator',
    ag: 'AsyncGenerator'
});
const getFnNm = f => fnNms[f] ?? (() => { throw new TisArgTypeError(`Invalid f. Valid keys: ${Object.keys(fnNms)}`); })();
const isFnType = (v, f) => isRun(v) && (f ? v.constructor.name === `${getFnNm(f)}Function` : true);

const isCls = v => {
    if (!isRun(v)) return false;
    if (isFnType(v, 's')) return /^[A-Z]/.test(v.name);
    try {
        const TargetProxy = new Proxy(v, { construct() { return {}; } });
        new TargetProxy();
        return true;
    } catch (err) { return false; }
};

const isFn = v => isRun(v) && !isCls(v);
Object.keys(fnNms).map(n => isFn[n] = v => isFnType(v, n) && !isCls(v));
const isNatCode = s => /\[native code\]/.test(s);
const getCode = v => isRun(v) ? Function.prototype.toString.call(v)
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim()
    .replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '""')
    .replace(/\/([^\/\n\\]|\\.)+\/[gimsuy]*/g, '//') : '';
isFn.nat = v => isFn(v) && isNatCode(getCode(v));
const isBnd = v => v.name.startsWith('bound ') && !v.hasOwnProperty('prototype');
isFn.nat.b = v => isFn.nat(v) && isBnd(v);
isFn.nat.nb = v => isFn.nat(v) && !isBnd(v);

const isEs6ClsCode = s => /^\s*class\b/.test(s);
isCls.es6 = v => isEs6ClsCode(getCode(v));
isCls.nat = v => isCls(v) && isNatCode(getCode(v));
isCls.es5 = v => isCls(v) && !(isEs6ClsCode(getCode(v)) || isNatCode(getCode(v)));

const isIns = v => {
    if (!isObj(v) || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === null || proto === Object.prototype) return false;
    const ctor = proto.constructor;
    return isRun(ctor) && ctor.prototype === proto;
};
'es6 es5 nat'.split(' ').map(n => isIns[n] = v => isIns(v) && isCls[n](v.constructor));

const assertCls = C => { if (!isCls(C)) { throw new TisArgTypeError(`Second argument 'C' must be a class.`); } };
for (const [P, exact, sub] of new Array(
    new Array(isCls, (v, C) => v === C, (v, C) => C.isPrototypeOf(v)),
    new Array(isIns, (v, C) => (v instanceof C) && v.constructor === C, (v, C) => v instanceof C)
)) {
    for (const [m, rel] of new Array(new Array('is', exact), new Array('of', sub))) {
        P[m] = (v, C) => { assertCls(C); return P(v) && rel(v, C); };
        for (const l of 'es6 es5 nat'.split(' ')) {
            P[l][m] = (v, C) => P[m](v, C) && isCls[l](P === isIns ? v?.constructor : v);
        }
    }
}

// 整数判定（SafeInteger ベース ＋ uns ネスト）
const isInt = Object.assign(v => Number.isSafeInteger(v), {
    pos: v => isInt(v) && 0 < v,
    neg: v => isInt(v) && v < 0,
    nop: v => isInt(v) && v <= 0,
    non: v => isInt(v) && 0 <= v,
    r: (v, min, max) => {
        if (!isInt(min)) { throw new TisArgTypeError(`'min' must be a safe integer.`); }
        if (!isInt(max)) { throw new TisArgTypeError(`'max' must be a safe integer.`); }
        if (max < min) { throw new TisArgRangeError(`'min' must be less than or equal to 'max'.`); }
        return isInt(v) && min <= v && v <= max;
    },
    p2: (v, bit, sign = false) => {
        if (!isInt.pos(bit)) { throw new TisArgTypeError(`'bit' must be a positive safe integer.`); }
        if (53 < bit) { throw new TisArgRangeError(`'bit' must be less than or equal to 53.`); }
        if ('boolean' !== typeof sign) { throw new TisArgTypeError(`'sign' must be a boolean.`); }
        const limit = 2 ** (sign ? bit - 1 : bit);
        return isInt(v) && isInt.r(v, (sign ? -limit : 0), (limit - 1));
    },
    uns: Object.assign(v => Number.isInteger(v), {
        pos: v => isInt.uns(v) && 0 < v,
        neg: v => isInt.uns(v) && v < 0,
        nop: v => isInt.uns(v) && v <= 0,
        non: v => isInt.uns(v) && 0 <= v,
        r: (v, min, max) => {
            if (!isInt.uns(min)) { throw new TisArgTypeError(`'min' must be an integer.`); }
            if (!isInt.uns(max)) { throw new TisArgTypeError(`'max' must be an integer.`); }
            if (max < min) { throw new TisArgRangeError(`'min' must be less than or equal to 'max'.`); }
            return isInt.uns(v) && min <= v && v <= max;
        },
    }),
});
for (let sign of 's u'.split(' ')) {
    for (let bit of [8, 16, 32]) {
        isInt[`${sign}${bit}`] = v => isInt(v) && isInt.p2(v, bit, 's' === sign);
    }
}

export const tis = {
    nun: v => 'und nul nan'.split(' ').some(n => tis[n](v)),
    und: v => undefined === v,
    nul: v => null === v,
    nan: v => Number.isNaN(v),

    bln: v => 'boolean' === typeof v,
    num: isNum,
    fin: v => Number.isFinite(v) && (v <= Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER <= v),
    int: isInt,
    big: v => 'bigint' === typeof v,
    str: v => 'string' === typeof v,
    sym: v => 'symbol' === typeof v,

    ref: v => isObj(v) || isRun(v),
    obj: isObj,
    ary: v => Array.isArray(v),
    pob: v => isObj(v) && Object.prototype === Object.getPrototypeOf(v),
    nob: v => isObj(v) && null === Object.getPrototypeOf(v),
    ins: isIns,
    run: isRun,
    cls: isCls,
    fn: isFn,
};
