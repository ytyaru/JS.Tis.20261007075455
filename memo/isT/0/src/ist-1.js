class IsT {
    #v;
    constructor(v) {this.#v = v;}
    static {
        const T = ['boolean', ...'number string bigint symbol'.split(' ')];
        const P = ['bln', ...T.map(t=>t.slice(0,3))];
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
    // int(), int.pos|neg(), int.safe(), int.safe.pos|neg(), 
    get int() {return Number.isSafeInteger(this.#v)}
    get fin() {return Number.isFinite(this.#v) && (this.#v<=Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER<=this.#v)}
//    get int() {return Number.isInteger(this.#v)}
//    get fin() {return Number.isFinite(this.#v)}
    get inf() {return [Infinity, -Infinity].includes(this.#v)}
}
const int = v => Number.isSafeInteger(v);
class TryT {
    static {

    }
}
//int.r = (v, min, max) => min <= v && v <= max;
int.r = (v, min, max) => {
  if (!int(min)) {throw new TypeError(`'min' must be a safe integer.`);}
  if (!int(max)) {throw new TypeError(`'max' must be a safe integer.`);}
  if (max < min) {throw new RangeError(`'min' must be less than or equal to 'max'.`);}
  return int(v) && min <= v && v <= max;
};

//int.z = v => 0 === v; // int.z(v)
//                      // 0===v こっちのほうが短く書ける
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

int.s8 = v => int(v) && ;
int.uns = v => Number.isInteger(v);
export const ist = v => new IsT(v);

