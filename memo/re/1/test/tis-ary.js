import { describe, expect, test } from 'bun:test';
import { tis } from '../src/tis.js';

const nonArrays = [
    null,
    undefined,
    true,
    false,
    0,
    1,
    Number.NaN,
    '',
    'abc',
    {},
    () => {},
    Symbol('x'),
];

const arraysByLen = {
    0: [],
    1: ['a'],
    2: ['a', 'b'],
    3: ['a', 'b', 'c'],
    4: ['a', 'b', 'c', 'd'],
};

describe('tis.ary サイズ判定と要素型判定', () => {
    test('非配列に対してサイズ判定は false を返す', () => {
        for (const v of nonArrays) {
            expect(tis.ary(v)).toBe(false);
            expect(tis.ary.emp(v)).toBe(false);
            expect(tis.ary.one(v)).toBe(false);
            expect(tis.ary.has(v)).toBe(false);
            expect(tis.ary.mul(v)).toBe(false);
            expect(tis.ary.evn(v)).toBe(false);
            expect(tis.ary.odd(v)).toBe(false);
            expect(tis.ary.has.evn(v)).toBe(false);
            expect(tis.ary.has.odd(v)).toBe(false);
            expect(tis.ary.mul.evn(v)).toBe(false);
            expect(tis.ary.mul.odd(v)).toBe(false);
        }
    });

    test('配列長ごとのサイズ判定', () => {
        expect(tis.ary.emp(arraysByLen[0])).toBe(true);
        expect(tis.ary.emp(arraysByLen[1])).toBe(false);

        expect(tis.ary.one(arraysByLen[1])).toBe(true);
        expect(tis.ary.one(arraysByLen[0])).toBe(false);
        expect(tis.ary.one(arraysByLen[2])).toBe(false);

        expect(tis.ary.has(arraysByLen[0])).toBe(false);
        expect(tis.ary.has(arraysByLen[1])).toBe(true);

        expect(tis.ary.mul(arraysByLen[1])).toBe(false);
        expect(tis.ary.mul(arraysByLen[2])).toBe(true);

        expect(tis.ary.evn(arraysByLen[0])).toBe(true);
        expect(tis.ary.evn(arraysByLen[1])).toBe(false);
        expect(tis.ary.evn(arraysByLen[2])).toBe(true);

        expect(tis.ary.odd(arraysByLen[0])).toBe(false);
        expect(tis.ary.odd(arraysByLen[1])).toBe(true);
        expect(tis.ary.odd(arraysByLen[2])).toBe(false);

        expect(tis.ary.has.evn(arraysByLen[0])).toBe(false);
        expect(tis.ary.has.evn(arraysByLen[2])).toBe(true);
        expect(tis.ary.has.evn(arraysByLen[4])).toBe(true);

        expect(tis.ary.has.odd(arraysByLen[0])).toBe(false);
        expect(tis.ary.has.odd(arraysByLen[1])).toBe(true);
        expect(tis.ary.has.odd(arraysByLen[3])).toBe(true);

        expect(tis.ary.mul.evn(arraysByLen[0])).toBe(false);
        expect(tis.ary.mul.evn(arraysByLen[2])).toBe(true);

        expect(tis.ary.mul.odd(arraysByLen[1])).toBe(false);
        expect(tis.ary.mul.odd(arraysByLen[3])).toBe(true);
    });

    test('非配列に対して要素型付きサイズ判定も false を返し例外にならない', () => {
        for (const v of nonArrays) {
            expect(tis.ary.emp.str(v)).toBe(false);
            expect(tis.ary.one.str(v)).toBe(false);
            expect(tis.ary.has.evn.str(v)).toBe(false);
        }
    });

    test('要素型付きサイズ判定（str / num）', () => {
        expect(tis.ary.emp.str([])).toBe(true);
        expect(tis.ary.emp.str(['a', 'b'])).toBe(true);
        expect(tis.ary.emp.str(['a', 1])).toBe(false);

        expect(tis.ary.one.num([10])).toBe(true);
        expect(tis.ary.one.num([10, 20])).toBe(false);
        expect(tis.ary.one.num(['10'])).toBe(false);

        expect(tis.ary.has.evn.num([1, 2])).toBe(true);
        expect(tis.ary.has.evn.num([])).toBe(false);
        expect(tis.ary.has.evn.num([1, '2'])).toBe(false);
    });
});
