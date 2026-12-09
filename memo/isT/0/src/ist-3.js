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
//        int[`${sign}${bit}`] = v => int(v) && int.p2(v,bit,sign);
        int[`${sign}${bit}`] = v => int(v) && int.p2(v,bit,'s'===sign);
    }
}
int.uns = v => Number.isInteger(v);

//export class CheckTypeError extends TypeError {constructor(m='Invalid CheckT usage.') {super(m);this.name='CheckTypeError';}}
export class CheckTypeError extends TypeError {constructor(m='CheckT cannot be instantiated directly. Use IsT or TryT instead.') {super(m);this.name='CheckTypeError';}}
export class IsTypeError extends CheckTypeError {constructor(m='Invalid argument.') {super(m);this.name='IsTypeError';}}
export class TryTypeError extends CheckTypeError {constructor(m='Validation failed.') {super(m);this.name='TryTypeError';}}
export class CheckT {
    #v;
    constructor(v) {
        if (CheckT===new.target) {throw new CheckTypeError()}
        this.#v = v;
        return this.#wrap(this, new.target === TryT);
    }
    #wrap(target, throwOnFalse, path = '') {
        const evaluate = (val, nextPath) => {
            //if (val === false && throwOnFalse) {throw new TryTypeError(`Validation failed at '${nextPath}' (value: ${String(this.#v)})`);}
            if (val === false && throwOnFalse) {throw new TryTypeError(`Type mismatch at '${nextPath}'`);}

            return ((typeof val === 'function' || typeof val === 'object') && val !== null)
                ? this.#wrap(val, throwOnFalse, nextPath)
                : val;
        };
        return new Proxy(target, {
            get(obj, prop) {
                const nextPath = path ? `${path}.${String(prop)}` : String(prop);
                return evaluate(Reflect.get(obj, prop, obj), nextPath);
            },
            apply: (fn, thisArg, args) => {
//                return evaluate(Reflect.apply(fn, thisArg, [this.#v, ...args]), `${path}()`);
                return evaluate(Reflect.apply(fn, thisArg, [this.#v, ...args]), `${path}(${[this.#v, ...args].map(a => typeof a === 'string' ? `'${a}'` : String(a)).join(', ')})`);
            }
        });
    }
    static {
        const T = ['boolean', ...'number string bigint symbol'.split(' ')];
//        const P = ['bln', ...T.map(t=>t.slice(0,3))];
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
// constructor の記述すら不要（自動で親の constructor(v) が呼ばれ、new.target は TryT になる）
export class IsT extends CheckT {}
export class TryT extends CheckT {}
export const ist = v => new IsT(v);
export const tryt = v => new TryT(v);

