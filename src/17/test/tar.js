import { expect, test, describe } from "bun:test";
import { tar } from "../src/tar.js";
import { assertThrow } from "./assert-throw.js";
describe("tis", () => {
    describe("nun", () => {
        describe('true', () => {
            test.each([undefined,null,NaN].map(x=>[[x]]))('%p',v=>expect(tar.nun(v)).toBe(true));
        });
        describe('false', () => {
            test.each([false,0,'',0n,Symbol(),{},[],Map].map(x=>[[x]]))('%p',v=>expect(tar.nun(v)).toBe(false));
        });
    });
});


