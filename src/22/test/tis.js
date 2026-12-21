// math.test.js
import { expect, test, describe } from "bun:test";
import { tis } from "../src/tis.js";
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
describe("tis", () => {
    describe("nun", () => {
        describe('true', () => {
            test.each([undefined,null,NaN].map(x=>[x]))('%p',v=>expect(tis.nun(v)).toBe(true));
        });
        describe('false', () => {
            test.each([false,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.nun(v)).toBe(false));
        });
    });
    describe("nul", () => {
        describe('true', () => {
            test.each([null].map(x=>[x]))('%p',v=>expect(tis.nul(v)).toBe(true));
        });
        describe('false', () => {
            test.each([undefined,NaN,false,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.nul(v)).toBe(false));
        });
    });
    describe("und", () => {
        describe('true', () => {
            test.each([undefined].map(x=>[x]))('%p',v=>expect(tis.und(v)).toBe(true));
        });
        describe('false', () => {
            test.each([null,NaN,false,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.und(v)).toBe(false));
        });
    });
    describe("nan", () => {
        describe('true', () => {
            test.each([NaN].map(x=>[x]))('%p',v=>expect(tis.nan(v)).toBe(true));
        });
        describe('false', () => {
            test.each([null,undefined,false,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.nan(v)).toBe(false));
        });
    });
    describe("bln", () => {
        describe('true', () => {
            test.each([false,true].map(x=>[x]))('%p',v=>expect(tis.bln(v)).toBe(true));
        });
        describe('false', () => {
            test.each([null,undefined,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.bln(v)).toBe(false));
        });
    });
    describe("num", () => {
        describe('true', () => {
            test.each([NaN,Infinity,-Infinity,Number.EPSILON,Number.MAX_VALUE,-Number.MAX_VALUE,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,0.1,Number()].map(x=>[x]))('%p',v=>expect(tis.num(v)).toBe(true));
        });
        describe('false', () => {
            test.each([new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.num(v)).toBe(false));
        });
    });
    describe("inf", () => {
        describe('true', () => {
            test.each([Infinity,-Infinity].map(x=>[x]))('%p',v=>expect(tis.inf(v)).toBe(true));
        });
        describe('false', () => {
            test.each([NaN,0.1,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.inf(v)).toBe(false));
        });
    });
    describe("fin", () => {
        describe('true', () => {
            test.each([0.1,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number()].map(x=>[x]))('%p',v=>expect(tis.fin(v)).toBe(true));
        });
        describe('false', () => {
            test.each([NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.fin(v)).toBe(false));
        });
        describe('pos',()=>{
            describe('true', () => {
                test.each([0.1,Number.MAX_SAFE_INTEGER,Number.EPSILON].map(x=>[x]))('%p',v=>expect(tis.fin.pos(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-0.1,Number.MIN_SAFE_INTEGER,0,-1,Number(),NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.fin.pos(v)).toBe(false));
            });
        });
        describe('nop',()=>{
            describe('true', () => {
                test.each([0,-1,-0.1,Number.MIN_SAFE_INTEGER,Number()].map(x=>[x]))('%p',v=>expect(tis.fin.nop(v)).toBe(true));
            });
            describe('false', () => {
                test.each([0.1,Number.MAX_SAFE_INTEGER,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.fin.nop(v)).toBe(false));
            });
        });
        describe('neg',()=>{
            describe('true', () => {
                test.each([-0.1,-1,Number.MIN_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.fin.neg(v)).toBe(true));
            });
            describe('false', () => {
                test.each([0,0.1,Number(),Number.MAX_SAFE_INTEGER,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.fin.neg(v)).toBe(false));
            });
        });
        describe('non',()=>{
            describe('true', () => {
                test.each([0,0.1,Number.MAX_SAFE_INTEGER,Number(),Number.EPSILON].map(x=>[x]))('%p',v=>expect(tis.fin.non(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-0.1,-1,Number.MIN_SAFE_INTEGER,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.fin.non(v)).toBe(false));
            });
        });
        describe('rng',()=>{
            describe('true', () => {
                test.each([[0,0,1],[1,0,1]].map(x=>[x]))('%p',(a)=>expect(tis.fin.rng(...a)).toBe(true));
            });
            describe('false', () => {
                test.each([[-1,0,1],[2,0,1]].map(x=>[x]))('%p',(a)=>expect(tis.fin.rng(...a)).toBe(false));
            });
        });
    });
    describe("int", () => {
        describe('true', () => {
            test.each([Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number()].map(x=>[x]))('%p',v=>expect(tis.int(v)).toBe(true));
        });
        describe('false', () => {
            test.each([0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int(v)).toBe(false));
        });

        describe('pos',()=>{
            describe('true', () => {
                test.each([Number.MAX_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.pos(v)).toBe(true));
            });
            describe('false', () => {
                test.each([Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.pos(v)).toBe(false));
            });

            describe('evn',()=>{
                describe('true', () => {
                    test.each([2].map(x=>[x]))('%p',v=>expect(tis.int.pos.evn(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,Number(),1,-1,-2,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.pos.evn(v)).toBe(false));
                });
            });
            describe('odd',()=>{
                describe('true', () => {
                    test.each([1,Number.MAX_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.pos.odd(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,-1,Number(),2,-2,0.1,Number.MIN_SAFE_INTEGER,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.pos.odd(v)).toBe(false));
                });
            });

        });
        describe('nop',()=>{
            describe('true', () => {
                test.each([Number.MIN_SAFE_INTEGER,0,-1,Number()].map(x=>[x]))('%p',v=>expect(tis.int.nop(v)).toBe(true));
            });
            describe('false', () => {
                test.each([Number.MAX_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.nop(v)).toBe(false));
            });
            describe('evn',()=>{
                describe('true', () => {
                    test.each([0,-2,Number()].map(x=>[x]))('%p',v=>expect(tis.int.nop.evn(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([1,2,Number.MIN_SAFE_INTEGER,Number.MAX_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.nop.evn(v)).toBe(false));
                });
            });
            describe('odd',()=>{
                describe('true', () => {
                    test.each([-1,Number.MIN_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.nop.odd(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([1,-2,2,Number.MAX_SAFE_INTEGER,0,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.nop.odd(v)).toBe(false));
                });
            });
        });
        describe('neg',()=>{
            describe('true', () => {
                test.each([Number.MIN_SAFE_INTEGER,-1].map(x=>[x]))('%p',v=>expect(tis.int.neg(v)).toBe(true));
            });
            describe('false', () => {
                test.each([Number(),0,Number.MAX_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.neg(v)).toBe(false));
            });
            describe('evn',()=>{
                describe('true', () => {
                    test.each([-2].map(x=>[x]))('%p',v=>expect(tis.int.neg.evn(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,2,Number(),1,-1,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.neg.evn(v)).toBe(false));
                });
            });
            describe('odd',()=>{
                describe('true', () => {
                    test.each([-1,Number.MIN_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.neg.odd(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,Number(),2,-2,1,Number.MAX_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.neg.odd(v)).toBe(false));
                });
            });
        });
        describe('non',()=>{
            describe('true', () => {
                test.each([0,Number.MAX_SAFE_INTEGER,Number()].map(x=>[x]))('%p',v=>expect(tis.int.non(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1,Number.MIN_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.non(v)).toBe(false));
            });
            describe('evn',()=>{
                describe('true', () => {
                    test.each([0,2,Number()].map(x=>[x]))('%p',v=>expect(tis.int.non.evn(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([1,-1,-2,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.non.evn(v)).toBe(false));
                });
            });
            describe('odd',()=>{
                describe('true', () => {
                    test.each([1,Number.MAX_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.non.odd(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,-1,Number(),2,-2,0.1,Number.MIN_SAFE_INTEGER,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.non.odd(v)).toBe(false));
                });
            });
        });
        describe('evn',()=>{
            describe('true', () => {
                test.each([0,Number(),2,-2].map(x=>[x]))('%p',v=>expect(tis.int.evn(v)).toBe(true));
            });
            describe('false', () => {
                test.each([1,-1,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.evn(v)).toBe(false));
            });
        });
        describe('odd',()=>{
            describe('true', () => {
                test.each([1,-1,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER].map(x=>[x]))('%p',v=>expect(tis.int.odd(v)).toBe(true));
            });
            describe('false', () => {
                test.each([0,Number(),2,-2,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.odd(v)).toBe(false));
            });
        });

        describe('s8',()=>{
            describe('true', () => {
                test.each([0,-128,127].map(x=>[x]))('%p',v=>expect(tis.int.s8(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-129,128,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.s8(v)).toBe(false));
            });
        });
        describe('s16',()=>{
            describe('true', () => {
                test.each([0,-32768,32767].map(x=>[x]))('%p',v=>expect(tis.int.s16(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-32769,32768,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.s16(v)).toBe(false));
            });
        });
        describe('s32',()=>{
            describe('true', () => {
                test.each([0,-2147483648,2147483647].map(x=>[x]))('%p',v=>expect(tis.int.s32(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-2147483649,2147483648,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.s32(v)).toBe(false));
            });
        });
        describe('u8',()=>{
            describe('true', () => {
                test.each([0,255].map(x=>[x]))('%p',v=>expect(tis.int.u8(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1,256,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.u8(v)).toBe(false));
            });
        });
        describe('u16',()=>{
            describe('true', () => {
                test.each([0,65535].map(x=>[x]))('%p',v=>expect(tis.int.u16(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1,65536,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.u16(v)).toBe(false));
            });
        });
        describe('u32',()=>{
            describe('true', () => {
                test.each([0,4294967295].map(x=>[x]))('%p',v=>expect(tis.int.u32(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1,4294967296,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.int.u32(v)).toBe(false));
            });
        });
    });
    describe("big", () => {
        describe('true', () => {
            test.each([0n, BigInt(0), BigInt('0')].map(x=>[x]))('%p',v=>expect(tis.big(v)).toBe(true));
        });
        describe('false', () => {
            test.each([Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big(v)).toBe(false));
        });

        describe('pos',()=>{
            describe('true', () => {
                test.each([1n,BigInt(Number.MAX_SAFE_INTEGER+1)].map(x=>[x]))('%p',v=>expect(tis.big.pos(v)).toBe(true));
            });
            describe('false', () => {
                test.each([0n,-1n,null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.pos(v)).toBe(false));
            });
            describe('evn',()=>{
                describe('true', () => {
                    test.each([2n].map(x=>[x]))('%p',v=>expect(tis.big.pos.evn(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0n,1n,-1n,-2n,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.pos.evn(v)).toBe(false));
                });
            });
            describe('odd',()=>{
                describe('true', () => {
                    test.each([1n,BigInt(Number.MAX_SAFE_INTEGER)+2n].map(x=>[x]))('%p',v=>expect(tis.big.pos.odd(v)).toBe(true));
                });
                describe('false', () => {
                    test.each([0,-1,Number(),2,-2,0.1,Number.MIN_SAFE_INTEGER,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.pos.odd(v)).toBe(false));
                });
            });
        });
        describe('nop',()=>{
            describe('true', () => {
                test.each([0n,-1n].map(x=>[x]))('%p',v=>expect(tis.big.nop(v)).toBe(true));
            });
            describe('false', () => {
                test.each([1n,null,undefined,false,'','0',Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.nop(v)).toBe(false));
            });
        });
        describe('neg',()=>{
            describe('true', () => {
                test.each([-1n].map(x=>[x]))('%p',v=>expect(tis.big.neg(v)).toBe(true));
            });
            describe('false', () => {
                test.each([0n,1n,null,undefined,false,'','0',0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.neg(v)).toBe(false));
            });
        });
        describe('non',()=>{
            describe('true', () => {
                test.each([0n,1n].map(x=>[x]))('%p',v=>expect(tis.big.non(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1n,null,undefined,false,'','0',Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.non(v)).toBe(false));
            });
        });
        describe('s64',()=>{
            describe('true', () => {
                test.each([0n,-(2n**64n)/2n, ((2n**64n)/2n)-1n].map(x=>[x]))('%p',v=>expect(tis.big.s64(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-((2n**64n)/2n)-1n, ((2n**64n)/2n),0,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.s64(v)).toBe(false));
            });
        });
        describe('u64',()=>{
            describe('true', () => {
                test.each([0n,(2n**64n)-1n].map(x=>[x]))('%p',v=>expect(tis.big.u64(v)).toBe(true));
            });
            describe('false', () => {
                test.each([-1n, (2n**64n),0,0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,'','0',Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.big.u64(v)).toBe(false));
            });
        });
    });
    describe("str", () => {
        describe('true', () => {
            test.each(['','0',String()].map(x=>[x]))('%p',v=>expect(tis.str(v)).toBe(true));
        });
        describe('false', () => {
            test.each([new String(),Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.str(v)).toBe(false));
        });
        describe('emp', () => {
            describe('true', () => {
                test.each(['',String()].map(x=>[x]))('%p',v=>expect(tis.str.emp(v)).toBe(true));
            });
            describe('false', () => {
                test.each(['0','01',new String(),Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.str.emp(v)).toBe(false));
            });
        });
        describe('one', () => {
            describe('true', () => {
                test.each(['0'].map(x=>[x]))('%p',v=>expect(tis.str.one(v)).toBe(true));
            });
            describe('false', () => {
                test.each(['','01',String(),new String(),Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.str.one(v)).toBe(false));
            });
        });
        describe('has', () => {
            describe('true', () => {
                test.each(['0','01'].map(x=>[x]))('%p',v=>expect(tis.str.has(v)).toBe(true));
            });
            describe('false', () => {
                test.each(['',String(),new String(),Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.str.has(v)).toBe(false));
            });
        });
        describe('mul', () => {
            describe('true', () => {
                test.each(['01'].map(x=>[x]))('%p',v=>expect(tis.str.mul(v)).toBe(true));
            });
            describe('false', () => {
                test.each(['0','',String(),new String(),Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,Symbol(),{},[]].map(x=>[x]))('%p',v=>expect(tis.str.mul(v)).toBe(false));
            });
        });
    });
    describe("sym", () => {
        describe('true', () => {
            test.each([Symbol(), Symbol.for('x')].map(x=>[x]))('%p',v=>expect(tis.sym(v)).toBe(true));
        });
        describe('false', () => {
            test.each([Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,0,-1,Number(),0.1,Number.EPSILON,NaN,Infinity,-Infinity,Number.MAX_VALUE,-Number.MAX_VALUE,new Number(),null,undefined,false,0n,'',{},[]].map(x=>[x]))('%p',v=>expect(tis.sym(v)).toBe(false));
        });
    });
    // Reference
    describe("ref", () => {
        describe('true', () => {
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),Map,C,[].map,()=>{},function(){},C.sm,C.sgm,(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.ref(v)).toBe(true));
        });
        describe('false', () => {
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.ref(v)).toBe(false));
        });
    });
    describe("obj", () => {
        describe('true', () => {
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.obj(v)).toBe(true));
        });
        describe('false', () => {
            test.each([Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.obj(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.obj(v)).toBe(false));
        });
    });
    /*
    describe('Nullable',()=>{
        describe("bln", () => {
            describe('true', () => {
                test.each([null,false,true].map(x=>[x]))('%p',v=>expect(tis.nul.bln(v)).toBe(true));
            });
            describe('false', () => {
                test.each([undefined,NaN,0,'',0n,Symbol(),{},[],Map].map(x=>[x]))('%p',v=>expect(tis.nul.bln(v)).toBe(false));
            });
        });
        describe('ins.es6',()=>{
            describe('true',()=>{
                test.each([[null],[new C()], [new D()]])('%p',v=>{
                    expect(tis.nul.ins.es6(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([[new Map()], [new MyEs5Cls()], [new Boolean()], [new Number()], [new String()]])('%p',v=>{
                    expect(tis.nul.ins.es6(v)).toBe(false);
                });
                test.each([[{}],[[]],[Map],[C],[MyEs5Cls],[Boolean],[Number],[String],[()=>{}],[function(){}],[C.sm],[C.sgm],[Object.create(null)]])('%p',v=>{
                    expect(tis.nul.ins.es6(v)).toBe(false);
                });
            });
        });


        describe('ary',()=>{
            class A extends Array{}
            describe('(v)',()=>{
                describe('true',()=>{
                    test.each([[null],[],[0],[''],[0,''],new A()].map(x=>[x]))('%p',v=>{
                        expect(tis.nul.ary(v)).toBe(true);
                    });
                });
                describe('false',()=>{
                    test.each([{},Object.create(null),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})()),Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>{
                        expect(tis.nul.ary(v)).toBe(false);
                    });
                });
            });
            describe('Len',()=>{
                describe('emp',()=>{
                    describe('true',()=>{
                        test.each([[null,[]]])('%p',v=>expect(tis.nul.ary.emp(v)).toBe(true));
                    });
                    describe('false',()=>{
                        test.each([[[1],['a'],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.nul.ary.emp(v)).toBe(false));
                    });
                });
            });
            describe('Len.ItemType',()=>{
                describe('emp',()=>{
                    describe('str',()=>{
                        describe('true',()=>{
                            test.each([[null,[],['a'],['a','b']]])('%p',v=>expect(tis.nul.ary.emp.str(v)).toBe(true));
                        });
                        describe('false',()=>{
                            test.each([[[1],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.nul.ary.emp.str(v)).toBe(false));
                        });
                    });
                    describe('nul.str',()=>{
                        describe('true',()=>{
                            test.each([[null,[],[null],[null,null],[null,'a'],['a'],['a','b']]])('%p',v=>expect(tis.nul.ary.emp.nul.str(v)).toBe(true));
                        });
                        describe('false',()=>{
                            test.each([[[1],[null,1],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.nul.ary.emp.nul.str(v)).toBe(false));
                        });
                    });
                });
                describe('has',()=>{
                    describe('str',()=>{
                        describe('true',()=>{
                            test.each([[null,['a'],['a','b']]])('%p',v=>expect(tis.nul.ary.has.str(v)).toBe(true));
                        });
                        describe('false',()=>{
                            test.each([[[],[1],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.nul.ary.has.str(v)).toBe(false));
                        });
                    });
                });
            });
        });
    });
    */
    describe('ary',()=>{
        class A extends Array{}
        describe('(v)',()=>{
            describe('true',()=>{
                test.each([[],[0],[''],[0,''],new A()].map(x=>[x]))('%p',v=>{
                    expect(tis.ary(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([null,{},Object.create(null),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})()),Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>{
                    expect(tis.ary(v)).toBe(false);
                });
            });
        });
        describe('Len',()=>{
            describe('emp',()=>{
                describe('true',()=>{
                    test.each([[[]]])('%p',v=>expect(tis.ary.emp(v)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[1],['a'],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.emp(v)).toBe(false));
                });
            });
            describe('one',()=>{
                describe('true',()=>{
                    test.each([[[1],['a']]])('%p',v=>expect(tis.ary.one(v)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.one(v)).toBe(false));
                });
            });
            describe('has',()=>{
                describe('true',()=>{
                    test.each([[[1],['a'],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.has(v)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[]]])('%p',v=>expect(tis.ary.has(v)).toBe(false));
                });
            });
            describe('mul',()=>{
                describe('true',()=>{
                    test.each([[['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.mul(v)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[],[1],['a']]])('%p',v=>expect(tis.ary.mul(v)).toBe(false));
                });
            });
        });
        describe('(v,tis.int)',()=>{
            describe('true',()=>{
                test.each([[],[0],[1,2],new A()].map(x=>[x]))('%p',v=>{
                    expect(tis.ary(v,tis.int)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([[''],[0,''],null,{},Object.create(null),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})()),Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>{
                    expect(tis.ary(v,tis.int)).toBe(false);
                });
            });
        });
        describe('Len.ItemType(v,tis.int)',()=>{
            describe('emp',()=>{
                describe('true',()=>{
                    test.each([[[]]])('%p',v=>expect(tis.ary.emp(v,tis.int)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[1],['a'],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.emp(v,tis.int)).toBe(false));
                });
            });
            describe('one',()=>{
                describe('true',()=>{
                    test.each([[[1]]])('%p',v=>expect(tis.ary.one(v,tis.int)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[['a'],[],['a','b'],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.one(v,tis.int)).toBe(false));
                });
            });
            describe('has',()=>{
                describe('true',()=>{
                    test.each([[[1],[1,2]]])('%p',v=>expect(tis.ary.has(v,tis.int)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[],['a'],['a','b'],['a',1],[1,'a']]])('%p',v=>expect(tis.ary.has(v,tis.int)).toBe(false));
                });
            });
            describe('mul',()=>{
                describe('true',()=>{
                    test.each([[[1,2]]])('%p',v=>expect(tis.ary.mul(v,tis.int)).toBe(true));
                });
                describe('false',()=>{
                    test.each([[[],[1],['a'],['a','b'],['a',1],[1,'a']]])('%p',v=>expect(tis.ary.mul(v,tis.int)).toBe(false));
                });
            });
        });
        /*
        describe('Len.ItemType',()=>{
            describe('emp',()=>{
                describe('str',()=>{
                    describe('true',()=>{
                        test.each([[[],['a'],['a','b']]])('%p',v=>expect(tis.ary.emp.str(v)).toBe(true));
                    });
                    describe('false',()=>{
                        test.each([[[1],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.emp.str(v)).toBe(false));
                    });
                });
            });
            describe('has',()=>{
                describe('str',()=>{
                    describe('true',()=>{
                        test.each([[['a'],['a','b']]])('%p',v=>expect(tis.ary.has.str(v)).toBe(true));
                    });
                    describe('false',()=>{
                        test.each([[[],[1],['a',1],[1,'a'],[1,2]]])('%p',v=>expect(tis.ary.has.str(v)).toBe(false));
                    });
                });
            });
        });
        */
    });

    describe("pob", () => {
        describe('true', () => {
            test.each([{}].map(x=>[x]))('%p',v=>expect(tis.pob(v)).toBe(true));
        });
        describe('false', () => {
            test.each([[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.pob(v)).toBe(false));
            test.each([Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.pob(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.pob(v)).toBe(false));
        });
    });
    describe("nob", () => {
        describe('true', () => {
            test.each([Object.create(null)].map(x=>[x]))('%p',v=>expect(tis.nob(v)).toBe(true));
        });
        describe('false', () => {
            test.each([[],{},Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.nob(v)).toBe(false));
            test.each([Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.nob(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.nob(v)).toBe(false));
        });
    });
    describe('ins',()=>{
        describe('(v)',()=>{
            describe('true',()=>{
                test.each([new Map(), new C(), new MyEs5Cls(), new Boolean(), new Number(), new String()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([{},[],Map,C,MyEs5Cls,Boolean,Number,String,()=>{},function(){},C.sm,C.sgm,Object.create(null)].map(v=>[v]))('%p',v=>{
                    expect(tis.ins(v)).toBe(false);
                });
            });
        });
    });
    describe('ins.es6',()=>{
        const MyEs5Cls = function(){};
        describe('(v)',()=>{
            describe('true',()=>{
                test.each([new C()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es6(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([new Map(), new MyEs5Cls(), new Boolean(), new Number(), new String()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es6(v)).toBe(false);
                });
                test.each([{},[],Map,C,MyEs5Cls,Boolean,Number,String,()=>{},function(){},C.sm,C.sgm,Object.create(null)].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es6(v)).toBe(false);
                });
            });
        });
    });
    describe('ins.es5',()=>{
        const MyEs5Cls = function(){};
        describe('(v)',()=>{
            describe('true',()=>{
                test.each([new MyEs5Cls()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es5(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([new C(), new Map(), new Boolean(), new Number(), new String()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es5(v)).toBe(false);
                });
                test.each([{},[],Map,C,MyEs5Cls,Boolean,Number,String,()=>{},function(){},C.sm,C.sgm,Object.create(null)].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.es5(v)).toBe(false);
                });
            });
        });
    });
    describe('ins.nat',()=>{
        const MyEs5Cls = function(){};
        describe('(v)',()=>{
            describe('true',()=>{
                test.each([new Map(), new Boolean(), new Number(), new String()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.nat(v)).toBe(true);
                });
            });
            describe('false',()=>{
                test.each([new C(), new MyEs5Cls()].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.nat(v)).toBe(false);
                });
                test.each([{},[],Map,C,MyEs5Cls,Boolean,Number,String,()=>{},function(){},C.sm,C.sgm,Object.create(null)].map(v=>[v]))('%p',v=>{
                    expect(tis.ins.nat(v)).toBe(false);
                });
            });
        });
    });
    describe("run", () => {
        describe('true', () => {
            test.each([Map,C,[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.run(v)).toBe(true));
        });
        describe('false', () => {
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.run(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.run(v)).toBe(false));
        });
    });
    describe("cls", () => {
        describe('true', () => {
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(true));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(true));
        });
        describe('false', () => {
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(false));
            test.each([[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.cls(v)).toBe(false));
        });
    });
    describe("cls.es6", () => {
        describe('true', () => {
            test.each([C].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(true));
        });
        describe('false', () => {
            test.each([Map].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
            test.each([[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.cls.es6(v)).toBe(false));
        });
    });
    describe("cls.es5", () => {
        describe('true', () => {
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
            test.each([Map].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
            test.each([[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.cls.es5(v)).toBe(false));
        });
    });
    describe("cls.nat", () => {
        describe('true', () => {
            test.each([Map].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
            test.each([[].map,()=>{},function(){},C.sm,C.sgm].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.cls.nat(v)).toBe(false));
        });
    });
    describe("fn", () => {
        describe('true', () => {
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(true));
            test.each([[].map,()=>{},async()=>{},function(){},(function(){}).bind(null),C.sm,C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(true));
        });
        describe('false', () => {
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn(v)).toBe(false));
        });
    });
    describe("fn.s", () => {
        describe('true', () => {
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(true));
            test.each([[].map,(function(){}).bind(null),()=>{},function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(true));
        });
        describe('false', () => {
            test.each([async()=>{},C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.s(v)).toBe(false));
        });
    });
    describe("fn.g", () => {
        describe('true', () => {
            test.each([C.sgm].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            test.each([[].map,(function(){}).bind(null),()=>{},function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            //test.each([async()=>{},C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.g(v)).toBe(false));
        });
    });
    describe("fn.a", () => {
        describe('true', () => {
            test.each([C.sam].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C.sgm,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            test.each([[].map,(function(){}).bind(null),()=>{},function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            //test.each([async()=>{},C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.a(v)).toBe(false));
        });
    });
    describe("fn.ag", () => {
        describe('true', () => {
            test.each([C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C.sam,C.sgm].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            test.each([[].map,(function(){}).bind(null),()=>{},function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            //test.each([async()=>{},C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.ag(v)).toBe(false));
        });
    });
    describe("fn.nat", () => {
        describe('true', () => {
            test.each([[].map,(function(){}).bind(null)].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(true));
        });
        describe('false', () => {
            test.each([C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([C.sam,C.sgm].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            //test.each([[].map,(function(){}).bind(null),()=>{},function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            //test.each([async()=>{},C.sgm,C.sam,C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.nat(v)).toBe(false));
        });
    });
    describe("fn.bnd", () => {
        describe('true', () => {
            test.each([(function(){}).bind(null)].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(true));
        });
        describe('false', () => {
            test.each([[].map].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([C.sam,C.sgm].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.bnd(v)).toBe(false));
        });
    });
    describe("fn.nbn", () => {
        describe('true', () => {
            test.each([[].map].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(true));
        });
        describe('false', () => {
            test.each([(function(){}).bind(null)].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([C.sagm].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([C.sam,C.sgm].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([function(){},function fN(){},function fn(){}].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([function(){},C.sm].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            // functionでも名前の先頭が大文字ならクラスと判定する
            test.each([function Fn(){},function FN(){}].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([Map,C].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([{},[],Object.create(null),Object.create({}),new Boolean(),new Number(),new String(),new Map(),new C(),(new (function(){})())].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
            test.each([null,undefined,NaN,0,-1,0.1,Infinity,-Infinity,Number.EPSILON,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,Number.MAX_VALUE,-Number.MAX_VALUE,Number(),false,0n,'',Symbol()].map(x=>[x]))('%p',v=>expect(tis.fn.nbn(v)).toBe(false));
        });
    });
});

