export class Base64URL {
  static #R = /^[A-Za-z0-9_\-]+$/;
  static toStr(u8a) {
    if (!(u8a instanceof Uint8Array)) {throw new TypeError(`u8aはUint8Arrayインスタンスであるべきです。`);}
    if (0===u8a.byteLength) {throw new RangeError(`u8aのbyteLengthは1以上であるべきです。`);}
    return u8a.toBase64({ alphabet: 'base64url', omitPadding: true });
  }
  static toBin(str) {return this.#toBin(this._validStr(str));}
  // _系メソッドはProtectedにしたい。でも言語仕様上不可能！
  static _validStr(str) {
    if ('string'!==typeof str) {throw new TypeError(`strは文字列であるべきです。`);}
    if (0===str.length) {throw new RangeError(`strの長さは1以上であるべきです。`);}
    if (!this.#R.test(str)) {throw new TypeError(`strは正規表現 ${this.#R} に合致する値であるべきです。`)}
    return str;
  }
  static _toBin(str) {return this.#toBin(str);}
  static #toBin(str) {return Uint8Array.fromBase64(str, { alphabet: "base64url" });}
}
// Base64を中央半分で分割し前後入れ替える。下二桁を中央にずらして可読性を高めるために。（8bit単位の乱数をBase64で6bit単位にすると端数が出る。128bit乱数を6bit単位にすると末尾1字は2bit分つまり4種の字しか出ない。この2bit字の位置を中央に変える）
export class SwapBase64URL extends Base64URL {
  static toStr(u8a) {return this.#swap(super.toStr(u8a), true);}
  static toBin(str) {return super._toBin(this.#swap(super._validStr(str), false));}
  static #swap(str, isEncode) {
    const half = Math.floor(str.length / 2);
    const mid = isEncode ? half : str.length - half;
    return str.slice(mid) + str.slice(0, mid);
  }
}
export class Swid {// SwapBase64URL ID
    static #getPower(power) {return !Number.isSafeInteger(power) ? -1 : (power<1 || 8<power) ? -2 : power}
    static #isPower(power) {return 0 < this.#getPower(power)}
    static #tryPower(power) {
        const p = this.#getPower(power);
        if (-1===p) {throw new TypeError(`powerはNumber.isSafeInteger()が真を返す値であるべきです。`);}
        if (-2===p) {throw new RangeError(`powerは1〜8の整数値であるべきです。`)}
        return p;
    }
    static size(power) {
//        if (!this.isPower(power)) {throw new TypeError(`powerは1〜8の整数であるべきです。`)}
        this.#tryPower(power);
        const byte = 2**(power+1);
        return {byte, bit:byte*8};
    }
    static byte(power) {return this.size(power).byte}
    static bit(power) {return this.size(power).bit}
    static u8a(power) {return crypto.getRandomValues(new Uint8Array(this.byte(power)))}
    static new(...args) {return new this(...args)}
    /*
    static fromStr(str) {
        const u8a = SwapBase64URL.toBin(str);
        // byte = 2^(power + 1) より、power = Math.log2(byte) - 1
        const power = Math.log2(u8a.byteLength) - 1;
        //if (!this.isPower(power)) {throw new RangeError(`不正なバイト長のIDです。byteLength: ${u8a.byteLength}`)}
        if (!this.#isPower(power)) {throw new RangeError(`不正なバイト長のIDです。byteLength: ${u8a.byteLength}`)}
        const ins = new this(power, u8a);
        ins.#o.str = str; // 元の文字列をキャッシュとしてセット
        return ins;
    }
    */
    static fromStr(str, expectedPower = null) {
        if (null!==expectedPower) this.#tryPower(expectedPower);
        const u8a = SwapBase64URL.toBin(str);
        const power = Math.log2(u8a.byteLength) - 1;
        if (!this.#isPower(power)) {throw new RangeError(`不正なバイト長のIDです。byteLength: ${u8a.byteLength}`);}
        if (null!==expectedPower && power !== expectedPower) {throw new RangeError(`IDのサイズが一致しません。期待値:${this.bit(expectedPower)}bit, 実際値:${u8a.byteLength * 8}bit`);}
        const ins = new this(power, u8a);
        ins.#o.str = str;
        return ins;
    }
    #o; #u8a;
    constructor(power=3, u8a=null) {
        const {byte,bit} = Swid.size(power);
        this.#o = {power, byte, bit, u8a:null};
        this.#u8a = ([null,undefined].includes(u8a)) ? Swid.u8a(power) : this.#getU8a(u8a);
    }
    #getU8a(u8a) {
        if (!(u8a instanceof Uint8Array)) {throw new TypeError(`u8aはUint8Arrayインスタンスであるべきです。`)}
        if (u8a.byteLength!==(this.#o.byte)) {throw new RangeError(`u8aバイト長不正。期待値:${this.#o.byte}, 実際値:${u8a.byteLength}`)}
        return u8a.slice();
    }
    get u8a() {this.#o.u8a ??= new Uint8Array(this.#u8a.length); this.#o.u8a.set(this.#u8a); return this.#o.u8a;} // TC39 Immutable ArrayBuffersが実装されるまでの代替案。一回だけメモリ保持し毎回上書きすることで擬似Immutableとする（参照先でバイナリを書き換えられてもu8a参照したら常に元データが返るので実質Imuutable。書き換え時に例外発生できない所が残念。メモリも二倍必要になる所が無駄。でも呼び出し回数ごとに倍々で増やすよりはマシかもね。メモリ確保をできるだけ遅延させるためu8a参照されない限りメモリ確保せずに済む。代わりに呼び出しごとに??=判定が必要になる。）
    get str() {return (this.#o.str ??= SwapBase64URL.toStr(this.#u8a))}
    get chars() {return this.str.length}
    get bit() {return this.#o.bit}
    get byte() {return this.#o.byte}
    get power() {return this.#o.power}
}
export class SwidGenerator {
    #power;
    constructor(power = 3) {
        Swid.size(power); // 生成時に power の妥当性を検証
        this.#power = power;
    }
    get v() {return new Swid(this.#power);}
    fromStr(str) {return Swid.fromStr(str, this.#power);}
    *iter(num=10) {
        if (!Number.isSafeInteger(num)) {throw new TypeError(`numはNumber.isSafeInteger()が真を返す整数であるべきです。`)}
        if (0 < num) {throw new RangeError(`numは0より大きい整数であるべきです。`)}
        for (let i=0; i<num; i++) {yield this.v}
    }
}
