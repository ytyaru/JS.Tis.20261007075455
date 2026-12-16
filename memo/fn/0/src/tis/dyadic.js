export class Dyadic {// 二進有理数
    #o;
    constructor(fbit=1, v=0) {
        if (!Number.isInteger(fbit) || fbit < 1 || fbit > 53) {throw new RangeError("fbit must be an integer from 1 to 53");}
        const scale = 2 ** fbit;
        const limit = Number.MAX_SAFE_INTEGER / scale;
        const timit = Math.trunc(limit);
        this.#o = {
            v:0,
            min: -limit,
            max:  limit,
            range: Object.freeze([-limit, limit]),
            int:Object.freeze({
                bit: 53 - fbit,
                min: -timit,
                max:  timit,
                range: Object.freeze([-timit, timit]),
            }),
            flt:Object.freeze({
                bit: fbit,
                scale,
                step: 2 ** -fbit,
            }),
        }
        this.v = v;
    }
    get flt() {return this.#o.flt}
    get int() {return this.#o.int}
    get range() {return this.#o.range}
    get min() {return this.#o.min}
    get max() {return this.#o.max}
    get v() {return this.#o.v;}
    set v(x) {
        if (!Number.isFinite(x)) {throw new TypeError("x must be a finite number");}
        const scaled = x * this.#o.flt.scale;
        if (!Number.isSafeInteger(scaled)) {throw new RangeError("Value is out of safe range or not aligned to fbit precision");}
        const reconstructed = scaled / this.#o.flt.scale;
        if (reconstructed !== x) {throw new RangeError("Value has precision loss or does not align with fbit unit");}
        this.#o.v = reconstructed;
    }
}
// 使用例: fbit = 1（0.5 単位）
const d = new Dyadic(1);
d.v = 1.5;   // OK (1.5 * 2 = 3)
d.v = -0.5;  // OK (-0.5 * 2 = -1)
// d.v = 0.1; // RangeError（0.5 単位に合致しない）

