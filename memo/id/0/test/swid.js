// math.test.js
import { expect, test, describe } from "bun:test";
import { Swid, SwapBase64URL, Base64URL } from "../src/swid.js";
describe(`Swid`, () => {
    describe(`constructor`, () => {
        describe(`()`, () => {
            const id = new Swid();
            test(`byte`, ()=>expect(id.byte).toBe(16));
            test(`bit`, ()=>expect(id.bit).toBe(128));
        });
    });
});

