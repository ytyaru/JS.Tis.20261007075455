const int = v => Number.isSafeInteger(v);
int.r = (v, min, max) => {
    if (!int(min)) {throw new TypeError(`'min' must be a safe integer.`);}
    if (!int(max)) {throw new TypeError(`'max' must be a safe integer.`);}
    if (max < min) {throw new RangeError(`'min' must be less than or equal to 'max'.`);}
    return int(v) && min <= v && v <= max;
};
int.pos = v => int(v) && 0 < v; // positive
int.neg = v => int(v) && v < 0; // negative
int.nop = v => int(v) && v <= 0; // non pos
int.non = v => int(v) && 0 <= v; // non neg
int.p2 = (v, bit, sign = false) => { // power of 2
    if (!int.pos(bit)) {throw new TypeError(`'bit' must be a positive safe integer.`)};
    if (53 < bit) {throw new TypeError(`'bit' must be less than or equal to 53.`)};
    if ('boolean'!==typeof sign) {throw new TypeError(`'sign' must be a boolean.`)};
    const limit = 2 ** (sign ? bit - 1 : bit);
    return int(v) && int.r(v, (sign ? -limit : 0), (limit - 1));
};
// int.(u|s)(8|16|32)(v)
for (let sign of 's u'.split(' ')) {
    for (let bit of [8,16,32]) {
        int[`${sign}${bit}`] = v => int(v) && int.p2(v,bit,'s'===sign);
    }
}
int.uns = v => Number.isInteger(v);

export class CbTypeError extends TypeError {constructor(m='Callback must be a function.') {super(m);this.name='CbTypeError';}}
export class IsTypeError extends CbTypeError {constructor(m='Invalid argument.') {super(m);this.name='IsTypeError';}}
export class TryTypeError extends CbTypeError {constructor(m='Validation failed.') {super(m);this.name='TryTypeError';}}

export class CbT {
    #v;
    #onFalse;
    constructor(v, onFalse) {
        if ('function'!==typeof onFalse) {throw new CbTypeError()}
        this.#v = v;
        this.#onFalse = onFalse;
        return this.#wrap(this);
    }
    #step(val, nextPath, args = []) {
        if (val === false) {return this.#onFalse({path: nextPath, value: this.#v, args});}
        return ((typeof val === 'function' || typeof val === 'object') && val !== null)
            ? this.#wrap(val, nextPath)
            : val;
    }
    #wrap(target, path = '') {
        return new Proxy(target, {
            get: (obj, prop) => this.#step(Reflect.get(obj, prop, obj), `${path}${path ? '.' : ''}${String(prop)}`),
            apply: (fn, thisArg, args) => this.#step(Reflect.apply(fn, thisArg, [this.#v, ...args]), `${path}()`, args),
        });
    }
    static {
        const T = ['boolean', ...'number string bigint symbol'.split(' ')];
        const P = ['bln', ...T.slice(1).map(t => t.slice(0, 3))];
        for (let [t, p] of T.map((t,i)=>[t,P[i]])) {
            Object.defineProperty(this.prototype, p, {
                get() {return t===typeof this.#v}
            });
        }
    }
    get und() {return undefined===this.#v}
    get nul() {return null===this.#v}
    get nan() {return Number.isNaN(this.#v)}
    get nun() {return this.und || this.nul || this.nan}
    get int() {return int}
    get inf() {return [Infinity, -Infinity].includes(this.#v)}
}

export class IsT extends CbT {
    constructor(v) {super(v, () => false);}
}
export class TryT extends CbT {
    constructor(v) {
        super(v, ({path, value, args}) => {
            console.error({path, value, args});
            throw new TryTypeError(path);
        });
    }
}

export const cbt = (v, onFalse) => new CbT(v, onFalse);
export const ist = v => new IsT(v);
export const tryt = v => new TryT(v);
