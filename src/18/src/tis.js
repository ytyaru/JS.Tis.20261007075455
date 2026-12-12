// 例外クラス定義
export class TisArgError extends TypeError { constructor(m = 'Invalid argument.') { super(m); this.name = 'TisArgError'; } }
export class TisArgTypeError extends TisArgError { constructor(m = 'Invalid argument type.') { super(m); this.name = 'TisArgTypeError'; } }
export class TisArgRangeError extends TisArgError { constructor(m = 'Argument out of range.') { super(m); this.name = 'TisArgRangeError'; } }

// 基本判定
const isObj = v => null !== v && 'object' === typeof v;
const isRun = v => 'function' === typeof v;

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
for (const [P, exact, sub] of [
    [isCls, (v, C) => v === C, (v, C) => C.isPrototypeOf(v)],
    [isIns, (v, C) => (v instanceof C) && v.constructor === C, (v, C) => v instanceof C]
]) {
    for (const [m, rel] of [['is', exact], ['of', sub]]) {
        P[m] = (v, C) => { assertCls(C); return P(v) && rel(v, C); };
        for (const l of 'es6 es5 nat'.split(' ')) {
            P[l][m] = (v, C) => P[m](v, C) && isCls[l](P === isIns ? v?.constructor : v);
        }
    }
}

// 数値判定ビルダー（num, fin, int, int.uns 共通）
const mkNum = (baseFn, typeDesc) => {
    const fn = Object.assign(v => baseFn(v), {
        pos: v => fn(v) && 0 < v,
        neg: v => fn(v) && v < 0,
        nop: v => fn(v) && v <= 0,
        non: v => fn(v) && 0 <= v,
        r: (v, min, max) => {
            if (!fn(min) || Number.isNaN(min)) { throw new TisArgTypeError(`'min' must be ${typeDesc}.`); }
            if (!fn(max) || Number.isNaN(max)) { throw new TisArgTypeError(`'max' must be ${typeDesc}.`); }
            if (max < min) { throw new TisArgRangeError(`'min' must be less than or equal to 'max'.`); }
            return fn(v) && min <= v && v <= max;
        },
    });
    return fn;
};

const isInf = Object.assign(v => [Infinity, -Infinity].includes(v), {
    pos: v => Infinity === v,
    neg: v => -Infinity === v,
});

const isNum = mkNum(v => 'number' === typeof v, 'a number (excluding NaN)');
const isFin = mkNum(Number.isFinite, 'a finite number');

const isInt = mkNum(Number.isSafeInteger, 'a safe integer');
isInt.p2 = (v, bit, sign = false) => {
    if (!isInt.pos(bit)) { throw new TisArgTypeError(`'bit' must be a positive safe integer.`); }
    if (53 < bit) { throw new TisArgRangeError(`'bit' must be less than or equal to 53.`); }
    if ('boolean' !== typeof sign) { throw new TisArgTypeError(`'sign' must be a boolean.`); }
    const limit = 2 ** (sign ? bit - 1 : bit);
    return isInt(v) && isInt.r(v, (sign ? -limit : 0), (limit - 1));
};
for (let sign of 's u'.split(' ')) {
    for (let bit of new Array(8, 16, 32)) {
        isInt[`${sign}${bit}`] = v => isInt(v) && isInt.p2(v, bit, 's' === sign);
    }
}
isInt.uns = mkNum(Number.isInteger, 'an integer');

