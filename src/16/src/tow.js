import { tis } from './tis.js';
export class TcbTypeError extends TypeError { constructor(m = 'Callback must be a function.') { super(m); this.name = 'TcbTypeError'; } }
export class TowTypeError extends TypeError { constructor(m = 'Type mismatch.') { super(m); this.name = 'TowTypeError'; } }
export const tcb = (onFalse) => {
    if (!tis.run(onFalse)) { throw new TcbTypeError(); }
    const build = (obj, path = '') => {
        if (tis.run(obj)) {
            const wrapped = (...args) => {
                const res = obj(...args);
                return res === false ? onFalse({ path, value: args.at(0), args: args.slice(1) }) : res;
            };
            for (const key of Object.keys(obj)) {
                const sub = obj[key];
                const subPath = path ? `${path}.${key}` : key;
                wrapped[key] = tis.ref(sub) ? build(sub, subPath) : sub;
            }
            return wrapped;
        }
        if (tis.obj(obj)) {
            const res = {};
            for (const key of Object.keys(obj)) {
                res[key] = build(obj[key], path ? `${path}.${key}` : key);
            }
            return res;
        }
        return obj;
    };
    return build(tis);
};

export const tow = tcb(({ path, value, args }) => {
    console.error({ path, value, args });
    throw new TowTypeError(path);
});

