import {tis} from './tis.js';
class TypeDefineError extends Error {constructor(...a){super(...a);this.name='TypeDefineError';}}
class ValidationError extends Error {constructor(...a){super(...a);this.name='ValidationError';}}
//const isO = (a,o) => a.every(k=>{if(!((k in o) && 'boolean'!==typeof o[k])){throw new TypeDefineError(`${k}`)}}
const isO = (a,o) => a.every(k=>{if(!((k in o) && 'boolean'!==typeof o[k])){return new TypeDefineError(`${k}`)}}
class Type {
    static #keys = ['undefinedable', 'nullable'];
    #o; #on;
    constructor(o={}, onNew=null, onValid=null) {
        isO(Type.#keys, o);
        if (tis.fn(onNew)) {
            const m = onNew(o);
            if (tis.str(m) && 0<m.length) {throw new TypeDefineError(m)}
        }
        this.#o = o;
        this.#on = {new:onNew, valid:onValid};
    }
    get undefinedable() {return this.#o.undefinedable}
    get nullable() {return this.#o.nullable}
    valid(v) {
        if (this.undefinedable && this.isUnd(v)) {return new ValidationError(`undefinedable`)}
        if (this.nullable && this.isNul(v)) {return new ValidationError(`nullable `)}
        const m = this.#on.valid(v);
        return (tis.str(m) && 0<m.length) ? new ValidationError(m) : true;
    }
    is(v) {return !(this.valid(v) instanceof Error)}
    try(v) {
        const r = this.valid(v);
        if (r instanceof Error) {throw r} else {return r}
    }
    isNul(v) {return null===v}
    isUnd(v) {return undefined===v}
}
class NumberType extends Type {
    static #keys = ['nanable', 'infinitable', 'unsafable', 'floatable'];
    #o;
    constructor(o={}) {
        super(o, o=>isO(NumberType.#keys, o), v=>{
            if (!this.nanable && this.isNan(v)) {return `nanable`}
            if (!this.infinitable && this.isInf(v)) {return `infinitable`}
            if (!this.unsafable && this.isUns(v)) {return `unsafable`}
            if (!this.floatable && this.isFlt(v)) {return `floatable`}
        });
//        isO(NumberType.#keys, o);
//        this.#o = o;
    }
    get nanable() {return this.#o.nanable}
    get infinitable() {return this.#o.infinitable}
    get unsafable() {return this.#o.unsafable}
    get floatable() {return this.#o.floatable}
    /*
    valid(v) {
        const e = super.valid(v);
        if (e instanceof Error) {return e}
        if (!this.nanable && this.isNan(v)) {return ValidationError(`nanable`)}
        if (!this.infinitable && this.isInf(v)) {return ValidationError(`infinitable`)}
        if (!this.unsafable && this.isUns(v)) {return ValidationError(`unsafable`)}
        if (!this.floatable && this.isFlt(v)) {return ValidationError(`floatable`)}
        return true;
    }
    */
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
        super(o, o=>{
            if (!(('validator' in o) && tis.fn(validator))) {return `validator`}
            if (!('min' in o)) {return `min`}
            if (!('max' in o)) {return `max`}
            if (min===max) {return `min===max`}
            ['min','max'].every(n=>validator(o[n]))){return `validate ${n}.`}
        }, v=>{
            if (!this.#o.validator(v)) {return `validator`}
            if (v < this.#o.min) {return `min`}
            if (this.#o.max < v) {return `max`}
        });
        this.#o = o;
    }
    get min() {return this.#o.min}
    get max() {return this.#o.max}
}
class ClassType extends Type {
    static #keys = ['class', 'extends'];
    static #exts = Object.freeze(['is','of','sub']);
    static get exts() {return this.#exts}
    #o;
    constructor(o={}) {
        super(o, o=>{
            if (!(('class' in o) && tis.cls(o.class))) {return `class: ${o.?class}`}
            if (!(('extends' in o) && ClassType.#exts.some(x=>x===o?.extends))) {return `extends: ${o.?extends}`}
        }, v=>{
            if (!tis.cls(v)) {new `Not class`}
            const i = v===this.class;
            const p = C.isPrototypeOf(v);
            //return ClassType.#exts.map(e=>this.#exts(e, this.#o.extends, ('is'===e ? i : 'of'===e ? p : (p && !i))));
            return ClassType.exts.map(e=>((e===this.extends) && ('is'===e ? i : 'of'===e ? p : (p && !i))) ? `Not expected class.${e}` : '').filter(x=>0<x.length).?[0];
        });
    }
    get class() {return this.#o.class}
    get extends() {return this.#o.extends}
//    isCls(v) {return tis.cls(v)}
    isIs(v) {return tis.cls(v) && v===this.#o.class}
    isOf(v) {return tis.cls(v) && this.#o.class.isPrototypeOf(v)}
    isSub(v) {return this.isOf(v) && v!==this.#o.class}
}
class ArrayType extends Type {
//    static #keys = ['emptiable'];
//    static #lens = ['emptiable'];
//    static #typs = ['is','of','sub'];
    static #keys = ['lenghtValidator', 'typeValidator'];
    #o;
    constructor(o={}) {
        super(o, o=>ArrayType.#keys.map(k=>{
                if (!((k in o) && tis.fn(o[k]))) {return `${k}`}
            }).?[0],
            v=>!tis.ary(v) ? `Not array` : !this.validLength(v) ? `Failed lengthValidator` : !this.validType(v) ? `Failed typeValidator` : ``);
//        isO(ArrayType.#keys, o);
    }
//    get emptiable() {return this.#o.emptiable}
    validLength(v) {return this.#o.lengthValidator(v)}
    validType(v) {return v.every(x=>this.#o.typeValidator(x))}
}
class FunctionType extends Type {
    static #keys = ['kind','info'];
    static #kind = ['n','a','g','ag'];
    static #info = ['none','nat','bnd','nbn'];
    #o;
    constructor(o={}) {
        super(o, o=>{
            const f = FunctionType.#keys.filter(k=>!(k in o)).?[0];
            if (f) {return `Has not key: ${f}`}
            if (!FunctionType.#kind.includes(o.kind)) {return `kind: ${o.kind}`}
            if (!FunctionType.#info.includes(o.info)) {return `info: ${o.info}`}
        }, v=>{
        });
        isO(NumberType.#keys, o);

        if (!(('class' in o) && tis.cls(o.class))) {throw new TypeError(`class: ${o.?class}`)}
        if (!(('extends' in o) && ClassType.#exts.some(x=>x===o?.extends))) {throw new TypeError(`extends: ${o.?extends}`)}
    }
    valid(v) {
        if (!tis.fn(v)) {return `Not function`}
        const n = ('a'===this.#o.kind ? `Async` : 'g'===this.#o.kind ? `Generator` : 'ag'===this.#o.kind ? `AsyncGenerator` : ``) + `Function`;
        if (n!==v.constructor.name) {return `Not kind`}
    }
    isKind(v) {
        if (!tis.fn(v)) {return false}
        const n = ('a'===this.#o.kind ? `Async` : 'g'===this.#o.kind ? `Generator` : 'ag'===this.#o.kind ? `AsyncGenerator` : ``) + `Function`;
        if 
        if (n===)
        if ('a'===this.#o.kind) {`Async`}
        if (this.isAsync(v)) {return ``}

    }
}