export const tis = {
    nun: v => 'und nul nan'.split(' ').some(n => tis[n](v)),
    und: v => undefined === v,
    nul: v => null === v,
    nan: v => Number.isNaN(v),

    bln: v => 'boolean' === typeof v,
    num: isNum,
    fin: isFin,
    int: isInt,
    inf: isInf,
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

// tis.ary
export class TisArgCountError extends TisArgError {
    constructor(m = 'Invalid argument count.') { super(m); this.name = 'TisArgCountError'; }
}
export class TisChainError extends TisArgError {
    constructor(m = 'Invalid API chain.') { super(m); this.name = 'TisChainError'; }
}

const LEN_KEYS = new Set(['emp', 'one', 'len', 'rng']);
const CLS_MODES = ['is', 'of'];
const CLS_SUBS = ['es6', 'es5', 'nat'];

const assertRange = (min, max, label) => {
    if (max < min) {
        throw new TisArgRangeError(`'min' must be less than or equal to 'max' (${label}).`);
    }
};

const assertNonNegInt = (val, name) => {
    if (!tis.int.non(val)) {
        throw new TisArgTypeError(`'${name}' must be a non-negative safe integer.`);
    }
};

const makeMinMaxSpec = (pred) => [
    ['min', pred, TisArgTypeError],
    ['max', pred, TisArgTypeError],
];

const buildExtraSpecs = () => {
    const specs = new Map();

    // cls / ins の is / of（素と es6 / es5 / nat を一括生成）
    for (const kind of ['cls', 'ins']) {
        const base = tis[kind];
        if (!base) continue;

        for (const mode of CLS_MODES) {
            if (tis.run(base[mode])) {
                specs.set(`${kind}.${mode}`, [['C', v => tis.cls(v), TisArgTypeError]]);
            }
            for (const sub of CLS_SUBS) {
                if (tis.run(base[sub]?.[mode])) {
                    specs.set(`${kind}.${sub}.${mode}`, [['C', v => tis.cls[sub](v), TisArgTypeError]]);
                }
            }
        }
    }

    // 範囲指定 .r 系
    const numPred = v => tis.num(v) && !tis.nan(v);
    for (const [key, pred] of [
        ['num.r', numPred],
        ['fin.r', tis.fin],
        ['int.r', tis.int],
        ['int.uns.r', tis.int.uns],
    ]) {
        specs.set(key, makeMinMaxSpec(pred));
    }

    // int.p2
    specs.set('int.p2', [['bit', tis.int.pos, TisArgTypeError]]);

    return specs;
};

const ITEM_EXTRA_SPECS = buildExtraSpecs();

class ChainGuard {
    constructor(phase = 'root', lenKind = null, itemPath = []) {
        this.phase = phase;
        this.lenKind = lenKind;
        this.itemPath = itemPath;
    }

    nextLength(lenKind) {
        if (this.phase !== 'root' || this.lenKind !== null) {
            throw new TisChainError(`Length '${lenKind}' is not allowed after '${this.phase}' (${this.lenKind}).`);
        }
        return new ChainGuard('len', lenKind, this.itemPath);
    }

    nextItem(key) {
        if (this.lenKind === 'emp') {
            throw new TisChainError(`Item '${key}' is not allowed after 'emp'.`);
        }
        if (this.phase === 'item' && LEN_KEYS.has(key)) {
            throw new TisChainError(`Length '${key}' is not allowed after item '${this.itemPath.join('.')}'.`);
        }
        return new ChainGuard('item', this.lenKind, [...this.itemPath, key]);
    }
}

class ArgResolver {
    constructor(guard, itemFn = null) {
        this.guard = guard;
        this.itemFn = itemFn;
    }

    parseLength(args, lenKind) {
        if (lenKind === 'emp') return { min: 0, max: 0, nextOffset: 1 };
        if (lenKind === 'one') return { min: 1, max: 1, nextOffset: 1 };
        if (lenKind === 'len') {
            const n = args[1];
            assertNonNegInt(n, 'n');
            return { min: n, max: n, nextOffset: 2 };
        }
        if (lenKind === 'rng') {
            const [min, max] = [args[1], args[2]];
            assertNonNegInt(min, 'min');
            assertNonNegInt(max, 'max');
            assertRange(min, max, 'tis.ary.rng');
            return { min, max, nextOffset: 3 };
        }
        return { min: 0, max: Infinity, nextOffset: 1 };
    }

    parseItemExtras(args, startOffset, itemKey, extraSpecs) {
        const extraArgs = [];
        for (let i = 0; i < extraSpecs.length; i++) {
            const [name, validFn, ErrCls] = extraSpecs[i];
            const val = args[startOffset + i];
            if (!validFn(val)) {
                throw new ErrCls(`Invalid '${name}' for 'tis.ary.${itemKey}'.`);
            }
            extraArgs.push(val);
        }
        if (itemKey.endsWith('.r') && extraArgs.length >= 2) {
            assertRange(extraArgs[0], extraArgs[1], `tis.ary.${itemKey}`);
        }
        if (itemKey === 'int.p2' && extraArgs.length >= 1 && 53 < extraArgs[0]) {
            throw new TisArgRangeError(`'bit' must be less than or equal to 53.`);
        }
        return extraArgs;
    }

    evaluate(args) {
        const { lenKind, itemPath } = this.guard;
        const itemKey = itemPath.join('.');
        const extraSpecs = this.itemFn ? (ITEM_EXTRA_SPECS.get(itemKey) ?? []) : [];

        const lenArgCount = lenKind === 'len' ? 1 : lenKind === 'rng' ? 2 : 0;
        const expectedCount = 1 + lenArgCount + extraSpecs.length;
        if (args.length !== expectedCount) {
            throw new TisArgCountError(`Expected ${expectedCount} argument(s) for 'tis.ary${itemKey ? '.' + itemKey : ''}', got ${args.length}.`);
        }

        const arr = args[0];
        const lenRange = this.parseLength(args, lenKind);
        const extraArgs = this.parseItemExtras(args, lenRange.nextOffset, itemKey, extraSpecs);

        if (!tis.ary(arr) || arr.length < lenRange.min || arr.length > lenRange.max) {
            return false;
        }
        if (!this.itemFn) {
            return true;
        }
        if (arr.length === 0) {
            return lenKind === 'emp';
        }
        return arr.every(item => this.itemFn(item, ...extraArgs));
    }
}

const defineGetter = (target, key, factory) => {
    Object.defineProperty(target, key, { enumerable: true, get: factory });
};

const createApiNode = (guard, sourceNode, allowLengths) => {
    const itemFn = (guard.phase === 'item' && tis.run(sourceNode)) ? sourceNode : null;
    const resolver = new ArgResolver(guard, itemFn);
    const fn = (...args) => resolver.evaluate(args);

    if (allowLengths) {
        for (const lenKey of LEN_KEYS) {
            defineGetter(fn, lenKey, () => createApiNode(guard.nextLength(lenKey), sourceNode, false));
        }
    }

    if (sourceNode && guard.lenKind !== 'emp') {
        for (const key of Object.keys(sourceNode)) {
            if (key === 'ary') continue;
            const sub = sourceNode[key];
            if (!tis.run(sub) && !tis.obj(sub)) continue;
            defineGetter(fn, key, () => createApiNode(guard.nextItem(key), sub, false));
        }
    }

    return fn;
};

//export const mkTar = tis => createApiNode(new ChainGuard('root', null, []), tis, true);
//export const tar = createApiNode(new ChainGuard('root', null, []), tis, true);
//tis.ary = tar;
tis.ary = createApiNode(new ChainGuard('root', null, []), tis, true)

