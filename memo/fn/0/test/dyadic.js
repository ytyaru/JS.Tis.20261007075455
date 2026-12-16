import { describe, expect, test } from "bun:test";
import {Dyadic} from '../src/tis/dyadic.js';

describe("Dyadic (fbit = 1, step = 0.5)", () => {
    test("有効な値と境界値を代入できる", () => {
        const d = new Dyadic(1);
        d.v = 1.5;
        expect(d.v).toBe(1.5);

        d.v = -0.5;
        expect(d.v).toBe(-0.5);

        const [min, max] = d.range;
        d.v = max;
        expect(d.v).toBe(max);
        d.v = min;
        expect(d.v).toBe(min);
    });

    test("範囲外で RangeError になる", () => {
        const d = new Dyadic(1);
        const [min, max] = d.range;
        expect(() => { d.v = max + d.flt.step; }).toThrow(RangeError);
        expect(() => { d.v = min - d.flt.step; }).toThrow(RangeError);
    });

    test("fbit 単位に合致しない小数で RangeError になる", () => {
        const d = new Dyadic(1);
        expect(() => { d.v = 0.25; }).toThrow(RangeError);
        expect(() => { d.v = 0.1; }).toThrow(RangeError);
        expect(() => { d.v = 1.25; }).toThrow(RangeError);
    });

    test("非有限値で TypeError になる", () => {
        const d = new Dyadic(1);
        expect(() => { d.v = Number.NaN; }).toThrow(TypeError);
        expect(() => { d.v = Number.POSITIVE_INFINITY; }).toThrow(TypeError);
    });
});
