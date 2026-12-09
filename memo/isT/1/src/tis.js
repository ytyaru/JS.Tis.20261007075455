// 1. ルール定義（すべて純粋な関数オブジェクト。起動時に1回だけ生成され、newも一切発生しない）
const rules = {
    bln: v => 'boolean' === typeof v,
    num: v => 'number' === typeof v,
    str: v => 'string' === typeof v,
    big: v => 'bigint' === typeof v,
    sym: v => 'symbol' === typeof v,
    und: v => undefined === v,
    nul: v => null === v,
    nan: v => Number.isNaN(v),
    nun: v => undefined === v || null === v || Number.isNaN(v),
    inf: v => [Infinity, -Infinity].includes(v),

    int: Object.assign(v => Number.isSafeInteger(v), {
        pos: v => rules.int(v) && 0 < v,
        neg: v => rules.int(v) && v < 0,
        nop: v => rules.int(v) && v <= 0,
        non: v => rules.int(v) && 0 <= v,
        r: (v, min, max) => {
            if (!rules.int(min)) { throw new TypeError(`'min' must be a safe integer.`); }
            if (!rules.int(max)) { throw new TypeError(`'max' must be a safe integer.`); }
            if (max < min) { throw new RangeError(`'min' must be less than or equal to 'max'.`); }
            return rules.int(v) && min <= v && v <= max;
        },
        p2: (v, bit, sign = false) => {
            if (!rules.int.pos(bit)) { throw new TypeError(`'bit' must be a positive safe integer.`); }
            if (53 < bit) { throw new TypeError(`'bit' must be less than or equal to 53.`); }
            if ('boolean' !== typeof sign) { throw new TypeError(`'sign' must be a boolean.`); }
            const limit = 2 ** (sign ? bit - 1 : bit);
            return rules.int(v) && rules.int.r(v, (sign ? -limit : 0), (limit - 1));
        },
        uns: Object.assign(v => Number.isInteger(v), {
            pos: v => rules.int.uns(v) && 0 < v,
            neg: v => rules.int.uns(v) && v < 0,
            nop: v => rules.int.uns(v) && v <= 0,
            non: v => rules.int.uns(v) && 0 <= v,
        }),
    }),
};
for (let sign of 's u'.split(' ')) {
    for (let bit of new Array(8, 16, 32)) {
        rules.int[`${sign}${bit}`] = v => rules.int(v) && rules.int.p2(v, bit, 's' === sign);
    }
}

// 2. 例外クラス
export class CbTypeError extends TypeError { constructor(m = 'Callback must be a function.') { super(m); this.name = 'CbTypeError'; } }
export class TryTypeError extends CbTypeError { constructor(m = 'Validation failed.') { super(m); this.name = 'TryTypeError'; } }

// 3. 共通のProxy生成エンジン（たった10数行で無限ネスト＆挙動切り替えをDRYに実現）
const createChecker = (onFalse) => {
    if ('function' !== typeof onFalse) { throw new CbTypeError(); }
    const wrap = (target, path = '') => new Proxy(target, {
        get: (obj, prop) => {
            const val = Reflect.get(obj, prop, obj);
            const nextPath = `${path}${path ? '.' : ''}${String(prop)}`;
            return (typeof val === 'function' || (typeof val === 'object' && val !== null))
                ? wrap(val, nextPath)
                : val;
        },
        apply: (fn, thisArg, args) => {
            const res = Reflect.apply(fn, thisArg, args);
            return res === false ? onFalse({ path, value: args[0], args: args.slice(1) }) : res;
        },
    });
    return wrap(rules);
};

// 4. 公開API（メモリ消費ゼロのシングルトン！）
export const tcb = onFalse => createChecker(onFalse);
export const tis = createChecker(() => false);
export const tow = createChecker(({ path, value, args }) => {
    console.error({ path, value, args });
    throw new TryTypeError(path);
});

