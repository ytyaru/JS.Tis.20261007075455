const KEYS = ['undefinedable', 'nullable', 'nanable', 'infinitable', 'unsafable', 'floatable', 'emptialbe'];
const mkOp = (a,o) => Object.freeze(Object.fromEntries(a.map((k) => [k, !!options[k]])))
class Constraint {
    static get keys() {return ['undefinedable', 'nullable']}
    #o;
    constructor(options={}) {this.#o = mkOp(Constraint.keys, options);}
    get undefinedable() {return this.#o.undefinedable}
    get nullable() {return this.#o.nullable}
}
class NumberConstraint extends Constraint {
    static get keys() {return ['nanable', 'infinitable', 'unsafable', 'floatable']}
    #o;
    constructor(options={}) {
        super(options);
        this.#o = mkOp(NumberConstraint.keys, options);
    }
    get nanable() {return this.#o.nanable}
    get infinitable() {return this.#o.infinitable}
    get unsafable() {return this.#o.unsafable}
    get floatable() {return this.#o.floatable}
}
class ArrayConstraint extends Constraint {
    static get keys() {return ['emptiable']}
    #o;
    constructor(options={}) {
        super(options);
        this.#o = mkOp(ArrayConstraint.keys, options);
    }
    get emptiable() {return this.#o.emptiable}
}
class FunctionConstraint extends Constraint {
    static get keys() {return ['asyncable','generatable','anonymousable','nestable','newable']}
    #o;
    constructor(options={}) {
        super(options);
        this.#o = mkOp(ArrayConstraint.keys, options);
    }
    get asyncable() {return this.#o.asyncable}
    get generatable() {return this.#o.generatable}
    get anonymousable() {return this.#o.anonymousable}
    get nestable() {return this.#o.nestable}
    get newable() {return this.#o.newable}
}


class ConstraintFactory {
    static any(options) {return new Constraint(options)}
    static number(options) {return new NumberConstraint(options)}
    static array(options) {return new ArrayConstraint(options)}
    static fn(options) {return new FunctionConstraint(options)}
}
class ConstraintInspector {
    constructor(constraint, v) {

    }
    static inspect(constraint, v) {
        const r = {};
        r.isUndefined = undefined===v;
        r.isNull = null===v;
//        r.undefinedable = undefined===v;
//        r.nullable = null===v;
        if (constraint instanceof NumberConstraint) {
            /*
            r.isNumber = 'number'===typeof v;
            r.nanable = Number.isNaN(v);
            r.infinitable = [Infinity,-Infinity].includes(v);
            r.unsafable = v<Number.MIN_SAFE_INTEGER || Number.MAX_SAFE_INTEGER<v;
            r.floatable = !Number.isInteger(v) && !r.nanable !r.infinitable;
            */
            r.isNumber = 'number'===typeof v;
            r.isNaN = Number.isNaN(v);
            r.isInfinity = [Infinity,-Infinity].includes(v);
            r.isUnsafe = v<Number.MIN_SAFE_INTEGER || Number.MAX_SAFE_INTEGER<v;
            r.isFloat = !Number.isInteger(v) && !r.nanable !r.infinitable;
        }
        else if (constraint instanceof ArrayConstraint) {
            r.isArray = Array.is(v);
//            r.isTypedArray = [Uinit8Array,Uint8ClampedArray,Uinit16Array,Uinit32Array,Init8Array,Init16Array,Init32Array,Float16Array,Float32Array,Float64Array,BigUInt64Array,BigInt64Array].some(C=>v instanceof C);
            r.isTypedArray = ArrayBuffer.isView(v) && !(v instanceof DataView);
            r.isMap = v instanceof Map;
            r.isSet = v instanceof Set;
            r.hasable = r.isArray || r.isTypedArray || r.isMap || r.isSet;
            r.size = ((r.isArray || isTypedArray) ? v.length : (r.isMap || r.isSet) ? v.size : -1);
            r.isEmpty = 0===r.size;
            r.has = 0 < r.size;
        }
        else if (constraint instanceof FunctionConstraint) {
            r.isFunction = 'function'===typeof v;
            r.isAsync = r.isFunction && this.#isFnAttr(v,true);
            r.isGenerator = r.isFunction && this.#isFnAttr(v,false);
            r.isAnonymous = r.isFunction && v?.name?.length===0;
            r.has = r.isFunction && 0 < Object.keys(v)?.length;
            r.isClass = r.isFunction && this.#isNewable(v);
        }
    }
    static #fnAttrs = ['Async', 'Generator', 'AsyncGenerator'].map(n=>`${n}Function`);
    #isFnAttr(fn,isA=false) {
        const a = ConstraintInspector.#fnAttrs;
        return (isA ? a.filter((_,i) =>1!==i) : a.slice(1)).includes(c=>c===fn.constructor?.name);
    }
    /*
    #isFnAttr(isA=false) {
        const attrs = ['Async','Generator'];
        const cands = [attrs[isA ? 0 : 1], attrs[0]+attrs[1]];
        return cands.includes(c=>`${c}Function`===fn.constructor?.name);
    }
    */
    #isNewable(fn) {try {Reflect.construct(String, [], fn); return true;} catch {return false;}}
}
