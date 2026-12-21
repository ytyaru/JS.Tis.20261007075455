(() => {
  // ../../../../typ-build-dtntr4gucl/wrapped.js
  (function() {
    var module = { exports: {} };
    var exports = module.exports;
    var __defProp = Object.defineProperty;
    var __getOwnPropNames = Object.getOwnPropertyNames;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    function __accessProp(key) {
      return this[key];
    }
    var __toCommonJS = (from) => {
      var entry = (__moduleCache ??= new WeakMap).get(from), desc;
      if (entry)
        return entry;
      entry = __defProp({}, "__esModule", { value: true });
      if (from && typeof from === "object" || typeof from === "function") {
        for (var key of __getOwnPropNames(from))
          if (!__hasOwnProp.call(entry, key))
            __defProp(entry, key, {
              get: __accessProp.bind(from, key),
              enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
            });
      }
      __moduleCache.set(from, entry);
      return entry;
    };
    var __moduleCache;
    var __returnValue = (v) => v;
    function __exportSetter(name, newValue) {
      this[name] = __returnValue.bind(null, newValue);
    }
    var __export = (target, all) => {
      for (var name in all)
        __defProp(target, name, {
          get: all[name],
          enumerable: true,
          configurable: true,
          set: __exportSetter.bind(all, name)
        });
    };
    var exports_main = {};
    __export(exports_main, {
      tis: () => tis,
      tow: () => tow
    });
    module.exports = __toCommonJS(exports_main);
    var isObj = (v) => v !== null && typeof v === "object";
    var isRun = (v) => typeof v === "function";
    var fnNms = Object.freeze({
      s: "",
      a: "Async",
      g: "Generator",
      ag: "AsyncGenerator"
    });
    var getFnNm = (f) => fnNms[f] ?? (() => {
      throw new TypeError(`Invalid f. Valid keys: ${Object.keys(fnNms)}`);
    })();
    var isFnType = (v, f) => isRun(v) && (f ? v.constructor.name === `${getFnNm(f)}Function` : true);
    var isNum = (v) => typeof v === "number";
    var isNewable = (v) => {
      try {
        Reflect.construct(String, [], v);
        return true;
      } catch {
        return false;
      }
    };
    var isClLk = (v) => isNewable(v) && /^[A-Z]/.test(v?.name);
    var isCls = (v) => isRun(v) && isClLk(v);
    var isFn = (v) => isRun(v) && !isClLk(v);
    Object.keys(fnNms).map((n) => isFn[n] = (v) => isFnType(v, n) && !isCls(v));
    var isNatCode = (s) => /\[native code\]/.test(s);
    isFn.nat = (v) => isFn(v) && isNatCode(getCode(v));
    var isBnd = (v) => v.name.startsWith("bound ") && !v.hasOwnProperty("prototype");
    isFn.bnd = (v) => isFn.nat(v) && isBnd(v);
    isFn.nbn = (v) => isFn.nat(v) && !isBnd(v);
    var getCode = (v) => isRun(v) ? Function.prototype.toString.call(v).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "").trim().replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '""').replace(/\/([^\/\n\\]|\\.)+\/[gimsuy]*/g, "//") : "";
    var isEs6ClsCode = (s) => /^\s*class\b/.test(s);
    isCls.es6 = (v) => isEs6ClsCode(getCode(v));
    isCls.nat = (v) => isCls(v) && /\[native code\]/.test(getCode(v));
    var isEs5ClsCode = (s) => !(isEs6ClsCode(s) || isNatCode(s));
    isCls.es5 = (v) => isCls(v) && isEs5ClsCode(getCode(v));
    var isIns = (v) => {
      if (!isObj(v) || Array.isArray(v))
        return false;
      const proto = Object.getPrototypeOf(v);
      if (proto === null || proto === Object.prototype)
        return false;
      const ctor = proto.constructor;
      return isRun(ctor) && ctor.prototype === proto;
    };
    "es6 es5 nat".split(" ").map((n) => isIns[n] = (v) => isIns(v) && isCls[n](v?.constructor));
    var isSafe = (v) => Number.MIN_SAFE_INTEGER <= v && v <= Number.MAX_SAFE_INTEGER;
    var tis = {
      nun: (v) => "und nul nan".split(" ").some((n) => tis[n](v)),
      und: (v) => v === undefined,
      nul: (v) => v === null,
      nan: (v) => Number.isNaN(v),
      bln: (v) => typeof v === "boolean",
      num: isNum,
      inf: (v) => [Infinity, -Infinity].includes(v),
      fin: (v) => Number.isFinite(v) && isSafe(v),
      int: (v) => Number.isSafeInteger(v),
      big: (v) => typeof v === "bigint",
      str: (v) => typeof v === "string",
      sym: (v) => typeof v === "symbol",
      ref: (v) => isObj(v) || isRun(v),
      obj: isObj,
      ary: (v, it) => Array.isArray(v) && (tis.und(it) ? true : tis.fn(it) ? v.every((x) => it(x)) : (v) => {
        throw new TypeError(`'it' is not Function`);
      }),
      pob: (v) => isObj(v) && Object.prototype === Object.getPrototypeOf(v),
      nob: (v) => isObj(v) && Object.getPrototypeOf(v) === null,
      ins: isIns,
      run: isRun,
      cls: isCls,
      fn: isFn
    };
    var tar = {
      emp: (v) => v.length === 0,
      one: (v) => v.length === 1,
      has: (v) => 0 < v.length,
      mul: (v) => 1 < v.length
    };
    for (let n of ["str", "ary"]) {
      for (let m of Object.keys(tar)) {
        tis[n][m] = (v, ...a) => tis[n](v, ...a) && tar[m](v);
      }
    }
    var rng = Object.freeze({
      three: (...args) => {
        if (args.length !== 3) {
          throw new TypeError(`Expected 3 arguments.`);
        }
        const [v, a, b] = args;
        const min = a < b ? a : b;
        const max = a < b ? b : a;
        return a === b ? -2 : v < min ? -1 : max < v ? 1 : 0;
      },
      is: (...a) => {
        const r = rng.three(...a);
        return r === 0 ? true : r === -2 ? () => {
          throw TypeError(`min===max`);
        } : false;
      },
      try: (...a) => {
        const r = rng.three(...a);
        if (r === -2) {
          throw TypeError(`min===max`);
        }
        if (r === -1) {
          throw RangeError(`v<min`);
        }
        if (r === 1) {
          throw RangeError(`max<v`);
        }
        return true;
      }
    });
    var tnu = {
      pos: (v) => 0 < v,
      neg: (v) => v < 0,
      nop: (v) => v <= 0,
      non: (v) => 0 <= v,
      evn: (v) => v % 2 === 0,
      odd: (v) => v % 2 !== 0
    };
    var tbi = {
      pos: (v) => 0n < v,
      neg: (v) => v < 0n,
      nop: (v) => v <= 0n,
      non: (v) => 0n <= v,
      evn: (v) => v % 2n === 0n,
      odd: (v) => v % 2n !== 0n
    };
    var p2 = (v, bit, signed) => {
      rng.try(bit, 1, 53);
      const half = 2 ** (bit - 1);
      const max = half - 1 + (signed ? 0 : half);
      const min = signed ? -half : 0;
      return rng.is(v, min, max);
    };
    var p2b = (v, bit, signed) => {
      rng.try(bit, 64, 4096);
      const b = BigInt(bit);
      const limit = 1n << (signed ? b - 1n : b);
      const min = signed ? -limit : 0n;
      const max = limit - 1n;
      return rng.is(v, min, max);
    };
    for (let s of ["s", "u"]) {
      for (let b of [8, 16, 32]) {
        tis.int[`${s}${b}`] = (v) => tis.int(v) && p2(v, b, s === "s");
      }
      for (let b of [64, 128, 256, 512, 1024]) {
        tis.big[`${s}${b}`] = (v) => tis.big(v) && p2b(v, b, s === "s");
      }
    }
    var setNB1 = (P, E, b) => P[b] = (v) => P(v) && E[b](v);
    var setNB2 = (P, E, b, c) => P[c] = (v) => P(v) && E[b](v) && E[c](v);
    for (let a of ["int", "fin"]) {
      for (let b of Object.keys(tnu)) {
        setNB1(tis[a], tnu, b);
        if (!["evn", "odd"].includes(b)) {
          for (let c of ["evn", "odd"]) {
            setNB2(tis[a][b], tnu, b, c);
          }
        }
      }
    }
    for (let b of Object.keys(tnu)) {
      setNB1(tis.big, tbi, b);
      if (!["evn", "odd"].includes(b)) {
        for (let c of ["evn", "odd"]) {
          setNB2(tis.big[b], tbi, b, c);
        }
      }
    }
    for (let n of ["int", "fin", "big"]) {
      tis[n].rng = (...a) => {
        if (!a.every((x) => tis[n](x))) {
          throw new TypeError(`The types of arguments v, a, and b should be standardized to ${n}. :${a}`);
        }
        return rng.is(...a);
      };
    }
    function createTowFunction(validator, currentPath) {
      return function(...args) {
        if (!validator(...args)) {
          throw new TypeError(`Type mismatch for method '${currentPath}'.`);
        }
        return true;
      };
    }
    function mkTow(obj, currentPath = "") {
      if (typeof obj === "function") {
        const towFn = createTowFunction(obj, currentPath);
        for (const key of Object.getOwnPropertyNames(obj)) {
          if (["length", "name", "prototype", "caller", "arguments"].includes(key)) {
            continue;
          }
          const sub = obj[key];
          const subPath = currentPath ? `${currentPath}.${key}` : key;
          if (typeof sub === "function" || sub !== null && typeof sub === "object") {
            towFn[key] = mkTow(sub, subPath);
          } else {
            towFn[key] = sub;
          }
        }
        return towFn;
      } else if (obj !== null && typeof obj === "object") {
        const result = {};
        for (const key of Object.keys(obj)) {
          const sub = obj[key];
          const subPath = currentPath ? `${currentPath}.${key}` : key;
          result[key] = mkTow(sub, subPath);
        }
        return result;
      } else {
        return obj;
      }
    }
    var tow = mkTow(tis);
    var exported = module.exports;
    var targetGlobal = typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : null;
    if (targetGlobal) {
      for (var key in exported) {
        if (Object.prototype.hasOwnProperty.call(exported, key)) {
          targetGlobal[key] = exported[key];
        }
      }
    }
  })();
})();
