const int = v => Number.isSafeInteger(v);
int.r = (v, min, max) => {
  if (!int(min)) {throw new TypeError(`'min' must be a safe integer.`);}
  if (!int(max)) {throw new TypeError(`'max' must be a safe integer.`);}
  if (max < min) {throw new RangeError(`'min' must be less than or equal to 'max'.`);}
  return int(v) && min <= v && v <= max;
};
int.pos = v => int(v) && 0 < v; // positive
int.neg = v => int(v) && v < 0; // negative
int.nop = v => int(v) && v <= 0; // non pos
int.non = v => int(v) && 0 <= v; // non neg
int.p2 = (v, bit, sign = false) => { // power of 2
  if (!int.pos(bit)) {throw new TypeError(`'bit' must be a positive safe integer.`)};
  if (53 < bit) {throw new TypeError(`'bit' must be less than or equal to 53.`)};
  if ('boolean'!==typeof sign) {throw new TypeError(`'sign' must be a boolean.`)};
  const limit = 2 ** (sign ? bit - 1 : bit);
  return int(v) && int.r(v, (sign ? -limit : 0), (limit - 1));
};
// int.(u|s)(8|16|32)(v)
for (let sign of 's u'.split(' ')) {
    for (let bit of [8,16,32]) {
        int[`${sign}${bit}`] = v => int(v) && int.p2(v,bit,sign);
    }
}
int.uns = v => Number.isInteger(v);

class IsT {
    #v;
    constructor(v) {this.#v = v;}
    static {
        const T = ['boolean', ...'number string bigint symbol'.split(' ')];
        const P = ['bln', ...T.map(t=>t.slice(0,3))];
        for (let [t, p] of T.map((t,i)=>[t,P[i]])) {
            Object.defineProperty(this.prototype, p, {
                get() {return t===typeof this.#v}
            });
        }
    }
    get und() {return undefined===this.#v}
    get nul() {return null===this.#v}
    get nan() {return Number.isNaN(this.#v)}
    get nun() {return this.und || this.nul || this.nan}
    get int() {return int}
    // int(), int.pos|neg(), int.safe(), int.safe.pos|neg(), 
//    get int() {return Number.isSafeInteger(this.#v)}
//    get fin() {return Number.isFinite(this.#v) && (this.#v<=Number.MAX_SAFE_INTEGER && Number.MIN_SAFE_INTEGER<=this.#v)}
//    get int() {return Number.isInteger(this.#v)}
//    get fin() {return Number.isFinite(this.#v)}
    get inf() {return [Infinity, -Infinity].includes(this.#v)}
}

class TryTypeError extends TypeError {
  constructor(message = 'Validation failed.') {
    super(message);
    this.name = 'TryTypeError';
  }
}

class TryT {
  constructor(v) {
    // 1. IsTのインスタンスを生成
    const isT = new IsT(v);
    
    // 2. 再帰的にProxyを被せるファクトリ関数
    const createProxy = (target, path = '') => {
      return new Proxy(target, {
        // プロパティアクセス時 (例: tryT.num, tryT.int, tryT.int.pos)
        get(obj, prop, receiver) {
          // ゲッター等を正しく動作させるため target(obj) をthisとして渡す
          const value = Reflect.get(obj, prop, obj);
          const currentPath = path ? `${path}.${String(prop)}` : String(prop);

          // 評価結果が false なら例外を投げる (例: new TryT('a').num)
          if (value === false) {
            throw new TryTypeError(`Validation failed at '${currentPath}' for value: ${String(v)}`);
          }

          // 戻り値が関数またはオブジェクトなら、さらにProxyで包んで返す (ネスト対応)
          if ((typeof value === 'function' || typeof value === 'object') && value !== null) {
            return createProxy(value, currentPath);
          }

          return value;
        },

        // 関数呼び出し時 (例: tryT.int(10), tryT.int.r(10, 1, 5))
        apply(fn, thisArg, args) {
          const result = Reflect.apply(fn, thisArg, args);

          // 関数の戻り値が false なら例外を投げる
          if (result === false) {
            throw new TryTypeError(`Validation failed at '${path}()' with args: [${args.join(', ')}]`);
          }

          // 関数がさらにネストされた関数/オブジェクトを返す場合も考慮
          if ((typeof result === 'function' || typeof result === 'object') && result !== null) {
            return createProxy(result, `${path}()`);
          }

          return result;
        }
      });
    };

    // コンストラクタからProxyオブジェクトを返却する
    return createProxy(isT);
  }
}
export const ist = v => new IsT(v);
export const tryt = v => new TryT(v);


