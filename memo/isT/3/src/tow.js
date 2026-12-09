import { tis, TcbTypeError, TowTypeError } from './tis.js';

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

