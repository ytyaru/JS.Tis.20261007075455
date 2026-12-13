export class Int {
    static is(v) {return Number.isSafeInteger(v)}
    static try(v,n) {if(this.is(v)){throw new TypeError()}}
}
export class IntRange extends Int {
    #o;
    constructor(...rng) {
        if (2!==rng.length) {throw new ArgumentError()}
        rng.forEach((v,i)=>{if(Int.is(v)){throw new TypeError()}});
        if (rng[1] <= rng[0]) {throw new RangeError()}
        this.#o.min = rng[0];
        this.#o.max = rng[1];
    }
    get min() {return this.#o.min}
    get max() {return this.#o.max}
    triple(v) {return v < this.#min ? -1 : this.#max < v ? 1 : 0;}
    is(v) {return 0===this.triple(v)}
    try(v) {
        const t = this.triple(v);
        if (-1===t) {throw new RangeError(`min`)}
        if ( 1===t) {throw new RangeError(`max`)}
        return true;
    }
    match(v,ok,low,hi) {// ルート分岐
        [ok,low,hi].forEach(v=>{if('function'!==typeof v){throw new TypeError()}})
        const t = this.triple(v);
        return (0==t ? ok : 1===t ? hi : low)(v);
    }
}
export class IntPos extends IntRange {
    static #R = null;
    static get #r() {return (this.#R ??= new IntRange(1,Number.MAX_SAFE_INTEGER))}
    static is(v) {return this.#r.is(v)}
}
export class IntNeg extends IntRange {
    static #R = null;
    static get #r() {return (this.#R ??= new IntRange(-1,Number.MIN_SAFE_INTEGER))}
    static is(v) {return this.#r.is(v)}
}
export class IntNon extends IntRange {
    static #R = null;
    static get #r() {return (this.#R ??= new IntRange(0,Number.MAX_SAFE_INTEGER))}
    static is(v) {return this.#r.is(v)}
}
export class IntNop extends IntRange {
    static #R = null;
    static get #r() {return (this.#R ??= new IntRange(0,Number.MIN_SAFE_INTEGER))}
    static is(v) {return this.#r.is(v)}
}
export class EvenOdd extends Int {
    #o;
    constructor(isOdd=false) {
        if ('boolean'!==isOdd) {throw new TypeError()}
        this.#o={isOdd};
    }
    is(v) {return super.is(v) && ((this.#o.isOdd ? 1 : 0)===(v%2))}
}
export class Even extends Int {
    static #R = null;
    static get #r() {return (this.#R ??= new EvenOdd(false))}
    static is(v) {return this.#r.is(v)}
}
export class Odd extends Int {
    static #R = null;
    static get #r() {return (this.#R ??= new EvenOdd(true))}
    static is(v) {return this.#r.is(v)}
}
// * シングルトン化の重複コードが多すぎる。個別の型を持ったまま#プライベート定義も含めてDRYに記述できないものか。
// * IntRangeとEvenOddの組合せが記述できない（非負数かつ偶数とかどう記述したらいいの？）
