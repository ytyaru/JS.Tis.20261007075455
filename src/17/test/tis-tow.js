import { expect, test, describe } from 'bun:test';
import {
    tis,
    TisArgError,
    TisArgTypeError,
    TisArgRangeError,
} from '../src/tis.js';
import { tcb, tow, TcbTypeError, TowTypeError } from '../src/tow.js';

class BaseEs6 {}
class SubEs6 extends BaseEs6 {}
class OtherEs6 {}

function BaseEs5() {}
function SubEs5() {}
Object.setPrototypeOf(SubEs5.prototype, BaseEs5.prototype);
Object.setPrototypeOf(SubEs5, BaseEs5);

const syncFn = function () {};
const arrowFn = () => {};
const asyncFn = async function () {};
const genFn = function* () { yield 1; };
const asyncGenFn = async function* () { yield 1; };
const boundFn = syncFn.bind(null);
const boundNativeFn = Math.max.bind(null);

describe('例外・tcb・tow・基本型判定', () => {
    test('独自例外の継承階層', () => {
        expect(new TisArgTypeError() instanceof TisArgError).toBe(true);
        expect(new TisArgTypeError() instanceof TypeError).toBe(true);
        expect(new TisArgRangeError() instanceof TisArgError).toBe(true);
        expect(new TisArgRangeError() instanceof TypeError).toBe(true);
        expect(new TcbTypeError() instanceof TypeError).toBe(true);
        expect(new TowTypeError() instanceof TypeError).toBe(true);
    });

    test('tcb / tow 動作', () => {
        expect(() => tcb()).toThrow(TcbTypeError);
        let received = null;
        const custom = tcb((info) => { received = info; return 'NG'; });
        expect(custom.int.r(20, 1, 10)).toBe('NG');
        expect(received).toEqual({ path: 'int.r', value: 20, args: new Array(1, 10) });

        expect(tow.int.pos(10)).toBe(true);
        expect(() => tow.int.pos(-1)).toThrow(new TowTypeError('int.pos'));
        expect(() => tow.cls.es6.is(BaseEs6, 123)).toThrow(TisArgTypeError);
        expect(() => tow.int.r(5, 10, 1)).toThrow(TisArgRangeError);
    });

    test('欠損値・プリミティブ・オブジェクト', () => {
        expect(tis.und(undefined)).toBe(true);
        expect(tis.nul(null)).toBe(true);
        expect(tis.nan(NaN)).toBe(true);
        expect(tis.nun(undefined) && tis.nun(null) && tis.nun(NaN)).toBe(true);
        expect(tis.nun(0)).toBe(false);

        expect(tis.bln(true) && tis.bln(false)).toBe(true);
        expect(tis.big(10n)).toBe(true);
        expect(tis.str('abc')).toBe(true);
        expect(tis.sym(Symbol())).toBe(true);

        const plain = { a: 1 };
        const nullProto = Object.create(null);
        const arr = new Array(1, 2);
        expect(tis.ref(plain) && tis.ref(syncFn)).toBe(true);
        expect(tis.obj(plain) && tis.obj(nullProto) && tis.obj(arr)).toBe(true);
        expect(tis.obj(null)).toBe(false);
        expect(tis.ary(arr)).toBe(true);
        expect(tis.pob(plain) && !tis.pob(nullProto)).toBe(true);
        expect(tis.nob(nullProto) && !tis.nob(plain)).toBe(true);
        expect(tis.run(syncFn) && tis.run(BaseEs6)).toBe(true);
    });
});


describe('数値系統・関数判定', () => {
    const unsafeInt = Number.MAX_SAFE_INTEGER + 1;

    test('inf / num / fin', () => {
        expect(tis.inf(Infinity) && tis.inf(-Infinity)).toBe(true);
        expect(tis.inf.pos(Infinity) && !tis.inf.pos(-Infinity)).toBe(true);
        expect(tis.inf.neg(-Infinity) && !tis.inf.neg(Infinity)).toBe(true);

        expect(tis.num(10) && tis.num(1.5) && tis.num(Infinity) && tis.num(NaN)).toBe(true);
        expect(tis.num.r(10, 0, Infinity)).toBe(true);
        expect(tis.num.r(NaN, 0, 100)).toBe(false);
        expect(() => tis.num.r(5, NaN, 10)).toThrow(TisArgTypeError);

        expect(tis.fin(10) && tis.fin(1.5) && tis.fin(unsafeInt)).toBe(true);
        expect(tis.fin(Infinity) || tis.fin(NaN)).toBe(false);
        expect(tis.fin.r(1.5, 1.0, 2.0)).toBe(true);
        expect(() => tis.fin.r(1, 0, Infinity)).toThrow(TisArgTypeError);
    });

    test('int / p2 / s8〜u32 / int.uns', () => {
        expect(tis.int(10) && !tis.int(1.5) && !tis.int(unsafeInt)).toBe(true);
        expect(tis.int.pos(1) && tis.int.neg(-1) && tis.int.nop(0) && tis.int.non(0)).toBe(true);
        expect(tis.int.r(5, 1, 10) && !tis.int.r(11, 1, 10)).toBe(true);

        expect(tis.int.s8(-128) && tis.int.s8(127) && !tis.int.s8(128)).toBe(true);
        expect(tis.int.u8(0) && tis.int.u8(255) && !tis.int.u8(256)).toBe(true);
        expect(tis.int.s16(32767) && tis.int.u16(65535)).toBe(true);
        expect(tis.int.s32(2147483647) && tis.int.u32(4294967295)).toBe(true);

        expect(tis.int.uns(unsafeInt) && tis.int.uns.pos(unsafeInt)).toBe(true);
        expect(tis.int.uns(-unsafeInt) && tis.int.uns.neg(-unsafeInt)).toBe(true);
        expect(tis.int.uns.r(unsafeInt, 0, unsafeInt + 10)).toBe(true);
    });

    test('fn 系 (s / a / g / ag / nat / b / nb)', () => {
        expect(tis.fn(syncFn) && tis.fn(arrowFn) && !tis.fn(BaseEs6)).toBe(true);
        expect(tis.fn.s(syncFn) && !tis.fn.s(asyncFn)).toBe(true);
        expect(tis.fn.a(asyncFn) && !tis.fn.a(syncFn)).toBe(true);
        expect(tis.fn.g(genFn) && !tis.fn.g(syncFn)).toBe(true);
        expect(tis.fn.ag(asyncGenFn) && !tis.fn.ag(genFn)).toBe(true);

        expect(tis.fn.nat(Math.max) && tis.fn.nat(boundFn) && !tis.fn.nat(syncFn)).toBe(true);
        expect(tis.fn.nat.b(boundFn) && tis.fn.nat.b(boundNativeFn) && !tis.fn.nat.b(Math.max)).toBe(true);
        expect(tis.fn.nat.nb(Math.max) && !tis.fn.nat.nb(boundFn)).toBe(true);
    });
});


