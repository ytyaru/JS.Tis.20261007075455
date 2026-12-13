export class Cond {
    #o;
    constructor(fn) {
        this.#o = {fn};
    }
    get fn() {return this.#o.fn}
}

export class Int {
    static is(v) {return Number.isSafeInteger(v)}
    static try(v,n) {if(this.is(v)){throw new TypeError()}}
//    static triple(v) {return v < 0 ? -1 : 0 < v ? 1 : 0;}
}
export class IntPos extends Int {
    static is(v) {return super.is(v) && 0<v}
}
export class IntNeg extends Int  {
    static is(v) {return super.is(v) && v<0}
}
export class IntNon extends Int {
    static is(v) {return super.is(v) && 0<=v}
}
export class IntNop extends Int  {
    static is(v) {return super.is(v) && v<=0}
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

