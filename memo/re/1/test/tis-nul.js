import { describe, expect, test } from 'bun:test';
import { tis } from '../src/tis.js';

// tis ツリー内の全 [pathString, predicateFn] を収集する（'nul' 自身は除外）
function collectPredicates(obj, prefix = [], skipRootKeys = new Set(['nul'])) {
    const entries = [];
    for (const key of Object.keys(obj)) {
        if (prefix.length === 0 && skipRootKeys.has(key)) continue;
        const val = obj[key];
        const nextPath = [...prefix, key];
        if (typeof val === 'function') {
            entries.push({ path: nextPath, fn: val });
        }
        if (val && (typeof val === 'function' || typeof val === 'object')) {
            entries.push(...collectPredicates(val, nextPath, new Set()));
        }
    }
    return entries;
}

// パス配列からオブジェクトをたどる
function getByPath(root, path) {
    return path.reduce((acc, k) => (acc == null ? undefined : acc[k]), root);
}

// テスト用の代表サンプル値
class SampleClass {}
const sampleBoundFn = Math.max.bind(Math);
const sampleFn = function sampleFn() {};
const sampleArrow = () => {};

const samples = [
    null,
    undefined,
    Number.NaN,
    true,
    false,
    0,
    42,
    Number.MAX_SAFE_INTEGER,
    10n,
    '',
    'hello',
    Symbol('s'),
    {},
    Object.create(null),
    new SampleClass(),
    [],
    [1],
    [1, 2],
    sampleFn,
    sampleArrow,
    sampleBoundFn,
];

describe('tis.nul 全述語検証', () => {
    test('tis.nul 自体が null のみ true を返す', () => {
        expect(tis.nul(null)).toBe(true);
        for (const v of samples) {
            if (v === null) continue;
            expect(tis.nul(v)).toBe(false);
        }
    });

    const predicates = collectPredicates(tis);

    test('tis の全述語に対応する tis.nul.<path> が関数として存在する', () => {
        expect(predicates.length).toBeGreaterThan(0);
        for (const { path } of predicates) {
            const nulFn = getByPath(tis.nul, path);
            expect(typeof nulFn).toBe('function');
        }
    });

    test('全サンプル値について tis.nul.<path>(v) === (v === null || tis.<path>(v)) が成り立つ', () => {
        for (const { path, fn: baseFn } of predicates) {
            const nulFn = getByPath(tis.nul, path);
            for (const v of samples) {
                const expected = v === null || Boolean(baseFn(v));
                const actual = Boolean(nulFn(v));
                if (actual !== expected) {
                    throw new Error(
                        `Mismatch at tis.nul.${path.join('.')} with value=${String(v)} (${typeof v}): got ${actual}, expected ${expected}`
                    );
                }
            }
        }
    });
});