describe('cls / ins 各12パターン網羅', () => {
    class SubMap extends Map {}
    const baseEs6Inst = new BaseEs6();
    const subEs6Inst = new SubEs6();
    const baseEs5Inst = new BaseEs5();
    const subEs5Inst = new SubEs5();
    const mapInst = new Map();

    test('cls 12パターン + 引数ガード', () => {
        expect(tis.cls(BaseEs6) && tis.cls(BaseEs5) && tis.cls(Map)).toBe(true);
        expect(tis.cls.es6(BaseEs6) && !tis.cls.es6(BaseEs5)).toBe(true);
        expect(tis.cls.es5(BaseEs5) && !tis.cls.es5(BaseEs6)).toBe(true);
        expect(tis.cls.nat(Map) && !tis.cls.nat(BaseEs6)).toBe(true);

        expect(tis.cls.is(BaseEs6, BaseEs6) && !tis.cls.is(SubEs6, BaseEs6)).toBe(true);
        expect(tis.cls.es6.is(BaseEs6, BaseEs6) && !tis.cls.es6.is(BaseEs5, BaseEs5)).toBe(true);
        expect(tis.cls.es5.is(BaseEs5, BaseEs5) && !tis.cls.es5.is(BaseEs6, BaseEs6)).toBe(true);
        expect(tis.cls.nat.is(Map, Map) && !tis.cls.nat.is(BaseEs6, BaseEs6)).toBe(true);

        expect(tis.cls.of(SubEs6, BaseEs6) && !tis.cls.of(BaseEs6, BaseEs6)).toBe(true);
        expect(tis.cls.es6.of(SubEs6, BaseEs6) && !tis.cls.es6.of(OtherEs6, BaseEs6)).toBe(true);
        expect(tis.cls.es5.of(SubEs5, BaseEs5) && !tis.cls.es5.of(BaseEs6, BaseEs5)).toBe(true);
        expect(tis.cls.nat.of(SubMap, Map)).toBe(false);

        expect(() => tis.cls.is(BaseEs6, undefined)).toThrow(TisArgTypeError);
        expect(() => tis.cls.of(SubEs6, 123)).toThrow(TisArgTypeError);
    });

    test('ins 12パターン + 引数ガード', () => {
        expect(tis.ins(baseEs6Inst) && tis.ins(baseEs5Inst) && tis.ins(mapInst)).toBe(true);
        expect(tis.ins({}) || tis.ins(new Array()) || tis.ins(Object.create(null))).toBe(false);
        expect(tis.ins.es6(baseEs6Inst) && !tis.ins.es6(baseEs5Inst)).toBe(true);
        expect(tis.ins.es5(baseEs5Inst) && !tis.ins.es5(baseEs6Inst)).toBe(true);
        expect(tis.ins.nat(mapInst) && !tis.ins.nat(baseEs6Inst)).toBe(true);

        expect(tis.ins.is(baseEs6Inst, BaseEs6) && !tis.ins.is(subEs6Inst, BaseEs6)).toBe(true);
        expect(tis.ins.es6.is(baseEs6Inst, BaseEs6) && !tis.ins.es6.is(baseEs5Inst, BaseEs5)).toBe(true);
        expect(tis.ins.es5.is(baseEs5Inst, BaseEs5) && !tis.ins.es5.is(baseEs6Inst, BaseEs6)).toBe(true);
        expect(tis.ins.nat.is(mapInst, Map) && !tis.ins.nat.is(baseEs6Inst, BaseEs6)).toBe(true);

        expect(tis.ins.of(baseEs6Inst, BaseEs6) && tis.ins.of(subEs6Inst, BaseEs6)).toBe(true);
        expect(tis.ins.es6.of(subEs6Inst, BaseEs6) && !tis.ins.es6.of(subEs5Inst, BaseEs5)).toBe(true);
        expect(tis.ins.es5.of(subEs5Inst, BaseEs5) && !tis.ins.es5.of(subEs6Inst, BaseEs6)).toBe(true);
        expect(tis.ins.nat.of(mapInst, Map) && !tis.ins.nat.of(baseEs6Inst, BaseEs6)).toBe(true);

        expect(() => tis.ins.is(baseEs6Inst, undefined)).toThrow(TisArgTypeError);
        expect(() => tis.ins.of(subEs6Inst, syncFn)).toThrow(TisArgTypeError);
    });
});

