// math.test.js
import { expect, test, describe } from "bun:test";
//import { ist } from "../src/ist.js";
//import { assertThrow } from "./assert-throw.js";

import {
//  CbTypeError,
  CbTypeError,
  IsTypeError,
  TryTypeError,
//  CheckT,
  CbT,
  IsT,
  TryT,
  cbt,
  ist,
  tryt,
} from '../src/ist.js';


class C {
    static sm() {}
    static *sgm(){yield 0}
    static async sam() {}
    static async *sagm() {yield 0}
    m() {}
    *gm(){yield 0}
    async am() {}
    async *agm() {yield 0}
}
class D extends C {}
const MyEs5Cls = function(){};
describe(`ist`, () => {
    describe(`bln`, () => {
        describe(`true`, () => {
            test.each([true, false].map(x=>[x]))('%p',v=>expect(ist(v).bln).toBe(true));
        });
        describe(`false`, () => {
            test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(ist(v).bln).toBe(false));
        });
    });
    /*
    describe(`Map`, () => {
        describe(`true`, () => {
            test.each([new Map(), new Map([['k','v']])].map(x=>[x]))('%p',v=>expect(tis(Map, v)).toBe(true));
        });
        describe(`false`, () => {
            test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis(Map, v)).toBe(false));
        });
    });
    */
});

describe('CbT / IsT / TryT', () => {
  test('抽象クラス CbT の直接インスタンス化は CbTypeError を投げる', () => {
    expect(() => new CbT(10)).toThrow(new CbTypeError('Callback must be a function.'));
//    expect(() => new CbT(10)).toThrow(CbTypeError);
//    expect(() => new CbT(10)).toThrow(
//      'Callback must be a function.'
//    );
  });

  test('instanceof の整合性が取れている', () => {
    const i = ist(10);
    const t = tryt(10);

    //expect(i instanceof CheckT).toBe(true);
    expect(i instanceof CbT).toBe(true);
    expect(i instanceof IsT).toBe(true);
    expect(i instanceof TryT).toBe(false);

    //expect(t instanceof CheckT).toBe(true);
    expect(t instanceof CbT).toBe(true);
    expect(t instanceof IsT).toBe(false);
    expect(t instanceof TryT).toBe(true);
  });

  test('基本プリミティブ型のゲッター判定 (IsT / TryT)', () => {
    // boolean
    expect(ist(true).bln).toBe(true);
    expect(ist(1).bln).toBe(false);
    expect(tryt(true).bln).toBe(true);
    expect(() => tryt(1).bln).toThrow(TryTypeError);

    // number
    expect(ist(10).num).toBe(true);
    expect(ist('10').num).toBe(false);
    expect(tryt(10).num).toBe(true);
    expect(() => tryt('10').num).toThrow(TryTypeError);

    // string
    expect(ist('abc').str).toBe(true);
    expect(ist(123).str).toBe(false);
    expect(tryt('abc').str).toBe(true);
    expect(() => tryt(123).str).toThrow(TryTypeError);

    // bigint
    expect(ist(10n).big).toBe(true);
    expect(ist(10).big).toBe(false);
    expect(tryt(10n).big).toBe(true);
    expect(() => tryt(10).big).toThrow(TryTypeError);

    // symbol
    const sym = Symbol('test');
    expect(ist(sym).sym).toBe(true);
    expect(ist('sym').sym).toBe(false);
    expect(tryt(sym).sym).toBe(true);
    expect(() => tryt(sym).num).toThrow(TryTypeError); // Symbolの文字列化でクラッシュしないこと
  });

  test('特殊値ゲッターの判定 (und, nul, nan, nun, inf)', () => {
    expect(ist(undefined).und).toBe(true);
    expect(ist(null).und).toBe(false);
    expect(() => tryt(null).und).toThrow(TryTypeError);

    expect(ist(null).nul).toBe(true);
    expect(ist(undefined).nul).toBe(false);
    expect(() => tryt(undefined).nul).toThrow(TryTypeError);

    expect(ist(NaN).nan).toBe(true);
    expect(ist(10).nan).toBe(false);
    expect(() => tryt(10).nan).toThrow(TryTypeError);

    // nun (undefined || null || NaN)
    expect(ist(undefined).nun).toBe(true);
    expect(ist(null).nun).toBe(true);
    expect(ist(NaN).nun).toBe(true);
    expect(ist(0).nun).toBe(false);
    expect(() => tryt(0).nun).toThrow(TryTypeError);

    // inf (Infinity / -Infinity)
    expect(ist(Infinity).inf).toBe(true);
    expect(ist(-Infinity).inf).toBe(true);
    expect(ist(100).inf).toBe(false);
    expect(() => tryt(100).inf).toThrow(TryTypeError);
  });

  test('int およびネストされた関数の #v 自動注入と判定', () => {
    // int()
    expect(ist(10).int()).toBe(true);
    expect(ist(10.5).int()).toBe(false);
    expect(tryt(10).int()).toBe(true);
    expect(() => tryt(10.5).int()).toThrow(TryTypeError);

    // int.r(min, max)
    expect(ist(10).int.r(1, 20)).toBe(true);
    expect(ist(10).int.r(1, 5)).toBe(false);
    expect(tryt(10).int.r(1, 20)).toBe(true);
    expect(() => tryt(10).int.r(1, 5)).toThrow(TryTypeError);

    // int.pos / neg / nop / non
    expect(ist(1).int.pos()).toBe(true);
    expect(ist(0).int.pos()).toBe(false);
    expect(ist(-1).int.neg()).toBe(true);
    expect(ist(0).int.neg()).toBe(false);
    expect(ist(0).int.nop()).toBe(true);
    expect(ist(1).int.nop()).toBe(false);
    expect(ist(0).int.non()).toBe(true);
    expect(ist(-1).int.non()).toBe(false);

    // int.s8 / u8 / s16 / u16 / s32 / u32
    expect(ist(127).int.s8()).toBe(true);
    expect(ist(128).int.s8()).toBe(false);
    expect(ist(-128).int.s8()).toBe(true);
    expect(ist(-129).int.s8()).toBe(false);

    expect(ist(255).int.u8()).toBe(true);
    expect(ist(256).int.u8()).toBe(false);
    expect(ist(0).int.u8()).toBe(true);
    expect(ist(-1).int.u8()).toBe(false);

    expect(() => tryt(256).int.u8()).toThrow(TryTypeError);

    // int.uns (safe integer を超える整数)
    const unsafeInt = Number.MAX_SAFE_INTEGER + 1;
    expect(ist(unsafeInt).int()).toBe(false);
    expect(ist(unsafeInt).int.uns()).toBe(true);
    expect(tryt(unsafeInt).int.uns()).toBe(true);
  });

  test('引数自体の不正エラー (TypeError / RangeError) は TryTypeError に変換されずそのまま投げられる', () => {
    expect(() => ist(10).int.r('a', 5)).toThrow(TypeError);
    expect(() => tryt(10).int.r(10, 5)).toThrow(RangeError);
    expect(() => tryt(10).int.p2(0)).toThrow(TypeError);
    expect(() => tryt(10).int.p2(54)).toThrow(TypeError);
  });

  test('独自例外クラスの継承関係', () => {
    const err = new TryTypeError();
    expect(err instanceof TryTypeError).toBe(true);
    //expect(err instanceof CbTypeError).toBe(true);
    expect(err instanceof CbTypeError).toBe(true);
    expect(err instanceof TypeError).toBe(true);
    expect(new IsTypeError() instanceof CbTypeError).toBe(true);
  });
});
