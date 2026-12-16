const eo3 = (d) => (d < 0.5 ? -1 : 0.5 < d ? 1 : 0);
const eo = (f, o) => {
    const m = f % 2;
    const hit = o ? Math.abs(m) === 1 : m === 0;
    return hit ? 0 : 1;
};
const half = (scaled, isOdd = false) => {
    const floor = Math.floor(scaled);
    const t = eo3(scaled - floor);
    const add = t !== 0 ? (t === 1 ? 1 : 0) : eo(floor, isOdd);
    return floor + add;
};

const stepHandlers = new Map([
    ...["trunc", "floor", "ceil"].map((n) => [n, ({ scaled, scale }) => Math[n](scaled) / scale]),
    ["halfUp", ({ scaled, scale }) => Math.round(scaled) / scale],
    ...["Even", "Odd"].map((n) => [`half${n}`, ({ scaled, scale }) => half(scaled, "Odd" === n) / scale]),
    ["throw", ({ x }) => { throw new RangeError(`Value ${x} is not aligned to step unit`); }],
    ["warn", ({ x, v }) => {
        console.warn(`Value ${x} is not aligned to step unit; keeping current value.`);
        return v;
    }],
    ["ignore", ({ v }) => v],
]);

export class Dyadic { // 二進有理数
    #o;

    constructor(fbit = 1, v = 0, options = {}) {
        if (!Number.isInteger(fbit) || fbit < 1 || fbit > 53) {
            throw new RangeError("fbit must be an integer from 1 to 53");
        }

        const stepOut = options.stepOut ?? "throw";
        if (!stepHandlers.has(stepOut)) {
            throw new TypeError(`Unknown stepOut mode: ${stepOut}`);
        }

        const scale = 2 ** fbit;
        const limit = Number.MAX_SAFE_INTEGER / scale;
        const timit = Math.trunc(limit);

        this.#o = {
            v: 0,
            mode: Object.freeze({ stepOut, rangeOut: "throw" }),
            min: -limit,
            max: limit,
            range: Object.freeze([-limit, limit]),
            int: Object.freeze({
                bit: 53 - fbit,
                min: -timit,
                max: timit,
                range: Object.freeze([-timit, timit]),
            }),
            flt: Object.freeze({
                bit: fbit,
                scale,
                step: 2 ** -fbit,
            }),
        };

        this.v = v;
    }

    get mode() { return this.#o.mode; }
    get flt() { return this.#o.flt; }
    get int() { return this.#o.int; }
    get range() { return this.#o.range; }
    get min() { return this.#o.min; }
    get max() { return this.#o.max; }
    get v() { return this.#o.v; }

    set v(x) {
        if (!Number.isFinite(x)) {
            throw new TypeError("x must be a finite number");
        }

        const { min, max, flt: { scale }, mode: { stepOut } } = this.#o;
        if (x < min || max < x) {
            throw new RangeError(`Value ${x} is out of safe range`);
        }

        const scaled = x * scale;
        const isAligned = Number.isSafeInteger(scaled) && scaled / scale === x;

        this.#o.v = isAligned
            ? x
            : stepHandlers.get(stepOut)({ x, scaled, scale, v: this.#o.v });
    }
}
