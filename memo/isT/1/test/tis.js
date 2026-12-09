import { expect, test, describe } from 'bun:test';
import {
    CbTypeError,
    TryTypeError,
    tcb,
    tis,
    tow,
} from '../src/tis.js';

describe('tcb / tis / tow', () => {
    test('tcb に非関数を渡すと CbTypeError を投げる', () => {
        expect(() => tcb()).toThrow(CbTypeError);
        expect(() => tcb(123)).toThrow(CbTypeError);
    });

    test('tcb のカスタムコールバックが失敗時の情報を正しく受け取る', () => {
        let captured = null;
        const custom = tcb((info) => {
            captured = info;
            return 'CUSTOM_FALSE';
        });

        expect(custom.int.r(10, 1, 20)).toBe(true);
        expect(captured).toBeNull();

        expect(custom.int.r(10, 1, 5)).toBe('CUSTOM_FALSE');
        expect(captured).toEqual({
            path: 'int.r',
            value: 10,
            args: new Array(1, 5),
        });
    });

    describe('基本プリミティブ型 (tis / tow)', () => {
        test('bln', () => {
            expect(tis.bln(true)).toBe(true);
            expect(tis.bln(false)).toBe(true);
            expect(tis.bln(0)).toBe(false);
            expect(tow.bln(true)).toBe(true);
            expect(() => tow.bln(0)).toThrow(new TryTypeError('bln'));
        });

        test('num', () => {
            expect(tis.num(10)).toBe(true);
            expect(tis.num(NaN)).toBe(true);
            expect(tis.num('10')).toBe(false);
            expect(tow.num(10)).toBe(true);
            expect(() => tow.num('10')).toThrow(new TryTypeError('num'));
        });

        test('str', () => {
            expect(tis.str('abc')).toBe(true);
            expect(tis.str(123)).toBe(false);
            expect(tow.str('abc')).toBe(true);
            expect(() => tow.str(123)).toThrow(new TryTypeError('str'));
        });

        test('big', () => {
            expect(tis.big(10n)).toBe(true);
            expect(tis.big(10)).toBe(false);
            expect(tow.big(10n)).toBe(true);
            expect(() => tow.big(10)).toThrow(new TryTypeError('big'));
        });

        test('sym', () => {
            const sym = Symbol('test');
            expect(tis.sym(sym)).toBe(true);
            expect(tis.sym('sym')).toBe(false);
            expect(tow.sym(sym)).toBe(true);
            expect(() => tow.sym('sym')).toThrow(new TryTypeError('sym'));
        });
    });

    describe('特殊値 (und, nul, nan, nun, inf)', () => {
        test('und / nul / nan / nun / inf', () => {
            expect(tis.und(undefined)).toBe(true);
            expect(tis.und(null)).toBe(false);
            expect(() => tow.und(null)).toThrow(new TryTypeError('und'));

            expect(tis.nul(null)).toBe(true);
            expect(tis.nul(undefined)).toBe(false);
            expect(() => tow.nul(undefined)).toThrow(new TryTypeError('nul'));

            expect(tis.nan(NaN)).toBe(true);
            expect(tis.nan(10)).toBe(false);
            expect(() => tow.nan(10)).toThrow(new TryTypeError('nan'));

            expect(tis.nun(undefined)).toBe(true);
            expect(tis.nun(null)).toBe(true);
            expect(tis.nun(NaN)).toBe(true);
            expect(tis.nun(0)).toBe(false);
            expect(() => tow.nun(0)).toThrow(new TryTypeError('nun'));

            expect(tis.inf(Infinity)).toBe(true);
            expect(tis.inf(-Infinity)).toBe(true);
            expect(tis.inf(100)).toBe(false);
            expect(() => tow.inf(100)).toThrow(new TryTypeError('inf'));
        });
    });

    describe('int およびネスト構造', () => {
        test('int / pos / neg / nop / non', () => {
            expect(tis.int(10)).toBe(true);
            expect(tis.int(10.5)).toBe(false);
            expect(tow.int(10)).toBe(true);
            expect(() => tow.int(10.5)).toThrow(new TryTypeError('int'));

            expect(tis.int.pos(1)).toBe(true);
            expect(tis.int.pos(0)).toBe(false);
            expect(() => tow.int.pos(0)).toThrow(new TryTypeError('int.pos'));

            expect(tis.int.neg(-1)).toBe(true);
            expect(tis.int.neg(0)).toBe(false);

            expect(tis.int.nop(0)).toBe(true);
            expect(tis.int.nop(1)).toBe(false);

            expect(tis.int.non(0)).toBe(true);
            expect(tis.int.non(-1)).toBe(false);
        });

        test('int.r(v, min, max)', () => {
            expect(tis.int.r(10, 1, 20)).toBe(true);
            expect(tis.int.r(10, 1, 5)).toBe(false);
            expect(tow.int.r(10, 1, 20)).toBe(true);
            expect(() => tow.int.r(10, 1, 5)).toThrow(new TryTypeError('int.r'));

            // 引数不正エラー
            expect(() => tis.int.r(10, 'a', 5)).toThrow(TypeError);
            expect(() => tow.int.r(10, 10, 5)).toThrow(RangeError);
        });

        test('int.s8 / u8 / s16 / u16 / s32 / u32', () => {
            expect(tis.int.s8(127)).toBe(true);
            expect(tis.int.s8(128)).toBe(false);
            expect(tis.int.s8(-128)).toBe(true);
            expect(tis.int.s8(-129)).toBe(false);

            expect(tis.int.u8(255)).toBe(true);
            expect(tis.int.u8(256)).toBe(false);
            expect(tis.int.u8(0)).toBe(true);
            expect(tis.int.u8(-1)).toBe(false);
            expect(() => tow.int.u8(256)).toThrow(new TryTypeError('int.u8'));
        });

        test('int.uns およびネスト', () => {
            const unsafePos = Number.MAX_SAFE_INTEGER + 1;
            const unsafeNeg = Number.MIN_SAFE_INTEGER - 1;

            expect(tis.int(unsafePos)).toBe(false);
            expect(tis.int.uns(unsafePos)).toBe(true);
            expect(tis.int.uns.pos(unsafePos)).toBe(true);
            expect(tis.int.uns.neg(unsafePos)).toBe(false);
            expect(tis.int.uns.neg(unsafeNeg)).toBe(true);

            expect(tow.int.uns.pos(unsafePos)).toBe(true);
            expect(() => tow.int.uns.pos(unsafeNeg)).toThrow(new TryTypeError('int.uns.pos'));
        });
    });
});

