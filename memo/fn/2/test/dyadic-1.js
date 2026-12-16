import { describe, expect, test } from "bun:test";
import { Dyadic } from "../src/tis/dyadic.js";

describe("Dyadic", () => {
    test("initializes properties and aligned values", () => {
        const d = new Dyadic(2, 1.5);
        expect(d.v).toBe(1.5);
        expect(d.flt.bit).toBe(2);
        expect(d.flt.scale).toBe(4);
        expect(d.flt.step).toBe(0.25);
        expect(d.mode).toEqual({ stepOut: "throw", rangeOut: "throw" });
    });

    test("throws on invalid fbit or unknown stepOut mode", () => {
        expect(() => new Dyadic(0)).toThrow(RangeError);
        expect(() => new Dyadic(54)).toThrow(RangeError);
        expect(() => new Dyadic(1.5)).toThrow(RangeError);
        expect(() => new Dyadic(1, 0, { stepOut: "invalid" })).toThrow(TypeError);
    });

    test("throws on non-finite values", () => {
        const d = new Dyadic(2);
        expect(() => { d.v = Number.NaN; }).toThrow(TypeError);
        expect(() => { d.v = Number.POSITIVE_INFINITY; }).toThrow(TypeError);
        expect(() => { d.v = Number.NEGATIVE_INFINITY; }).toThrow(TypeError);
    });

    test("stepOut rounding modes (fbit = 2, step = 0.25)", () => {
        const cases = [
            ["trunc", 1.375, 1.25],
            ["trunc", -1.375, -1.25],
            ["floor", 1.375, 1.25],
            ["floor", -1.375, -1.5],
            ["ceil", 1.375, 1.5],
            ["ceil", -1.375, -1.25],
            ["halfUp", 1.375, 1.5],
            ["halfEven", 1.125, 1.0],
            ["halfEven", 1.375, 1.5],
            ["halfOdd", 1.125, 1.25],
            ["halfOdd", 1.375, 1.5],
        ];

        for (const [stepOut, input, expected] of cases) {
            const d = new Dyadic(2, 0, { stepOut });
            d.v = input;
            expect(d.v).toBe(expected);
        }
    });

    test("stepOut throw, warn, and ignore", () => {
        const thrown = new Dyadic(2, 0.5, { stepOut: "throw" });
        expect(() => { thrown.v = 0.6; }).toThrow(RangeError);
        expect(thrown.v).toBe(0.5);

        const warned = new Dyadic(2, 0.5, { stepOut: "warn" });
        warned.v = 0.6;
        expect(warned.v).toBe(0.5);

        const ignored = new Dyadic(2, 0.5, { stepOut: "ignore" });
        ignored.v = 0.6;
        expect(ignored.v).toBe(0.5);
    });

    test("rangeOut always throws on out-of-range values", () => {
        const d = new Dyadic(1, 0);
        expect(() => { d.v = Number.MAX_SAFE_INTEGER + 1; }).toThrow(RangeError);
        expect(() => { d.v = -Number.MAX_SAFE_INTEGER - 1; }).toThrow(RangeError);
        expect(d.v).toBe(0);
    });

    test("rounded values stay within safe range and align to step", () => {
        const cases = [
            [1, "ceil", Number.MAX_SAFE_INTEGER / 2],
            [1, "floor", -Number.MAX_SAFE_INTEGER / 2],
            [2, "halfEven", 1.125],
            [2, "halfOdd", 1.375],
        ];

        for (const [fbit, stepOut, input] of cases) {
            const d = new Dyadic(fbit, 0, { stepOut });
            d.v = input;

            const steps = d.v / d.flt.step;
            expect(Number.isSafeInteger(steps)).toBe(true);
            expect(Number.isInteger(steps)).toBe(true);
            expect(d.v).toBeGreaterThanOrEqual(d.min);
            expect(d.v).toBeLessThanOrEqual(d.max);
        }
    });
});
