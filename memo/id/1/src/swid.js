export class Base64URL {
//  static #R = /[A-Za-z0-9_\-]+/;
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
    // 以下に長さ1以上である条件が含まれているから上記は不要か？でも原因特定しやすさでは上記が欲しい。
    if (!this.#R.test(str)) {throw new TypeError(`strは正規表現 ${this.#R} に合致する値であるべきです。`)}
    return str;
  }
  static _toBin(str) {return this.#toBin(str);}
  static #toBin(str) {return Uint8Array.fromBase64(str, { alphabet: "base64url" });}
}
// Base64を中央半分で分割し前後入れ替える。下二桁を中央にずらして可読性を高めるために。（8bit単位の乱数をBase64で6bit単位にすると端数が出る。128bit乱数を6bit単位にすると末尾1字は2bit分つまり4種の字しか出ない。この2bit字の位置を中央に変える）
export class SwapBase64URL extends Base64URL {
  static toStr(u8a) {
//    const base64url = super.toStr(u8a);
//    const mid = Math.floor(base64url.length / 2);
//    return base64url.slice(mid) + base64url.slice(0, mid);
    return this.#swap(super.toStr(u8a)).str;
  }
  static toBin(str) {
//    super._validStr(str);
//    const mid = str.length - Math.floor(str.length / 2);
//    const base64url = str.slice(mid) + str.slice(0, mid);
////    return super.toBin(base64url);// swapの前後で二回validStrが実行されてしまう！
//    return super._toBin(base64url);
    return super._toBin(this.#swap(super.toStr(u8a)).str);
  }
  static #swap(str) {
    const mid = Math.floor(str.length / 2);
    return {mid, str: base64url.slice(mid) + str.slice(0, mid)}
  }
}
export class Swid {// SwapBase64URL ID
    static isPower(power) {return Number.isSafeInteger(power) && 1<=power && power<=8}
    static size(power) {
        if (!this.isPower(power)) {throw new TypeError(`powerは1〜8の整数であるべきです。`)}
        const byte = 2**(power+1);
        return {byte, bit:byte*8};
    }
    static byte(power) {return this.size(power).byte}
    static bit(power) {return this.size(power).bit}
    static u8a(power) {return crypto.getRandomValues(new Uint8Array(this.byte(power)))}
    static new(...args) {return new this(...args)}

    static fromStr(str) {
        const u8a = SwapBase64URL.toBin(str);
        // byte = 2^(power + 1) より、power = Math.log2(byte) - 1
        const power = Math.log2(u8a.byteLength) - 1;
        if (!this.isPower(power)) {throw new RangeError(`不正なバイト長のIDです。byteLength: ${u8a.byteLength}`)}
        const instance = new this(power, u8a);
        instance.#o.str = str; // 元の文字列をキャッシュとしてセット
        return instance;
    }
    #o; #u8a;
    constructor(power=3, u8a=null) {
        const {byte,bit} = Swid.size(power);
        this.#o = {power, byte, bit};
        if ([null,undefined].includes(u8a)) {u8a = Swid.u8a(power)}
        if (!(u8a instanceof Uint8Array)) {throw new TypeError(`u8aはUint8Arrayインスタンスであるべきです。`)}
        if (u8a.byteLength!==(byte)) {throw new TypeError(`u8aバイト長不正。期待値:${byte}, 実際値:${u8a.byteLength}`)}
        this.#u8a = u8a;
        this.#o.u8a = null;
    }
    //get u8a() {return this.#o.u8a.slice()} // 破壊的変更防止 Immutable ArrayBuffers が実装されるまでは仕方なく嫌々使う。
    get u8a() {this.#o.u8a ??= new Uint8Array(this.#u8a.length); this.#o.u8a.set(this.#u8a); return this.#o.u8a;} // 一回だけメモリ保持し毎回上書きすることで擬似Immutableとする（参照先でバイナリを書き換えられてもu8a参照したら常に元データが返るので実質Imuutable。書き換え時に例外発生できない所が残念。メモリも二倍必要になる所が無駄。でも呼び出し回数ごとに倍々で増やすよりはマシかもね。メモリ確保をできるだけ遅延させるためu8a参照されない限りメモリ確保せずに済む。代わりに呼び出しごとに??=判定が必要になる。）
    get str() {return (this.#o.str ??= SwapBase64URL.toStr(this.#u8a))}
    get bit() {return this.#o.bit}
    get byte() {return this.#o.byte}
}

