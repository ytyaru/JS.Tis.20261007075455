import {tfn} from './tfn.js';
const th = C =>{if(!tfn.isCls(C)) {throw TypeError(`A non-class value was passed where a class was expected.`)} return C;}
export const tcl = {
//    nat: c => /\[native code\]/.test(c); // isCls(v)がないとNative関数との区別不能になる
    code: {
        es6: c => /^\s*class\b/.test(c), 
        es5: c => !(tcl.nat(c) || tcl.es6(c)),
    },
    kind: {
        nat: v => tfn.isCls(v) && tfn.info.nat(tfn.getCode(v)), // isCls(v)がないとNative関数との区別不能になる
        es6: v => tfn.isCls(v) && tcl.code.es6(tfn.getCode(v)), 
        es5: v => tfn.isCls(v) && tcl.code.es5(tfn.getCode(v)),
    }
    ext: {
        is : (v,C) => v===th(C),
        of : (v,C) => th(C).isPrototypeOf(v),
        sub: (v,C) => tcl.of(v,th(C)) && !tcl.is(v,C),
    }
};
