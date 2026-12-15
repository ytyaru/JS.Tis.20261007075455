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
    #isNewable(fn) {try {Reflect.construct(String, [], fn); return true;} catch {return false;}}
}

const defaults = [
    [Boolean, false],
    [Number, 0],
    [String, ''],
    [BigInt, 0n],
    [Symbol, Symbol()],
    [Object, null],
    [Array, null],
    [Function, null],
];
const getDefaultValue = v => {
    typeof v
}

const getTag = v=>Object.prototype.toString.call(v).slice(8,-1);
class Box {
//    constructor(constraint, mutable, initializable, disposable) {
//        this.#o = {constraint, mutable, initializable, disposable};
//    constructor(v, constraint, mutable, onSet, onDispose) {
    constructor(v, constraint, mutable, onSet) {
        if (!(constraint instanceof Constraint)) {throw new TypeError(`constraint`)}
        if ('boolean'!==mutable) {throw new TypeError(`mutable`)}
        if (!([undefined,null].includes(onSet) || 'funtion'===typeof onSet)) {throw new TypeError(`onSet`)}
        this.#o = {v, constraint, mutable, onSet, onDispose};
    }
    get constraint() {return this.#o.constraint}
    get mutable() {return this.#o.mutable}
    get v() {return this.#o.v}
    set v(x) {
        const tag = getTag(this.#o.onSet); 
        switch (tag) {
            case 'Function': return this.#o.onSet(x,ConstraintInspector.inspect(this.#o.constraint, v));
            case 'Null': ({throw new Error(`no assignment`)});
            default: return; // Undefined
        }
    }
}
class ObjectBox extends Box {
    constructor(v, constraint, mutable, onInit, onSet, onDispose) {
        super(v, constraint, mutable, onSet, onDispose);
        if (!([undefined,null].includes(onDispose) || 'funtion'===typeof onDispose)) {throw new TypeError(`onDispose`)}
        if (!([undefined,null].includes(onInit) || 'funtion'===typeof onInit)) {throw new TypeError(`onInit`)}
    }
    init(...args) {
        const r = this.#o.onInit(...args);
        this.#o.inited = true;
        return r;
    }
    get disposable() {return !!this.#o.onDispose}
    [Symbol.dispose]() {if ('funtion'===typeof this.#o.dispose) this.#o.onDispose(this);}

}
class PrimitiveBox extends Box {
    constructor(v, constraint, mutable, dispose) {
        super(constraint, mutable, dispose);
        this.#o.v = v;
    }
    get v() {return this.#o.v}
    set v(x) {
        this.#o.onSet(x,ConstraintInspector.inspect(this.#o.constraint, v));
    }
    #setDefault() {
        
    }
}


// primitive/object
class ValueInspector {
    static #typeofs = {
        p: ['boolean','number','string','bigint','symbol'],
        o: ['object','function'], 
    }
    static #ptos = ;
    static inspect(v) {
        const tof = typeof v;
        const o = {name:tof,is:{}};
        [...this.#typeofs.p, ...this.#typeofs.o].map(t=>o.is[t]=t===tof);
        o.is.ref = this.#isReference(tof);
        o.is.und = undefined===v;
        o.is.nul = null===v;
        if (o.is.ref) {
            o.is.obj = 'object'===tof && null!==v;
            o.is.fn = 'function'===tof;
            if (o.is.obj) {
                if (Array.isArray(v)) {
                    o.is.ary = true;
                    o.is.emp = 0===v.length;
                }
                const proto = Object.getPrototypeOf(v);
                const p = null===proto ? 'nob' : Object.prototype===proto ? 'pob' :proto.constructor===proto ? 'ins' : '';
                if (p) {o.is[p] = true}
            } else if (o.is.fn) {
                o.is.async = this.#isFnAttr(v,true);
                o.is.gen = this.#isFnAttr(v,false);
                o.is.newable = this.#isNewable(v);
                o.is.has = 0<Object.keys(v).length; // ES5擬似クラスのプロパティまたは子関数が1個以上有る
            }
        } else {
            o.is.bln = 'boolean'===tof;
            o.is.num = 'number'===tof;
            o.is.str = 'string'===tof;
            o.is.big = 'bigint'===tof;
            o.is.sym = 'symbol'===tof;
            if (o.is.num) {
                o.is.nan = Number.isNaN(v);
                o.is.inf = [Infinity,-Infinity].includes(v);
                o.is.uns = v<Number.MIN_SAFE_INTEGER || Number.MAX_SAFE_INTEGER<v;
                o.is.flt = !Number.isInteger(v) && !o.is.nan && !o.is.inf;
            }
            if (o.is.str) {
                o.is.emp = 0===v.length;
            }
        }
        if (this.#isPrimitive(tof))
        else {}
    }
    static #isPrimitive(tof) {return this.#typeofs.inclues(tof)}
    static #isReference(tof) {return !this.isPrimitive(tof)}
    static #fnAttrs = ['Async', 'Generator', 'AsyncGenerator'].map(n=>`${n}Function`);
    #isFnAttr(fn,isA=false) {
        const a = ConstraintInspector.#fnAttrs;
        return (isA ? a.filter((_,i) =>1!==i) : a.slice(1)).includes(c=>c===fn.constructor?.name);
    }
    #isNewable(fn) {try {Reflect.construct(String, [], fn); return true;} catch {return false;}}
    static #isIns(v) {
//        if (!isObj(v) || Array.isArray(v)) return false;
        const proto = Object.getPrototypeOf(v);
        if (proto === null || proto === Object.prototype) return false;
        return proto === proto.constructor;
//        const ctor = proto.constructor;
//        return isRun(ctor) && ctor.prototype === proto;
    }
}
