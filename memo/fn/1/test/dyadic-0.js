import { describe, expect, test } from "bun:test";
import { Dyadic } from "../src/tis/dyadic.js";

describe("Dyadic", () => {
    test("initializes properties and aligned values", () => {
        const d = new Dyadic(2, 1.25);
        expect(d.v).toBe(1.25);
        expect(d.flt.bit).toBe(2);
        expect(d.flt.scale).toBe(4);
        expect(d.flt.step).toBe(0.25);
        expect(d.int.bit).toBe(51);
        expect(d.mode).toEqual({ stepOut: "throw", rangeOut: "throw" });
    });

    test("throws on invalid fbit or unknown modes", () => {
        expect(() => new Dyadic(0)).toThrow(RangeError);
        expect(() => new Dyadic(54)).toThrow(RangeError);
        expect(() => new Dyadic(1.5)).toThrow(RangeError);
        expect(() => new Dyadic(1, 0, { stepOut: "invalid" })).toThrow(TypeError);
        expect(() => new Dyadic(1, 0, { rangeOut: "invalid" })).toThrow(TypeError);
    });

    test("throws on non-finite values", () => {
        const d = new Dyadic(2, 0);
        expect(() => { d.v = Number.NaN; }).toThrow(TypeError);
        expect(() => { d.v = Number.POSITIVE_INFINITY; }).toThrow(TypeError);
        expect(() => { d.v = Number.NEGATIVE_INFINITY; }).toThrow(TypeError);
    });

    test("stepOut rounding modes (fbit = 2, step = 0.25)", () => {
        const setWith = (stepOut, x) => {
            const d = new Dyadic(2, 0, { stepOut });
            d.v = x;
            return d.v;
        };

        // trunc
        expect(setWith("trunc", 1.3)).toBe(1.25);
        expect(setWith("trunc", -1.3)).toBe(-1.25);

        // floor
        expect(setWith("floor", 1.3)).toBe(1.25);
        expect(setWith("floor", -1.3)).toBe(-1.5);

        // ceil
        expect(setWith("ceil", 1.3)).toBe(1.5);
        expect(setWith("ceil", -1.3)).toBe(-1.25);

        // halfUp (scaled = 1.5 -> 2 -> 0.5; scaled = 2.5 -> 3 -> 0.75)
        expect(setWith("halfUp", 0.375)).toBe(0.5);
        expect(setWith("halfUp", 0.625)).toBe(0.75);

        // halfEven (scaled = 1.5 -> floor=1(odd)->2; scaled = 2.5 -> floor=2(even)->2)
        expect(setWith("halfEven", 0.375)).toBe(0.5);
        expect(setWith("halfEven", 0.625)).toBe(0.5);

        // halfOdd (scaled = 1.5 -> floor=1(odd)->1; scaled = 2.5 -> floor=2(even)->3)
        expect(setWith("halfOdd", 0.375)).toBe(0.25);
        expect(setWith("halfOdd", 0.625)).toBe(0.75);
    });

    test("stepOut throw, warn, and ignore", () => {
        expect(() => {
            const d = new Dyadic(2, 0, { stepOut: "throw" });
            d.v = 0.1;
        }).toThrow(RangeError);

        const warned = new Dyadic(2, 0.5, { stepOut: "warn" });
        warned.v = 0.1;
        expect(warned.v).toBe(0.5);

        const ignored = new Dyadic(2, 0.75, { stepOut: "ignore" });
        ignored.v = 0.1;
        expect(ignored.v).toBe(0.75);
    });

    test("rangeOut throw, warn, ignore, and overflow", () => {
        const tooLarge = Number.MAX_SAFE_INTEGER + 10;

        expect(() => {
            const d = new Dyadic(1, 0, { rangeOut: "throw" });
            d.v = tooLarge;
        }).toThrow(RangeError);

        const warned = new Dyadic(1, 1.5, { rangeOut: "warn" });
        warned.v = tooLarge;
        expect(warned.v).toBe(1.5);

        const ignored = new Dyadic(1, 2.5, { rangeOut: "ignore" });
        ignored.v = tooLarge;
        expect(ignored.v).toBe(2.5);

        const wrapped = new Dyadic(1, 0, { rangeOut: "overflow" });
        wrapped.v = Number.MAX_SAFE_INTEGER + 1;
        expect(wrapped.v).toBe(-Number.MAX_SAFE_INTEGER / 2);
    });
});

