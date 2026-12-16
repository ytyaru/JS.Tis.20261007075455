class Dyadic {// 二進有理数
    static #validBit(fbit) {
        if (!Number.isInteger(fbit) || fbit < 1 || fbit > 53) {throw new RangeError("fbit must be an integer from 1 to 53");}
        return fbit;
    }
    static #valid(fbit, v, validedFbit=false) {
        if (!validedFbit) Dyadic.#validBit(fbit);
        if (!Number.isFinite(x)) {return new TypeError("x must be a finite number");}
        const scale = 2 ** fbit;
        const scaled = x * scale;
        if (!Number.isSafeInteger(scaled)) {return new RangeError("Value is out of safe range or not aligned to fbit precision");}
        const reconstructed = scaled / scale;
        if (reconstructed !== x) {return new RangeError("Value has precision loss or does not align with fbit unit");}
        return true;
    }
    static is(fbit, v) {return this.#valid(fbit,v)===true}
    static try(fbit, v) {
        const r = this.#valid(fbit,v);
        if (r instanceof Error) {throw r} else {return r}
    }
    #o;
    constructor(fbit=1, v=0) {
//        if (!Number.isInteger(fbit) || fbit < 1 || fbit > 53) {throw new RangeError("fbit must be an integer from 1 to 53");}
        Dyadic.#validBit(fbit);
        const scale = 2 ** fbit;
        const limit = Number.MAX_SAFE_INTEGER / scale;
        const timit = Math.trunc(limit);
        this.#o = {
            v:0,
            range: Object.freeze([-limit, limit]),
            int:Object.freeze({
                bit: 53 - fbit,
                range: Object.freeze([-timit, timit]),
            }),
            flt:Object.freeze({
                bit: fbit,
                step: 2 ** -fbit,
                scale,
            }),
        }
        this.v = v;
    }
    get flt() {return this.#o.flt}
    get int() {return this.#o.int}
    get range() {return this.#o.range} //整数の許容範囲が全体の許容範囲になるはず
//    get fbit() {return this.#o.fbit;}
//    get ibit() {return this.#o.ibit;}
//    get step() {return 2 ** -this.#o.fbit;} // 少数の最小単位（刻み幅）
//    get units() {return this.#o.scale;} // 1あたりの小数単位数（2^fbit）
//    get intRange() {return [Math.trunc(this.#o.minVal), Math.trunc(this.#o.maxVal)];} // 整数の許容範囲
//    get range() {return [this.#o.minVal, this.#o.maxVal];} // 全体の許容範囲
//    get range() {return [Math.trunc(-this.#o.limit), Math.trunc(this.#o.limit)]} //整数の許容範囲が全体の許容範囲になるはず
    get v() {return this.#o.v;}
    set v(x) {
        Dyadic.try(this.#o.flt.bit, x, true);
        this.#o.v = reconstructed;
        /*
        if (!Number.isFinite(x)) {throw new TypeError("x must be a finite number");}
        const scaled = x * this.#o.flt.scale;
        if (!Number.isSafeInteger(scaled)) {throw new RangeError("Value is out of safe range or not aligned to fbit precision");}
        const reconstructed = scaled / this.#o.flt.scale;
        if (reconstructed !== x) {throw new RangeError("Value has precision loss or does not align with fbit unit");}
        this.#o.v = reconstructed;
        */
    }
}
// 使用例: fbit = 1（0.5 単位）
const d = new Dyadic(1);
d.v = 1.5;   // OK (1.5 * 2 = 3)
d.v = -0.5;  // OK (-0.5 * 2 = -1)
// d.v = 0.1; // RangeError（0.5 単位に合致しない）

