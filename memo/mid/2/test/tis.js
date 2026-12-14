// math.test.js
import { expect, test, describe } from "bun:test";
import { tis } from "../src/tis.js";
//import { assertThrow } from "./assert-throw.js";
/*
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
*/
describe(`tis`, () => {
    describe(`()`, () => {
        describe(`Boolean`, () => {
            describe(`true`, () => {
                test.each([true, false].map(x=>[x]))('%p',v=>expect(tis(Boolean, v)).toBe(true));
            });
            describe(`false`, () => {
                test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis(Boolean, v)).toBe(false));
            });
        });
        describe(`Map`, () => {
            describe(`true`, () => {
                test.each([new Map(), new Map([['k','v']])].map(x=>[x]))('%p',v=>expect(tis(Map, v)).toBe(true));
            });
            describe(`false`, () => {
                test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis(Map, v)).toBe(false));
            });
        });
    });
    describe(`has API`, () => {
        test.each('und nul nan nun bln num str big sym fn obj'.split(' ').map(x=>[x]))('%p', n=>{
            expect(tis[n]).toBeFunction();
        });
    });
    describe(`bln`, () => {
        describe(`true`, () => {
            test.each([true, false].map(x=>[x]))('%p',v=>expect(tis.bln(v)).toBe(true));
        });
        describe(`false`, () => {
            test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.bln(v)).toBe(false));
        });
    });
    describe(`not`, () => {
        describe(`bln`, () => {
            describe(`true`, () => {
                test.each([undefined,null,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.not.bln(v)).toBe(true));
            });
            describe(`false`, () => {
                test.each([true, false].map(x=>[x]))('%p',v=>expect(tis.not.bln(v)).toBe(false));
            });
        });
    });
    describe(`nullable`, () => {
        describe(`true`, () => {
            test.each([null,true,false].map(x=>[x]))('%p',v=>expect(tis.nul.bln(v)).toBe(true));
        });
        describe(`false`, () => {
            test.each([undefined,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.nul.bln(v)).toBe(false));
        });
    });
});

