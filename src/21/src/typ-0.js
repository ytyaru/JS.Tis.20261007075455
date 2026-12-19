import {tis} from './tis.js';
class TypeDefineError extends Error {constructor(...a){super(...a);this.name='TypeDefineError';}}
class ValidationError extends Error {constructor(...a){super(...a);this.name='ValidationError';}}
const isO = (a,o) => a.every(k=>{if(!((k in o) && 'boolean'!==typeof o[k])){throw new TypeDefineError(`${k}`)}}
class Type {
    static #keys = ['undefinedable', 'nullable'];
    #o; #on;
//    constructor(undefinedable, nullable) {
    constructor(o={}, onNew=null, onValid=null) {
        isO(Type.#keys, o);
        if (tis.fn(onNew)) {onNew(o)}
        /*
        Type.#keys.every(k=>{if(!((k in options) && 'boolean'!==typeof options[k])){throw new TypeError(`${k}`)}}
        this.#o = options;
        Type.#keys.reduce((o,k)=>{o[k]=options[k] ?? return o;},{});
        this.#o.undefinedable = !!undefinedable;
        this.#o.nullable = !!nullable;
        */
        this.#o = o;
        this.#on = {new:onNew, valid:onValid};
    }
    get undefinedable() {return this.#o.undefinedable}
    get nullable() {return this.#o.nullable}
    valid(v) {
        if (this.undefinedable && this.isUnd(v)) {return new ValidationError(`undefinedable`)}
        if (this.nullable && this.isNul(v)) {return new ValidationError(`nullable `)}
        const r = this.#on.valid(v);
        if (r instanceof Error) {throw r} else {return true;}
//        return true;
    }
    is(v) {return true===this.valid(v)}
    try(v) {
        const r = this.valid(v);
        if (r instanceof Error) {throw r} else {return r;}
    }
    isNul(v) {return null===v}
    isUnd(v) {return undefined===v}
}
class NumberType extends Type {
    static #keys = ['nanable', 'infinitable', 'unsafable', 'floatable'];
    #o;
    constructor(o={}) {
        super(o);
        isO(NumberType.#keys, o);
        this.#o = o;
    }
    get nanable() {return this.#o.nanable}
    get infinitable() {return this.#o.infinitable}
    get unsafable() {return this.#o.unsafable}
    get floatable() {return this.#o.floatable}
    valid(v) {
        const e = super.valid(v);
        if (e instanceof Error) {return e}
        if (!this.nanable && this.isNan(v)) {return ValidationError(`nanable`)}
        if (!this.infinitable && this.isInf(v)) {return ValidationError(`infinitable`)}
        if (!this.unsafable && this.isUns(v)) {return ValidationError(`unsafable`)}
        if (!this.floatable && this.isFlt(v)) {return ValidationError(`floatable`)}
        return true;
    }
    isNum(v) {return 'number'===typeof v}
    isNan(v) {return Number.isNaN(v)}
    isInf(v) {return [Infinity,-Infinity].some(x=>x===v)}
    isPosInf(v) {return Infinity===v}
    isNegInf(v) {return -Infinity===v}
    isUns(v) {return this.isPosUns(v) || this.isNegUns(v);}
    isPosUns(v) {return Number.MAX_SAFE_INTEGER<v}
    isNegUns(v) {return v<Number.MIN_SAFE_INTEGER}
    isFin(v) {return Number.isFinite(v) && !this.isUns(v)}
    isFlt(v) {return this.isFin(v) && !Number.isInteger(v)}
    isInt(v) {return Number.isSafeInteger(v)}
    isPos(v) {return 0<v}
    isNeg(v) {return v<0}
    isNon(v) {return 0<=v}
    isNop(v) {return v<=0}
    isLen(v) {return Number.isSafeInteger(v) && this.isNon(v)}
    isEven(v) {return Number.isSafeInteger(v) && 0===(v%2)}
    isOdd(v) {return Number.isSafeInteger(v) && 0!==(v%2)}
}
class RangeType extends Type {
    static #keys = ['validator','min', 'max'];
    #o;
    constructor(o={}) {
        super(o);
        if (!(('validator' in o) && tis.fn(validator))) {throw new TypeDefineError(`validator`)}
        if (!('min' in o)) {throw new TypeDefineError(`min`)}
        if (!('max' in o)) {throw new TypeDefineError(`max`)}
        if (min===max) {throw new TypeDefineError(`min===max`)}
        ['min','max'].every(n=>validator(o[n]))){throw new TypeDefineError(`validate ${n}.`)}
        this.#o = o;
    }
    get min() {return this.#o.min}
    get max() {return this.#o.max}
//    get validator() {return this.#o.validator}
    valid(v) {
        const e = super.valid(v);
        if (e instanceof Error) {return e}
        if (!this.#o.validator(v)) {new ValidationError(`validator`)}
        if (v < this.#o.min) {new ValidationError(`min`)}
        if (this.#o.max < v) {new ValidationError(`max`)}
        return true;
    }

}
class ClassType extends Type {
    static #keys = ['class', 'extends'];
    static #exts = ['is','of','sub'];
    #o;
    constructor(o={}) {
        super(o);
        if (!(('class' in o) && tis.cls(o.class))) {throw new TypeError(`class: ${o.?class}`)}
        if (!(('extends' in o) && ClassType.#exts.some(x=>x===o?.extends))) {throw new TypeError(`extends: ${o.?extends}`)}
    }
    get class() {return this.#o.class}
    get extends() {return this.#o.extends}
    valid(v) {
        if (!tis.cls(v)) {new TypeError(`Not class`)}
        return this.#extends(v);
    }
    #extends(v) {
        const i = v===this.#o.class;
        const p = C.isPrototypeOf(v);
        const r = ClassType.#exts.map(e=>this.#exts(e, this.#o.extends, ('is'===e ? i : 'of'===e ? p : (p && !i))));
        return r ? r : true;
//        if (ClassType.#exts[0]===this.#o.extends && i) {new TypeError(`Not expected class.is`)}
//        if (ClassType.#exts[1]===this.#o.extends && p) {new TypeError(`Not expected class.of`)}
//        if (ClassType.#exts[2]===this.#o.extends && p && !i) {new TypeError(`Not expected class.sub`)}
//        ClassType.#exts.map(e=>[e, e===this.#o.extends && ('is'===e ? i : 'of'===e ? p : (p && !i))])
//        return true;
    }
    #exts(e, a, b) {if ((e===a) && b) {return new TypeError(`Not expected class.${e}`)}}
}
class ArrayType extends Type {
    static #keys = ['emptiable'];
    static #lens = ['emptiable'];
    static #typs = ['is','of','sub'];
    #o;
    constructor(o={}) {
        super(o);
        isO(ArrayType.#keys, o);
    }
    get emptiable() {return this.#o.emptiable}

}
class FunctionType extends Type {
    static #lens = ['emptiable'];
    static #typs = ['is','of','sub'];
    #o;
    constructor(o={}) {
        super(o);
        isO(NumberType.#keys, o);

        if (!(('class' in o) && tis.cls(o.class))) {throw new TypeError(`class: ${o.?class}`)}
        if (!(('extends' in o) && ClassType.#exts.some(x=>x===o?.extends))) {throw new TypeError(`extends: ${o.?extends}`)}
    }
}
